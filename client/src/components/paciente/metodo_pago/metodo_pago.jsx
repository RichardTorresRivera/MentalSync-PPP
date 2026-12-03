import met from "./metodo_pago.module.css";
import styles from "../../principales.module.css";
import MetPago from "../../../assets/metodo_pago.png";
import { BotonAccion, NavBarMental, NombrePantalla } from "../../principales";
import { Link } from "react-router-dom";

export function LabelMbTres(props) {
  return (
    <div className="mb-3">
      <label className="form-label">{props.propiedad}</label>
      <input
        type="text"
        className="form-control"
        placeholder={`${props.ejemplo}`}
      />
    </div>
  );
}

export function CardPago() {
  return (
    <div className={`card ms-card-surface ${met.myCard}`}>
      <div className="card-body p-4 p-md-5">
        <form>
          <LabelMbTres propiedad="Nombre del titular" ejemplo="Juan Perez" />
          <LabelMbTres propiedad="Número de tarjeta" ejemplo="@example.com" />
          <div className="row g-3">
            <div className="col-md-7">
              <LabelMbTres
                propiedad="Fecha de vencimiento (MM/YYYY)"
                ejemplo="1111 - 1111 - 1111 - 1111"
              />
            </div>
            <div className="col-md-5">
              <LabelMbTres
                propiedad="Código de seguridad (CVV)"
                ejemplo="111"
              />
            </div>
          </div>
          <div className="d-flex justify-content-end pt-2">
            <Link to="/cita-reservada">
              <BotonAccion nombre="Realizar pago" />
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MetodoPago() {
  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "980px" }}>
        <NombrePantalla nombre="Método de pago" />
        <div className="row g-4 align-items-center">
          <div className="col-md-5 d-flex justify-content-center">
            <img
              src={MetPago}
              alt="MétodoPago"
              className={met.imagenPago}
            />
          </div>
          <div className="col-md-7">
            <CardPago />
          </div>
        </div>
      </section>
    </div>
  );
}
