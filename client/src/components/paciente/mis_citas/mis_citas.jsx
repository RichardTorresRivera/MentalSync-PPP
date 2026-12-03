import { useEffect, useState } from "react";
import styles from "./mis_citas.module.css";
import {
  BotonAccion,
  NavBarMental,
  NombrePantalla,
  StatusBadge,
} from "../../principales";
import { Link } from "react-router-dom";
import {
  cancelarCitaRequest,
  getCitasPacienteRequest,
} from "../../../api/citas";
import { useToast } from "../../../context/ToastContext";

const ESTADOS = ["Todas", "Pendiente", "Realizado", "Cancelado", "Ausente"];

export function MisCitas() {
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todas");
  const [citaACancelar, setCitaACancelar] = useState(null);
  const [cancelando, setCancelando] = useState(false);
  const { showToast } = useToast();

  const cargarCitas = async () => {
    try {
      setLoading(true);
      const res = await getCitasPacienteRequest();
      setCitas(res.data || []);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Error al cargar citas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCitas();
  }, []);

  const confirmarCancelacion = async () => {
    if (!citaACancelar) return;
    try {
      setCancelando(true);
      await cancelarCitaRequest(citaACancelar.idcita);
      showToast("Cita cancelada correctamente", "success");
      setCitaACancelar(null);
      await cargarCitas();
    } catch (err) {
      showToast(
        err?.response?.data?.message || "No se pudo cancelar la cita",
        "error"
      );
    } finally {
      setCancelando(false);
    }
  };

  const citasFiltradas =
    filtroEstado === "Todas"
      ? citas
      : citas.filter((c) => c.estado === filtroEstado);

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      <section className="ms-page-container">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <div style={{ marginBottom: "-1.25rem" }}>
            <NombrePantalla nombre="Mis citas" />
          </div>
          <Link to="/principal">
            <BotonAccion nombre="Regresar" />
          </Link>
        </div>

        <div className="ms-filter-chips">
          {ESTADOS.map((estado) => (
            <button
              key={estado}
              type="button"
              className={`ms-chip ${
                filtroEstado === estado ? "ms-chip-active" : ""
              }`}
              onClick={() => setFiltroEstado(estado)}
            >
              {estado}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="ms-state-box">Cargando...</div>
        ) : error ? (
          <div className="ms-state-box">{error}</div>
        ) : citasFiltradas.length === 0 ? (
          <div className="card ms-card-surface p-5 text-center">
            <b style={{ color: "var(--ms-text-muted)" }}>
              No hay citas para mostrar
            </b>
          </div>
        ) : (
          <div className={`card ms-card-surface ${styles.myCard}`}>
            <div className="card-body p-3 p-md-4">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Fecha</th>
                      <th scope="col">Horario</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Psicólogo</th>
                      <th scope="col">Motivo</th>
                      <th scope="col">Diagnóstico</th>
                      <th scope="col">Comentario</th>
                      <th scope="col"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {citasFiltradas.map((cita) => (
                      <tr key={cita.idcita}>
                        <td className="text-nowrap">{cita.fecha}</td>
                        <td className="text-nowrap">{cita.hora}</td>
                        <td>
                          <StatusBadge estado={cita.estado} />
                        </td>
                        <td className="fw-medium">{`${cita.psicologo_nombre} ${cita.psicologo_apellidop}`}</td>
                        <td>{cita.motivo}</td>
                        <td>{cita.diagnostico_nombre}</td>
                        <td>{cita.comentario || "—"}</td>
                        <td className="text-end text-nowrap">
                          <div className="d-inline-flex gap-2">
                            {cita.estado === "Pendiente" && cita.online && (
                              <Link
                                to={
                                  cita.estado_sesion === "Finalizada"
                                    ? `/metodo-pago/${cita.idcita}`
                                    : `/cita-virtual/${cita.idcita}`
                                }
                              >
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                >
                                  {cita.estado_sesion === "Finalizada"
                                    ? "Pagar sesión"
                                    : "Sala virtual"}
                                </button>
                              </Link>
                            )}
                            {cita.estado === "Pendiente" &&
                              cita.estado_sesion !== "Finalizada" && (
                                <button
                                  type="button"
                                  className="btn btn-light btn-sm"
                                  onClick={() => setCitaACancelar(cita)}
                                >
                                  Cancelar
                                </button>
                              )}
                            {cita.estado === "Realizado" && (
                              <Link to={`/calificar-psicologo/${cita.idcita}`}>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                >
                                  {cita.calificacion
                                    ? `★ ${cita.calificacion}`
                                    : "Calificar"}
                                </button>
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {citaACancelar && (
        <div
          className="ms-modal-backdrop"
          onClick={() => !cancelando && setCitaACancelar(null)}
        >
          <div
            className="ms-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h5 className="fw-bold mb-2">Cancelar cita</h5>
            <p className="mb-4" style={{ color: "var(--ms-text-muted)" }}>
              ¿Confirmas cancelar la cita del {citaACancelar.fecha} con{" "}
              <b>
                {citaACancelar.psicologo_nombre}{" "}
                {citaACancelar.psicologo_apellidop}
              </b>
              ?
            </p>
            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                disabled={cancelando}
                onClick={() => setCitaACancelar(null)}
              >
                Volver
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={cancelando}
                onClick={confirmarCancelacion}
              >
                {cancelando ? "Cancelando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
