import {
  NavBarMental,
  NombrePantalla,
  InfoPsicologo,
  InputInfoSinLabel,
} from "../../principales";
import styles from "../../principales.module.css";
import { Link } from "react-router-dom";
import { especialidesRequest } from "../../../api/especialidades";
import { psicologosRequest } from "../../../api/psicologos";
import { useState } from "react";
import { useFetchData } from "../../../hooks/useFetchData";
import { usePagination } from "../../../hooks/usePagination";

export function BuscarPsico() {
  const {
    data: [especialidades, psicologos],
    loading,
    error,
    mensaje,
  } = useFetchData([especialidesRequest, psicologosRequest]);

  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroEspecialidad, setFiltroEspecialidad] = useState("");
  const [filtroConsultaOnline, setFiltroConsultaOnline] = useState(false);

  const handleFiltroNombreChange = (e) => {
    setPage(1);
    setFiltroNombre(e.target.value);
  };

  const handleFiltroEspecialidadChange = (e) => {
    setPage(1);
    setFiltroEspecialidad(e.target.value);
  };

  const handleFiltroConsultaOnlineChange = (e) => {
    setPage(1);
    setFiltroConsultaOnline(e.target.checked);
  };

  const datosFiltrados = (psicologos || []).filter((psico) => {
    const nombreCompleto = `${psico.nombre} ${psico.apellidop}`.toLowerCase();
    const coincideNombre = nombreCompleto.includes(filtroNombre.toLowerCase());
    const coincideEspecialidad =
      filtroEspecialidad === "" ||
      psico.especialidades.some((esp) => esp.nombre === filtroEspecialidad);
    const coincideConsultaOnline =
      !filtroConsultaOnline || psico.consulta_online === filtroConsultaOnline;
    return coincideNombre && coincideEspecialidad && coincideConsultaOnline;
  });

  const itemsPerPage = 10;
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
        <div className="ms-state-box">Cargando...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <div style={{ marginBottom: "-1.25rem" }}>
              <NombrePantalla nombre="Buscar psicólogo" />
            </div>
            <Link to="/mis-citas" className="btn btn-dark d-md-none">
              Mis citas
            </Link>
          </div>

          <form className="ms-toolbar" onSubmit={(e) => e.preventDefault()}>
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-5">
                <InputInfoSinLabel
                  value={filtroNombre}
                  onChange={handleFiltroNombreChange}
                  placeholder="Buscar por nombre"
                />
              </div>

              <div className="col-12 col-md-4">
                <select
                  className="form-select"
                  value={filtroEspecialidad}
                  onChange={handleFiltroEspecialidadChange}
                >
                  <option value="">Todas las especialidades</option>
                  {especialidades.map((esp) => (
                    <option key={esp.idespecialidad} value={esp.nombre}>
                      {esp.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-3 d-flex align-items-center justify-content-md-end">
                <div className="form-check m-0">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="online"
                    checked={filtroConsultaOnline}
                    onChange={handleFiltroConsultaOnlineChange}
                  />
                  <label
                    className="form-check-label ms-1 fw-medium"
                    htmlFor="online"
                  >
                    Consulta online
                  </label>
                </div>
              </div>
            </div>
          </form>

          {currentData.length === 0 ? (
            <div className="card ms-card-surface p-5 text-center">
              <b style={{ color: "var(--ms-text-muted)" }}>
                No se encontraron psicólogos
              </b>
            </div>
          ) : (
            <div className="row g-4">
              {currentData.map((psico) => (
                <div className="col-12 col-lg-6" key={psico.idpsicologo}>
                  <InfoPsicologo
                    idpsicologo={psico.idpsicologo}
                    dni={psico.dni}
                    nombre={`${psico.nombre} ${psico.apellidop}`}
                    descripcion={psico.descripcion}
                    foto={psico.foto}
                    especialidades={psico.especialidades}
                    consulta_online={psico.consulta_online}
                    promedio_calificacion={psico.promedio_calificacion}
                    total_calificaciones={psico.total_calificaciones}
                  />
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
