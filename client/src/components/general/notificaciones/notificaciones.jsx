import styles from "../../principales.module.css";
import { NavBarMental, NombrePantalla } from "../../principales";
import { useAuth } from "../../../context/AuthContext";
import Loading from "../../../pages/Loading";
import { useFetchData } from "../../../hooks/useFetchData";
import {
  notificacionesPacienteRequest,
  notificacionesPsicologoRequest,
} from "../../../api/auth";

export function PopNotif(props) {
  return (
    <div className={`card ms-card-surface ms-card-hover mb-3`}>
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-1">
          <h5 className="mb-0 fw-bold">{props.nombre}</h5>
          <span className="ms-badge-pill">{props.fecha}</span>
        </div>
        <p className="mb-0 mt-2" style={{ color: "var(--ms-text-muted)" }}>
          {props.descripcion}
        </p>
      </div>
    </div>
  );
}

export function Notificaciones() {
  const { user, isAuthenticated, loading } = useAuth();

  const request =
    user?.rol === "Psicologo"
      ? notificacionesPsicologoRequest
      : notificacionesPacienteRequest;

  const {
    data: [notificaciones],
    loading: ld,
    error,
    mensaje,
  } = useFetchData([request]);

  if (loading) return <Loading />;

  if (!isAuthenticated) {
    return (
      <div className={`${styles.fondo} ms-state-box`}>
        <p className="mb-0">No tienes acceso. Por favor, inicia sesión.</p>
      </div>
    );
  }

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      <section className="ms-page-container" style={{ maxWidth: "860px" }}>
        <NombrePantalla nombre="Notificaciones" />
        {ld ? (
          <div className="ms-state-box">Cargando ...</div>
        ) : error ? (
          <div className="card ms-card-surface p-5 text-center">
            <b style={{ color: "var(--ms-text-muted)" }}>{mensaje}</b>
          </div>
        ) : !notificaciones || notificaciones.length === 0 ? (
          <div className="card ms-card-surface p-5 text-center">
            <b style={{ color: "var(--ms-text-muted)" }}>
              No hay notificaciones para mostrar
            </b>
          </div>
        ) : (
          notificaciones.map((notificacion) => {
            const emisor =
              user?.rol === "Psicologo"
                ? `${notificacion.paciente_nombre || ""} ${
                    notificacion.paciente_apellidop || ""
                  }`.trim()
                : `${notificacion.psicologo_nombre || ""} ${
                    notificacion.psicologo_apellidop || ""
                  }`.trim();

            return (
              <PopNotif
                key={notificacion.idnotificaciones || notificacion.idnotificacion}
                nombre={emisor || notificacion.titulo || "Notificación"}
                descripcion={notificacion.mensaje}
                fecha={notificacion.fecha_creacion}
              />
            );
          })
        )}
      </section>
    </div>
  );
}
