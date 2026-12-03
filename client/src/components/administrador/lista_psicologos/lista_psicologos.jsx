import mis from "./lista_psicologos.module.css";
import styles from "../../principales.module.css";
import {
  InputInfoSinLabel,
  NavBarAdmin,
  NombrePantalla,
  PsicologoConFoto,
  SelectInfo,
} from "../../principales";
import { Link } from "react-router-dom";
import { useState } from "react";
import { psicologosRequestAdmin } from "../../../api/psicologos";
import { especialidesRequest } from "../../../api/especialidades";
import { useFetchData } from "../../../hooks/useFetchData";
import { usePagination } from "../../../hooks/usePagination";

export function BotonesOpciones(props) {
  return (
    <div className="d-flex justify-content-center gap-2 flex-wrap pt-2">
      <Link to={`/modificar-datos-psicologo/${props.id}`}>
        <button className="btn btn-primary">Ver datos</button>
      </Link>
      <Link to="/lista-psicologos">
        <button className="btn btn-light">Eliminar</button>
      </Link>
    </div>
  );
}

export function ListaPsicologos() {
  const {
    data: [especialidades, psicologos],
    loading,
    error,
    mensaje,
  } = useFetchData([especialidesRequest, psicologosRequestAdmin]);

  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroEspecialidad, setFiltroEspecialidad] = useState("");

  const handleFiltroNombreChange = (e) => {
    setPage(1);
    setFiltroNombre(e.target.value);
  };

  const handleFiltroEspecialidadChange = (e) => {
    setPage(1);
    setFiltroEspecialidad(e.target.value);
  };

  const datosFiltrados = (psicologos || []).filter((psico) => {
    const coincideNombre = psico.nombre
      .toLowerCase()
      .includes(filtroNombre.toLowerCase());
    const coincideEspecialidad =
      filtroEspecialidad === "" ||
      psico.especialidades.some((esp) => esp.nombre === filtroEspecialidad);
    return coincideNombre && coincideEspecialidad;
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
      <NavBarAdmin />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <div style={{ marginBottom: "-1.25rem" }}>
              <NombrePantalla nombre="Lista de psicólogos" />
            </div>
            <Link to="/agregar-psicologo" className="btn btn-primary">
              Agregar psicólogo
            </Link>
          </div>

          <form
            className="ms-toolbar"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-6">
                <InputInfoSinLabel
                  value={filtroNombre}
                  onChange={handleFiltroNombreChange}
                  placeholder="Buscar por nombre"
                />
              </div>
              <div className="col-12 col-md-6">
                <SelectInfo
                  descripcion="Todas las especialidades"
                  options={especialidades}
                  filtro={filtroEspecialidad}
                  handleFiltroChange={handleFiltroEspecialidadChange}
                />
              </div>
            </div>
          </form>

          <div className="row g-4">
            {currentData.map((psico) => (
              <div className="col-12 col-md-6 col-lg-4" key={psico.idpsicologo}>
                <div className={`card ms-card-surface ms-card-hover ${mis.myCard}`}>
                  <div className="card-body p-4 d-flex flex-column justify-content-between align-items-center text-center">
                    <PsicologoConFoto
                      foto={psico.foto}
                      nombre={psico.nombre + " " + psico.apellidop}
                      identificador={psico.dni}
                    />
                    <BotonesOpciones id={psico.idpsicologo} />
                  </div>
                </div>
              </div>
            ))}
          </div>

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
