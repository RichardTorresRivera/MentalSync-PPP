import cali from "./calificar_psico.module.css";
import styles from "../../principales.module.css";
import {
  BotonAccion,
  EnlaceLabel,
  NavBarMental,
  NombrePantalla,
} from "../../principales";
import { Link, useParams } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import { citaRequest } from "../../../api/citas";

export function CalificarPsico() {
  const { idcita } = useParams();

  const {
    data: [cita],
    loading,
    error,
    mensaje,
  } = useFetchData([() => citaRequest(idcita)]);

  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "860px" }}>
        <NombrePantalla nombre="Calificar psicólogo" />

        <div className={`card ms-card-surface ${cali.myCardCalificarPsico}`}>
          <div className="card-body p-4 p-md-5">
            <div className="row g-4 align-items-center">
              {loading ? (
                <div className="col-12 text-center py-4">
                  <b>Cargando...</b>
                </div>
              ) : error ? (
                <div className="col-12 text-center py-4">
                  <b>{mensaje}</b>
                </div>
              ) : (
                <div className="col-md-4 text-center">
                  <img
                    src={cita.foto_psicologo}
                    alt="Psicólogo"
                    className={`mb-3 ${styles.logoPsico}`}
                  />
                  <h5 className={styles.profileName}>{cita.nombre_psicologo}</h5>
                  <span className={styles.profileDate}>
                    <b>Fecha de cita: </b>
                    {cita.fecha}
                  </span>
                </div>
              )}
              <div className="col-md-8">
                <form>
                  <EnlaceLabel enlace="https://forms.gle/HppUqsc2aYJA8u27A" />
                  <div className="d-flex justify-content-end pt-2">
                    <Link to="/mis-citas">
                      <BotonAccion nombre="Aceptar" />
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
