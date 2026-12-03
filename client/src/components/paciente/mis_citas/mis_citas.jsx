import styles from "./mis_citas.module.css";
import { BotonAccion, NavBarMental, NombrePantalla } from "../../principales";
import { Link } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import { getCitasPacienteRequest } from "../../../api/citas";

export function MisCitas() {
  const {
    data: [citas],
    loading,
    error,
    mensaje,
  } = useFetchData([getCitasPacienteRequest]);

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

        {loading ? (
          <div className="ms-state-box">Cargando...</div>
        ) : error ? (
          <div className="ms-state-box">{mensaje}</div>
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
                    {citas.map((cita) => (
                      <tr key={cita.idcita}>
                        <td className="text-nowrap">{cita.fecha}</td>
                        <td className="text-nowrap">{cita.hora}</td>
                        <td>
                          <span className="ms-badge-pill">{cita.estado}</span>
                        </td>
                        <td className="fw-medium">{`${cita.psicologo_nombre} ${cita.psicologo_apellidop}`}</td>
                        <td>{cita.motivo}</td>
                        <td>{cita.diagnostico_nombre}</td>
                        <td>{cita.comentario}</td>
                        <td className="text-end">
                          <Link to={`/calificar-psicologo/${cita.idcita}`}>
                            <BotonAccion nombre="Calificar" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className="text-nowrap">23/09/2024</td>
                      <td className="text-nowrap">08:00 am</td>
                      <td>
                        <span className="ms-badge-pill">Pendiente</span>
                      </td>
                      <td className="fw-medium">Carlos, Salazar Huaman</td>
                      <td>motivo prueba</td>
                      <td>dignostico prueba</td>
                      <td>comentario prueba</td>
                      <td className="text-end">
                        <Link to="/calificar-psicologo">
                          <BotonAccion nombre="Calificar" />
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
