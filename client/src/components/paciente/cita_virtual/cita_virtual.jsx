import cit from "./cita_virtual.module.css";
import styles from "../../principales.module.css";
import { BotonAccion, NavBarMental, NombrePantalla } from "../../principales";
import { Link } from "react-router-dom";

export function CardCitaReservada() {
  return (
    <div className={`card ms-card-surface ${cit.myCard}`}>
      <div className="card-body p-4 p-md-5">
        <div className="text-center mb-3">
          <NombrePantalla nombre="Cita reservada" />
        </div>

        <h5 className="fw-bold mb-3">Detalles:</h5>

        <div className="table-responsive mb-4">
          <table className="table">
            <tbody>
              <tr>
                <th scope="row">Nombre</th>
                <td>Juan Perez</td>
              </tr>
              <tr>
                <th scope="row">Correo electrónico</th>
                <td>@example.com</td>
              </tr>
              <tr>
                <th scope="row">Teléfono</th>
                <td>+51 --- --- ---</td>
              </tr>
              <tr>
                <th scope="row">Horario</th>
                <td>8:00 AM - 10:00 AM</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mb-4">
          <label htmlFor="meetingUrl" className="form-label">
            Enlace de la reunión:
          </label>
          <input
            id="meetingUrl"
            type="text"
            className="form-control"
            placeholder="URL de la reunión de Zoom"
            readOnly
          />
        </div>

        <div className="d-flex justify-content-end">
          <Link to="/principal">
            <BotonAccion nombre="Aceptar" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CitaVirtual() {
  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section
        className="ms-page-container d-flex align-items-center justify-content-center"
        style={{ maxWidth: "700px", minHeight: "calc(100vh - 76px)" }}
      >
        <div className="w-100">
          <CardCitaReservada />
        </div>
      </section>
    </div>
  );
}
