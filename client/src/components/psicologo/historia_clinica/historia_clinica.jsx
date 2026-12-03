import { useState } from "react";
import { NavBarMental, StatusBadge } from "../../principales";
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
  const [busqueda, setBusqueda] = useState("");

  const citasFiltradas = citas.filter((cita) => {
    const q = busqueda.toLowerCase();
    return (
      (cita.motivo || "").toLowerCase().includes(q) ||
      (cita.diagnostico || "").toLowerCase().includes(q) ||
      (cita.fecha || "").toLowerCase().includes(q)
    );
  });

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
                paciente.estado === "Pendiente" ? "Próxima cita" : "Última cita"
              }
              fecha={paciente.fecha}
            />
          </div>
          <div className="col-lg-9">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
              <input
                type="text"
                className="form-control"
                style={{ maxWidth: "320px" }}
                placeholder="Filtrar por motivo, diagnóstico o fecha"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-light"
                onClick={() => window.print()}
              >
                Imprimir / PDF
              </button>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Hora</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Motivo</th>
                    <th scope="col">Diagnóstico</th>
                    <th scope="col">Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {citasFiltradas.map((cita) => (
                    <tr key={cita.idcita}>
                      <td className="text-nowrap">{cita.fecha}</td>
                      <td className="text-nowrap">{cita.hora}</td>
                      <td>
                        <StatusBadge estado={cita.estado} />
                      </td>
                      <td>{cita.motivo}</td>
                      <td>{cita.diagnostico}</td>
                      <td>{cita.comentario || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-end pt-4 no-print">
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
              <p
                className="mb-0 fw-semibold"
                style={{ color: "var(--ms-text-muted)" }}
              >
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
