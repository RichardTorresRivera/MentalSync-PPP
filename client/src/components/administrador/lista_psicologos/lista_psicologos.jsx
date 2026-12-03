import { useEffect, useState } from "react";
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
import {
  deletePsicologoRequest,
  psicologosRequestAdmin,
} from "../../../api/psicologos";
import { especialidesRequest } from "../../../api/especialidades";
import { usePagination } from "../../../hooks/usePagination";
import { useToast } from "../../../context/ToastContext";

export function ListaPsicologos() {
  const { showToast } = useToast();
  const [especialidades, setEspecialidades] = useState([]);
  const [psicologos, setPsicologos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [psicoAEliminar, setPsicoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroEspecialidad, setFiltroEspecialidad] = useState("");

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [espRes, psicoRes] = await Promise.all([
        especialidesRequest(),
        psicologosRequestAdmin(),
      ]);
      setEspecialidades(espRes.data || []);
      setPsicologos(psicoRes.data || []);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleFiltroNombreChange = (e) => {
    setPage(1);
    setFiltroNombre(e.target.value);
  };

  const handleFiltroEspecialidadChange = (e) => {
    setPage(1);
    setFiltroEspecialidad(e.target.value);
  };

  const confirmarEliminacion = async () => {
    if (!psicoAEliminar) return;
    try {
      setEliminando(true);
      await deletePsicologoRequest(psicoAEliminar.idpsicologo);
      showToast("Psicólogo eliminado correctamente", "success");
      setPsicoAEliminar(null);
      await cargarDatos();
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al eliminar psicólogo",
        "error"
      );
    } finally {
      setEliminando(false);
    }
  };

  const datosFiltrados = psicologos.filter((psico) => {
    const nombreCompleto = `${psico.nombre} ${psico.apellidop}`.toLowerCase();
    const coincideNombre = nombreCompleto.includes(filtroNombre.toLowerCase());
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

  const totalOnline = psicologos.filter((p) => p.consulta_online).length;

  return (
    <div className={styles.fondo}>
      <NavBarAdmin />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{error}</div>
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

          <div className="ms-stats-grid">
            <div className="ms-stat-card">
              <span className="ms-stat-label">Psicólogos</span>
              <span className="ms-stat-value">{psicologos.length}</span>
            </div>
            <div className="ms-stat-card">
              <span className="ms-stat-label">Consulta online</span>
              <span className="ms-stat-value">{totalOnline}</span>
            </div>
            <div className="ms-stat-card">
              <span className="ms-stat-label">Especialidades</span>
              <span className="ms-stat-value">{especialidades.length}</span>
            </div>
          </div>

          <form className="ms-toolbar" onSubmit={(e) => e.preventDefault()}>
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
              <div
                className="col-12 col-md-6 col-lg-4"
                key={psico.idpsicologo}
              >
                <div
                  className={`card ms-card-surface ms-card-hover ${mis.myCard}`}
                >
                  <div className="card-body p-4 d-flex flex-column justify-content-between align-items-center text-center gap-2">
                    {psico.promedio_calificacion > 0 && (
                      <span className="ms-rating-pill">
                        <span style={{ color: "#f59e0b" }}>★</span>
                        {Number(psico.promedio_calificacion).toFixed(1)}
                      </span>
                    )}
                    <PsicologoConFoto
                      foto={psico.foto}
                      nombre={psico.nombre + " " + psico.apellidop}
                      identificador={psico.dni}
                    />
                    <div className="d-flex justify-content-center gap-2 flex-wrap pt-2">
                      <Link
                        to={`/modificar-datos-psicologo/${psico.idpsicologo}`}
                      >
                        <button type="button" className="btn btn-primary">
                          Ver datos
                        </button>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-light"
                        onClick={() => setPsicoAEliminar(psico)}
                      >
                        Eliminar
                      </button>
                    </div>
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

      {psicoAEliminar && (
        <div
          className="ms-modal-backdrop"
          onClick={() => !eliminando && setPsicoAEliminar(null)}
        >
          <div
            className="ms-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h5 className="fw-bold mb-2">Eliminar psicólogo</h5>
            <p className="mb-4" style={{ color: "var(--ms-text-muted)" }}>
              ¿Seguro que deseas eliminar a{" "}
              <b>
                {psicoAEliminar.nombre} {psicoAEliminar.apellidop}
              </b>
              ?
            </p>
            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                disabled={eliminando}
                onClick={() => setPsicoAEliminar(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={eliminando}
                onClick={confirmarEliminacion}
              >
                {eliminando ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
