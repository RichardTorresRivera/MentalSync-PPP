import { useParams } from "react-router-dom";
import { psicologoRequest } from "../../../api/psicologos";
import { useFetchData } from "../../../hooks/useFetchData";
import styles from "../../principales.module.css";
import {
  NavBarMental,
  NombrePantalla,
  PsicologoConFoto,
} from "../../principales";
import { LabelModifDatosSoloLectura } from "../../paciente/modificar_datos_paciente/modificar_datos_paciente";

export function ModificarPsicoAdmin() {
  const { idpsicologo } = useParams();
  const {
    data: [psicologo],
    loading,
    error,
    mensaje,
  } = useFetchData([() => psicologoRequest(idpsicologo)]);

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      <section className="ms-page-container" style={{ maxWidth: "1020px" }}>
        <NombrePantalla nombre="Datos del Psicologo" />
        {loading ? (
          <div className="ms-state-box">Cargando ...</div>
        ) : error ? (
          <div className="ms-state-box">{mensaje}</div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-lg-4">
              <div className="card ms-card-surface">
                <div className="card-body p-4">
                  <PsicologoConFoto
                    foto={psicologo.foto}
                    nombre={`${psicologo.nombre} ${psicologo.apellidop}`}
                    identificador={psicologo.dni}
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="card ms-card-surface">
                <div className="card-body p-4 p-md-5">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <LabelModifDatosSoloLectura
                        propiedad="Nombre"
                        ejemplo={psicologo.nombre}
                      />
                    </div>
                    <div className="col-md-6">
                      <LabelModifDatosSoloLectura
                        propiedad="Apellidos"
                        ejemplo={psicologo.apellidop + " " + psicologo.apellidom}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <ul className="list-group">
                      <li className="list-group-item">
                        <input
                          className="form-check-input me-3"
                          type="checkbox"
                          id="secondCheckbox"
                          checked={psicologo.consulta_online}
                          disabled
                        />
                        <label
                          className="form-check-label"
                          htmlFor="secondCheckbox"
                        >
                          Consulta Online
                        </label>
                      </li>
                      <li className="list-group-item">
                        <input
                          className="form-check-input me-3"
                          type="checkbox"
                          id="firstCheckbox"
                          checked={psicologo.disponibilidad}
                          disabled
                        />
                        <label
                          className="form-check-label"
                          htmlFor="firstCheckbox"
                        >
                          Disponibilidad
                        </label>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <label htmlFor="descripcion" className="form-label">
                      Descripción
                    </label>
                    <textarea
                      className="form-control"
                      id="descripcion"
                      rows="4"
                      placeholder={psicologo.descripcion}
                      disabled
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
