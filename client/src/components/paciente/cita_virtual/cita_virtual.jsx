import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import cit from "./cita_virtual.module.css";
import styles from "../../principales.module.css";
import {
  BotonAccion,
  NavBarMental,
  NombrePantalla,
  StatusBadge,
} from "../../principales";
import {
  citaRequest,
  confirmarPagoCitaRequest,
  finalizarSesionOnlineRequest,
  iniciarSesionOnlineRequest,
} from "../../../api/citas";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";

export function CitaVirtual() {
  const { idcita } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cita, setCita] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enlaceInput, setEnlaceInput] = useState("");
  const [procesando, setProcesando] = useState(false);

  const esPsicologo = user?.rol === "Psicologo";

  const cargarCita = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const res = await citaRequest(idcita);
      setCita(res.data);
      setError("");
    } catch (err) {
      if (!silencioso) {
        setError(err?.response?.data?.message || "No se pudo cargar la sesión");
      }
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    cargarCita();
  }, [idcita]);

  // Auto-refresco cada 4 segundos mientras el flujo siga activo
  useEffect(() => {
    if (!cita || cita.estado_pago === "Confirmado") return;
    const interval = setInterval(() => {
      cargarCita(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [cita?.estado_sesion, cita?.estado_pago, idcita]);

  // Redirigir al paciente a la pasarela de pagos cuando finaliza la reunión
  useEffect(() => {
    if (
      !esPsicologo &&
      cita &&
      cita.estado_sesion === "Finalizada" &&
      cita.estado_pago !== "Confirmado"
    ) {
      navigate(`/metodo-pago/${idcita}`);
    }
  }, [esPsicologo, cita?.estado_sesion, cita?.estado_pago, idcita, navigate]);

  const handleIniciarSesion = async (e) => {
    e.preventDefault();
    if (!enlaceInput.trim()) {
      showToast("Ingresa el enlace de Zoom o Meet", "error");
      return;
    }
    try {
      setProcesando(true);
      await iniciarSesionOnlineRequest(idcita, enlaceInput.trim());
      showToast("Enlace enviado al paciente", "success");
      await cargarCita(true);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al iniciar la reunión",
        "error"
      );
    } finally {
      setProcesando(false);
    }
  };

  const handleFinalizarSesion = async () => {
    try {
      setProcesando(true);
      await finalizarSesionOnlineRequest(idcita);
      showToast("Reunión finalizada. Esperando pago del paciente.", "info");
      await cargarCita(true);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al finalizar la reunión",
        "error"
      );
    } finally {
      setProcesando(false);
    }
  };

  const handleConfirmarPago = async () => {
    try {
      setProcesando(true);
      await confirmarPagoCitaRequest(idcita);
      showToast("Pago confirmado. Sesión completada.", "success");
      await cargarCita(true);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al confirmar pago",
        "error"
      );
    } finally {
      setProcesando(false);
    }
  };

  const estadoSesion = cita?.estado_sesion || "Esperando enlace";
  const estadoPago = cita?.estado_pago || "No aplica";

  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "780px" }}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div style={{ marginBottom: "-1.25rem" }}>
            <NombrePantalla nombre="Sala virtual" />
          </div>
          <Link
            to={esPsicologo ? "/mis-pacientes" : "/mis-citas"}
            className="btn btn-light"
          >
            Regresar
          </Link>
        </div>

        {loading ? (
          <div className="ms-state-box">Cargando ...</div>
        ) : error ? (
          <div className="ms-state-box">{error}</div>
        ) : (
          <div className={`card ms-card-surface ${cit.myCard}`}>
            <div className="card-body p-4 p-md-5">
              {/* Resumen de la cita */}
              <div className="table-responsive mb-4">
                <table className="table">
                  <tbody>
                    <tr>
                      <th scope="row">
                        {esPsicologo ? "Paciente" : "Psicólogo"}
                      </th>
                      <td className="fw-semibold">
                        {esPsicologo
                          ? `${cita.nombre_paciente} ${cita.apellidop_paciente}`
                          : `${cita.nombre_psicologo} ${cita.apellidop_psicologo}`}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Fecha y hora</th>
                      <td>
                        {cita.fecha} — {cita.hora_formateada || cita.hora}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Motivo</th>
                      <td>{cita.motivo}</td>
                    </tr>
                    <tr>
                      <th scope="row">Estado</th>
                      <td>
                        <StatusBadge
                          estado={
                            estadoPago === "Confirmado"
                              ? "Realizado"
                              : estadoSesion === "Finalizada"
                              ? "Pendiente"
                              : estadoSesion
                          }
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* FLUJO DEL PSICÓLOGO */}
              {esPsicologo && (
                <>
                  {estadoSesion === "Esperando enlace" && (
                    <form onSubmit={handleIniciarSesion}>
                      <div className="mb-3">
                        <label htmlFor="meetingLink" className="form-label">
                          Enlace de la reunión (Zoom / Google Meet)
                        </label>
                        <input
                          id="meetingLink"
                          type="url"
                          className="form-control"
                          placeholder="https://meet.google.com/xxx-xxxx-xxx"
                          value={enlaceInput}
                          onChange={(e) => setEnlaceInput(e.target.value)}
                          required
                        />
                      </div>
                      <div className="d-flex justify-content-end">
                        <BotonAccion
                          nombre={
                            procesando
                              ? "Enviando..."
                              : "Enviar enlace e iniciar"
                          }
                          disabled={procesando}
                        />
                      </div>
                    </form>
                  )}

                  {estadoSesion === "En curso" && (
                    <div className="p-4 rounded-3 bg-white border">
                      <div className="mb-3">
                        <label className="form-label">Enlace activo</label>
                        <input
                          type="text"
                          className="form-control"
                          value={cita.enlace_reunion || ""}
                          readOnly
                        />
                      </div>
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2">
                        <a
                          href={cita.enlace_reunion}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-light"
                        >
                          Abrir reunión
                        </a>
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={procesando}
                          onClick={handleFinalizarSesion}
                        >
                          {procesando ? "Finalizando..." : "Finalizar reunión"}
                        </button>
                      </div>
                    </div>
                  )}

                  {estadoSesion === "Finalizada" &&
                    estadoPago !== "Confirmado" && (
                      <div className="p-4 rounded-3 bg-white border">
                        <h5 className="fw-bold mb-2">Esperando pago</h5>
                        {estadoPago === "Enviado" ? (
                          <>
                            <p className="mb-2">
                              El paciente reportó el pago por{" "}
                              <b>{cita.metodo_pago_usado || "Yape"}</b>
                              {cita.codigo_operacion && (
                                <>
                                  {" "}
                                  — Operación: <b>{cita.codigo_operacion}</b>
                                </>
                              )}
                              .
                            </p>
                            <div className="d-flex justify-content-end pt-2">
                              <button
                                type="button"
                                className="btn btn-primary"
                                disabled={procesando}
                                onClick={handleConfirmarPago}
                              >
                                {procesando
                                  ? "Confirmando..."
                                  : "Confirmar pago"}
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="d-flex align-items-center gap-3 py-2">
                            <div
                              className="spinner-border spinner-border-sm text-primary"
                              role="status"
                            />
                            <span style={{ color: "var(--ms-text-muted)" }}>
                              Esperando que el paciente realice el pago de la
                              sesión...
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                  {estadoPago === "Confirmado" && (
                    <div className="p-4 rounded-3 bg-white border d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <span className="fw-semibold">
                        Pago confirmado y sesión finalizada.
                      </span>
                      <Link to={`/generar-diagnostico/${cita.idcita}`}>
                        <BotonAccion nombre="Generar diagnóstico" />
                      </Link>
                    </div>
                  )}
                </>
              )}

              {/* FLUJO DEL PACIENTE */}
              {!esPsicologo && (
                <>
                  {estadoSesion === "Esperando enlace" && (
                    <div className="p-4 rounded-3 bg-white border d-flex align-items-center gap-3">
                      <div
                        className="spinner-border spinner-border-sm text-primary"
                        role="status"
                      />
                      <span style={{ color: "var(--ms-text-muted)" }}>
                        Esperando que el psicólogo envíe el enlace de la
                        reunión...
                      </span>
                    </div>
                  )}

                  {estadoSesion === "En curso" && (
                    <div className="p-4 rounded-3 bg-white border">
                      <div className="mb-3">
                        <label className="form-label">
                          Enlace de la reunión
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={cita.enlace_reunion || ""}
                          readOnly
                        />
                      </div>

                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-2">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="spinner-border spinner-border-sm text-primary"
                            role="status"
                          />
                          <span
                            className="small"
                            style={{ color: "var(--ms-text-muted)" }}
                          >
                            En espera hasta que finalice la reunión...
                          </span>
                        </div>
                        <a
                          href={cita.enlace_reunion}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary"
                        >
                          Unirse a la reunión
                        </a>
                      </div>
                    </div>
                  )}

                  {estadoPago === "Confirmado" && (
                    <div className="p-4 rounded-3 bg-white border d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <span className="fw-semibold">
                        Sesión y pago completados.
                      </span>
                      <Link to={`/calificar-psicologo/${cita.idcita}`}>
                        <BotonAccion nombre="Calificar psicólogo" />
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
