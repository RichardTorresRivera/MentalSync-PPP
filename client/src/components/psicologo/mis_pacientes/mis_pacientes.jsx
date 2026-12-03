import mis from "./mis_pacientes.module.css";
import styles from "../../principales.module.css";
import {
  BotonAccion,
  InputInfoSinLabel,
  NavBarMental,
  NombrePantalla,
  PacienteConFoto,
  StatusBadge,
} from "../../principales";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useFetchData } from "../../../hooks/useFetchData";
import { usePagination } from "../../../hooks/usePagination";
import { pacientesPsicologoRequest } from "../../../api/citas";

export function MisPacientes() {
  const {
    data: [pacientes],
    loading,
    error,
    mensaje,
  } = useFetchData([pacientesPsicologoRequest]);

  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const handleFiltroNombreChange = (e) => {
    setPage(1);
    setFiltroNombre(e.target.value);
  };

  const handleFiltroEstadoChange = (e) => {
    setPage(1);
    setFiltroEstado(e.target.value);
  };

  const lista = pacientes || [];
  const totalPendientes = lista.filter((p) => p.estado === "Pendiente").length;
  const totalRealizados = lista.filter((p) => p.estado === "Realizado").length;

  const datosFiltrados = lista.filter((pac) => {
    const nombreCompleto = `${pac.nombre} ${pac.apellidop}`.toLowerCase();
    const coincideNombre = nombreCompleto.includes(filtroNombre.toLowerCase());
    const coincideEstado =
      filtroEstado === "" || pac.estado.includes(filtroEstado);
    return coincideNombre && coincideEstado;
  });

  const itemsPerPage = 9;
  const {
    currentData,
    page,
    setPage,
    endIndex,
    handleNextPage,
    handlePreviousPage,
  } = usePagination(datosFiltrados, itemsPerPage);

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container">
          <NombrePantalla nombre="Mis pacientes" />

          <div className="ms-stats-grid">
            <div className="ms-stat-card">
              <span className="ms-stat-label">Pacientes</span>
              <span className="ms-stat-value">{lista.length}</span>
            </div>
            <div className="ms-stat-card">
              <span className="ms-stat-label">Pendientes</span>
              <span className="ms-stat-value">{totalPendientes}</span>
            </div>
            <div className="ms-stat-card">
              <span className="ms-stat-label">Realizados</span>
              <span className="ms-stat-value">{totalRealizados}</span>
            </div>
          </div>

          <form className="ms-toolbar" onSubmit={(e) => e.preventDefault()}>
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-7">
                <InputInfoSinLabel
                  value={filtroNombre}
                  placeholder="Buscar por nombre"
                  onChange={handleFiltroNombreChange}
                />
              </div>
              <div className="col-12 col-md-5">
                <select
                  className="form-select"
                  value={filtroEstado}
                  onChange={handleFiltroEstadoChange}
                >
                  <option value="">Todos los estados</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="Ausente">Ausente</option>
                  <option value="Realizado">Realizado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>
            </div>
          </form>

          {currentData.length === 0 ? (
            <div className="card ms-card-surface p-5 text-center">
              <b style={{ color: "var(--ms-text-muted)" }}>
                No se encontraron pacientes
              </b>
            </div>
          ) : (
            <div className="row g-4">
              {currentData.map((paciente) => (
                <div
                  className="col-12 col-md-6 col-lg-4"
                  key={paciente.idpaciente}
                >
                  <div
                    className={`card ms-card-surface ms-card-hover ${mis.myCard}`}
                  >
                    <div className="card-body p-4 d-flex flex-column justify-content-between align-items-center text-center gap-2">
                      <StatusBadge estado={paciente.estado} />
                      <PacienteConFoto
                        foto={paciente.foto}
                        nombre={paciente.nombre + " " + paciente.apellidop}
                        dni={paciente.dni}
                        labelFecha={
                          paciente.estado === "Pendiente"
                            ? "Próxima cita"
                            : "Última cita"
                        }
                        fecha={paciente.fecha}
                      />
                      <div className="d-flex flex-wrap justify-content-center gap-2 pt-1">
                        {paciente.estado === "Pendiente" && paciente.online && (
                          <Link to={`/cita-virtual/${paciente.idcita}`}>
                            <button
                              type="button"
                              className="btn btn-dark"
                            >
                              {paciente.estado_sesion === "Finalizada"
                                ? "Esperando pago"
                                : "Sala virtual"}
                            </button>
                          </Link>
                        )}
                        <Link
                          to={
                            paciente.estado === "Pendiente"
                              ? `/generar-diagnostico/${paciente.idcita}`
                              : `/historia-clinica/${paciente.idpaciente}`
                          }
                        >
                          <BotonAccion
                            nombre={
                              paciente.estado === "Pendiente"
                                ? "Generar diagnóstico"
                                : "Ver historia clínica"
                            }
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="ms-pagination">
            <button
              className="btn btn-light"
              onClick={handlePreviousPage}
              disabled={page === 1}
            >
              Anterior
            </button>
            <button
              className="btn btn-light"
              onClick={handleNextPage}
              disabled={endIndex >= datosFiltrados.length}
            >
              Siguiente
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
