import styles from "../../principales.module.css";
import {
  BotonAccion,
  InputInfoConLabelDoce,
  NavBarAdmin,
  NombrePantalla,
  SelectInfoConLabelDoce,
} from "../../principales";
import { Link } from "react-router-dom";

export function AgregarPsicologo() {
  return (
    <div className={styles.fondo}>
      <NavBarAdmin />

      <section className="ms-page-container" style={{ maxWidth: "1000px" }}>
        <NombrePantalla nombre="Agregar psicólogo" />
        <div className={`card ms-card-surface ${styles.myCardAgregar}`}>
          <div className="card-body p-4 p-md-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-3 d-flex flex-column justify-content-center align-items-center">
                <img
                  src="https://i.ibb.co/kyNqMYh/user.png"
                  alt="psico"
                  className={styles.logoPsico}
                  style={{ width: "140px", height: "140px" }}
                />
              </div>

              <div className="col-lg-9">
                <form>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <InputInfoConLabelDoce
                        propiedad="Nombre"
                        ejemplo="Nombres"
                      />

                      <InputInfoConLabelDoce
                        propiedad="Correo"
                        ejemplo="example@example.com"
                      />

                      <SelectInfoConLabelDoce
                        propiedad="Especialidad"
                        valor1="Especialidad"
                        valor2="Psicología infantil"
                        valor3="Psicología clínica"
                        valor4="Psicología familiar"
                        valor5="Psicología de pareja"
                      />

                      <SelectInfoConLabelDoce
                        propiedad="Seleccionar horario"
                        valor1="8:00 AM - 10:00 AM"
                        valor2="10:00 AM - 12:00 PM"
                        valor3="12:00 PM - 14:00 PM"
                        valor4="14:00 PM - 16:00 PM"
                        valor5="16:00 PM - 18:00 PM"
                      />
                    </div>

                    <div className="col-md-6">
                      <InputInfoConLabelDoce
                        propiedad="Apellidos"
                        ejemplo="Apellidos"
                      />
                      <InputInfoConLabelDoce
                        propiedad="DNI"
                        ejemplo="12345678"
                      />
                      <label className="form-label">Opciones</label>
                      <ul className="list-group">
                        <li className="list-group-item">
                          <input
                            className="form-check-input me-3"
                            type="checkbox"
                            value=""
                            id="firstCheckbox"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="firstCheckbox"
                          >
                            Disponibilidad
                          </label>
                        </li>
                        <li className="list-group-item">
                          <input
                            className="form-check-input me-3"
                            type="checkbox"
                            value=""
                            id="secondCheckbox"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="secondCheckbox"
                          >
                            Consulta online
                          </label>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end pt-3">
                    <Link to="/lista-psicologos">
                      <BotonAccion nombre="Crear psicólogo" />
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
