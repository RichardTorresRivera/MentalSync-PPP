import { useState } from "react";
import cali from "./calificar_psico.module.css";
import styles from "../../principales.module.css";
import { BotonAccion, NavBarMental, NombrePantalla } from "../../principales";
import { useNavigate, useParams } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import { calificarCitaRequest, citaRequest } from "../../../api/citas";
import { useToast } from "../../../context/ToastContext";

export function CalificarPsico() {
  const { idcita } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    data: [cita],
    loading,
    error,
    mensaje,
  } = useFetchData([() => citaRequest(idcita)]);

  const [puntuacion, setPuntuacion] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [comentario, setComentario] = useState("");
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setGuardando(true);
      await calificarCitaRequest(idcita, { puntuacion, comentario });
      showToast("Calificación guardada correctamente", "success");
      navigate("/mis-citas");
    } catch (err) {
      showToast(
        err?.response?.data?.message || "No se pudo guardar la calificación",
        "error"
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "860px" }}>
        <NombrePantalla nombre="Calificar psicólogo" />

        <div className={`card ms-card-surface ${cali.myCardCalificarPsico}`}>
          <div className="card-body p-4 p-md-5">
            {loading ? (
              <div className="text-center py-4">
                <b>Cargando...</b>
              </div>
            ) : error ? (
              <div className="text-center py-4">
                <b>{mensaje}</b>
              </div>
            ) : (
              <div className="row g-4 align-items-center">
                <div className="col-md-4 text-center">
                  <img
                    src={cita.foto_psicologo}
                    alt="Psicólogo"
                    className={`mb-3 ${styles.logoPsico}`}
                  />
                  <h5 className={styles.profileName}>
                    {cita.nombre_psicologo} {cita.apellidop_psicologo}
                  </h5>
                  <span className={styles.profileDate}>
                    <b>Fecha de cita: </b>
                    {cita.fecha}
                  </span>
                </div>

                <div className="col-md-8">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label d-block">Puntuación</label>
                      <div className="ms-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            className={`ms-star-btn ${
                              star <= (hoverStar || puntuacion)
                                ? "ms-star-active"
                                : ""
                            }`}
                            onMouseEnter={() => setHoverStar(star)}
                            onMouseLeave={() => setHoverStar(0)}
                            onClick={() => setPuntuacion(star)}
                            aria-label={`${star} estrellas`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="comentarioCalif" className="form-label">
                        Comentario
                      </label>
                      <textarea
                        id="comentarioCalif"
                        className="form-control"
                        rows="3"
                        maxLength="255"
                        placeholder="Escribe un comentario opcional"
                        value={comentario}
                        onChange={(e) => setComentario(e.target.value)}
                      />
                    </div>

                    <div className="d-flex justify-content-end gap-2">
                      <button
                        type="button"
                        className="btn btn-light"
                        onClick={() => navigate("/mis-citas")}
                      >
                        Cancelar
                      </button>
                      <BotonAccion
                        nombre={guardando ? "Guardando..." : "Aceptar"}
                        disabled={guardando}
                      />
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
