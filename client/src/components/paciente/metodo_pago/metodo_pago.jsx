import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import met from "./metodo_pago.module.css";
import styles from "../../principales.module.css";
import { BotonAccion, NavBarMental, NombrePantalla } from "../../principales";
import { citaRequest, reportarPagoCitaRequest } from "../../../api/citas";
import { useToast } from "../../../context/ToastContext";

export function MetodoPago() {
  const { idcita } = useParams();
  const { showToast } = useToast();

  const [cita, setCita] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metodo, setMetodo] = useState("Yape");
  const [codigoOperacion, setCodigoOperacion] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cargarCita = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const res = await citaRequest(idcita);
      setCita(res.data);
      setError("");
    } catch (err) {
      if (!silencioso) {
        setError(
          err?.response?.data?.message || "No se pudo cargar los datos de pago"
        );
      }
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    cargarCita();
  }, [idcita]);

  // Auto-refresco mientras espera confirmación del psicólogo
  useEffect(() => {
    if (!cita || cita.estado_pago !== "Enviado") return;
    const interval = setInterval(() => {
      cargarCita(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [cita?.estado_pago, idcita]);

  const copiarDato = async (valor, etiqueta) => {
    if (!valor) return;
    try {
      await navigator.clipboard.writeText(valor);
      showToast(`${etiqueta} copiado`, "info", 2200);
    } catch {
      showToast("No se pudo copiar", "error");
    }
  };

  const handleReportarPago = async (e) => {
    e.preventDefault();
    try {
      setEnviando(true);
      await reportarPagoCitaRequest(idcita, {
        metodo_pago_usado: metodo,
        codigo_operacion: codigoOperacion.trim() || null,
      });
      showToast("Pago enviado. Esperando confirmación del psicólogo.", "success");
      await cargarCita(true);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al registrar el pago",
        "error"
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "1180px" }}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div style={{ marginBottom: "-1.25rem" }}>
            <NombrePantalla nombre="Pago de sesión" />
          </div>
          <Link to="/mis-citas" className="btn btn-light">
            Mis citas
          </Link>
        </div>

        {loading ? (
          <div className="ms-state-box">Cargando ...</div>
        ) : error ? (
          <div className="ms-state-box">{error}</div>
        ) : (
          <div className="row g-4 align-items-start">
            {/* Datos de pago del psicólogo */}
            <div className="col-lg-6">
              <div className={`card ms-card-surface ${met.myCard}`}>
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold mb-0">
                      {cita.nombre_psicologo} {cita.apellidop_psicologo}
                    </h5>
                    <span className="ms-rating-pill">
                      S/ {Number(cita.tarifa || 80).toFixed(2)}
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div className="p-3 rounded-3 bg-white border d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <div className="small text-muted fw-semibold">Yape</div>
                        <div className="fw-bold">
                          {cita.numero_yape || "No registrado"}
                        </div>
                      </div>
                      {cita.numero_yape && (
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          onClick={() => copiarDato(cita.numero_yape, "Yape")}
                        >
                          Copiar
                        </button>
                      )}
                    </div>

                    <div className="p-3 rounded-3 bg-white border d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <div className="small text-muted fw-semibold">
                          Cuenta bancaria
                        </div>
                        <div className="fw-bold">
                          {cita.cuenta_bancaria || "No registrada"}
                        </div>
                      </div>
                      {cita.cuenta_bancaria && (
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          onClick={() =>
                            copiarDato(cita.cuenta_bancaria, "Cuenta bancaria")
                          }
                        >
                          Copiar
                        </button>
                      )}
                    </div>

                    <div className="p-3 rounded-3 bg-white border d-flex justify-content-between align-items-center gap-2">
                      <div>
                        <div className="small text-muted fw-semibold">CCI</div>
                        <div className="fw-bold">
                          {cita.cci || "No registrado"}
                        </div>
                      </div>
                      {cita.cci && (
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          onClick={() => copiarDato(cita.cci, "CCI")}
                        >
                          Copiar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Confirmación de pago */}
            <div className="col-lg-6">
              <div className={`card ms-card-surface ${met.myCard}`}>
                <div className="card-body p-4">
                  {cita.estado_pago === "Confirmado" ? (
                    <div className="text-center py-3">
                      <h5 className="fw-bold mb-2">Pago confirmado</h5>
                      <p className="mb-4" style={{ color: "var(--ms-text-muted)" }}>
                        Tu sesión fue completada correctamente.
                      </p>
                      <div className="d-flex justify-content-center gap-2">
                        <Link to={`/calificar-psicologo/${cita.idcita}`}>
                          <BotonAccion nombre="Calificar psicólogo" />
                        </Link>
                        <Link to="/mis-citas" className="btn btn-light">
                          Mis citas
                        </Link>
                      </div>
                    </div>
                  ) : cita.estado_pago === "Enviado" ? (
                    <div className="text-center py-4">
                      <div
                        className="spinner-border text-primary mb-3"
                        role="status"
                      />
                      <h5 className="fw-bold mb-2">Esperando confirmación</h5>
                      <p className="mb-0" style={{ color: "var(--ms-text-muted)" }}>
                        Tu pago por <b>{cita.metodo_pago_usado}</b> fue enviado.
                        El psicólogo lo confirmará en breve.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleReportarPago}>
                      <h5 className="fw-bold mb-3">Confirmar pago</h5>

                      <div className="mb-3">
                        <label htmlFor="metodoPago" className="form-label">
                          Método utilizado
                        </label>
                        <select
                          id="metodoPago"
                          className="form-select"
                          value={metodo}
                          onChange={(e) => setMetodo(e.target.value)}
                        >
                          <option value="Yape">Yape</option>
                          <option value="Transferencia bancaria">
                            Transferencia bancaria
                          </option>
                          <option value="CCI">CCI</option>
                        </select>
                      </div>

                      <div className="mb-4">
                        <label htmlFor="codigoOp" className="form-label">
                          Número de operación (opcional)
                        </label>
                        <input
                          id="codigoOp"
                          type="text"
                          className="form-control"
                          placeholder="Ej. 00451289"
                          value={codigoOperacion}
                          onChange={(e) => setCodigoOperacion(e.target.value)}
                        />
                      </div>

                      <div className="d-grid">
                        <BotonAccion
                          nombre={enviando ? "Enviando..." : "Ya realicé el pago"}
                          disabled={enviando}
                        />
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
