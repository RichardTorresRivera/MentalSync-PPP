import { NavBarMental } from "../../principales";
import styles from "../../principales.module.css";
import his from "../generar_diagnostico/generar_diagnostico.module.css";
import {
  NombrePantalla,
  PacienteConFoto,
  BotonAccion,
} from "../../principales";
import { Link, useParams } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import {
  citasPacientePsicologoRequest,
  pacientePsicologoRequest,
} from "../../../api/citas";

export function TablaHistClin({ citas, paciente }) {
  return (
    <div className={`card ms-card-surface ${his.myCard}`}>
      <div className="card-body p-4">
        <div className="row g-4 align-items-start">
          <div className="col-lg-3 text-center">
            <PacienteConFoto
              nombre={paciente.nombre + " " + paciente.apellidop}
              foto={paciente.foto}
              dni={paciente.dni}
              labelFecha={
                paciente.estado === "Pendiente" ? "Proxima cita" : "Última cita"
              }
              fecha={paciente.fecha}
            />
          </div>
          <div className="col-lg-9">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Hora</th>
                    <th scope="col">Motivo</th>
                    <th scope="col">Diagnóstico</th>
                    <th scope="col">Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {citas.map((cita) => (
                    <tr key={cita.idcita}>
                      <td className="text-nowrap">{cita.fecha}</td>
                      <td className="text-nowrap">{cita.hora}</td>
                      <td>{cita.motivo}</td>
                      <td>{cita.diagnostico}</td>
                      <td>{cita.comentario}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-end pt-4">
              <Link to="/mis-pacientes">
                <BotonAccion nombre="Regresar" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HistoriaClinica() {
  const { idpaciente } = useParams();
  const {
    data: [citas, paciente],
    loading,
    error,
    mensaje,
  } = useFetchData([
    () => citasPacientePsicologoRequest(idpaciente),
    () => pacientePsicologoRequest(idpaciente),
  ]);

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container">
          <NombrePantalla nombre="Historia clínica" />
          {citas.length === 0 ? (
            <div className="card ms-card-surface p-5 text-center">
              <p className="mb-0 fw-semibold" style={{ color: "var(--ms-text-muted)" }}>
                El paciente no tiene citas
              </p>
            </div>
          ) : (
            <TablaHistClin citas={citas} paciente={paciente[0]} />
          )}
        </section>
      )}
    </div>
  );
}
