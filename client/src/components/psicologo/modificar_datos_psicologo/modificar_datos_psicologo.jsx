import modi from "./modificar_datos_psicologo.module.css";
import styles from "../../principales.module.css";
import {
  BotonAccion,
  NavBarMental,
  NombrePantalla,
  PsicologoConFoto,
} from "../../principales";
import { LabelModifDatosSoloLectura } from "../../paciente/modificar_datos_paciente/modificar_datos_paciente";
import { useEffect, useState } from "react";
import {
  getEspFaltantesRequest,
  getTurnosRequest,
  perfilPsicologoRequest,
  updateEspPsicologoRequest,
  updatePsicologoRequest,
  updateTurnosPsicologoRequest,
} from "../../../api/psicologos";
import { useToast } from "../../../context/ToastContext";

const DIAS_DISPONIBLES = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

function formatearHora(hora) {
  if (!hora) return "";
  const [h, m] = hora.split(":");
  const hNum = parseInt(h, 10);
  const amPm = hNum >= 12 ? "PM" : "AM";
  const hora12 = hNum % 12 || 12;
  return `${hora12}:${m} ${amPm}`;
}

export function ModificarDatosPsicologo() {
  const { showToast } = useToast();
  const [psicologo, setPsicologo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [consultaOnline, setConsultaOnline] = useState(false);
  const [disponibilidad, setDisponibilidad] = useState(false);
  const [descripcion, setDescripcion] = useState("");
  const [cuentaBancaria, setCuentaBancaria] = useState("");
  const [cci, setCci] = useState("");
  const [numeroYape, setNumeroYape] = useState("");
  const [tarifa, setTarifa] = useState("80");

  const [especialidadesActuales, setEspecialidadesActuales] = useState([]);
  const [especialidadesFaltantes, setEspecialidadesFaltantes] = useState([]);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState("");

  const [turnos, setTurnos] = useState([]);
  const [horariosActuales, setHorariosActuales] = useState([]);
  const [diaSeleccionado, setDiaSeleccionado] = useState("");
  const [turnoSeleccionado, setTurnoSeleccionado] = useState("");

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [perfilRes, faltantesRes, turnosRes] = await Promise.all([
        perfilPsicologoRequest(),
        getEspFaltantesRequest(),
        getTurnosRequest(),
      ]);

      const data = perfilRes.data;
      setPsicologo(data);
      setConsultaOnline(Boolean(data.consulta_online));
      setDisponibilidad(Boolean(data.disponibilidad));
      setDescripcion(data.descripcion || "");
      setCuentaBancaria(data.cuenta_bancaria || "");
      setCci(data.cci || "");
      setNumeroYape(data.numero_yape || "");
      setTarifa(data.tarifa ? String(data.tarifa) : "80");
      setEspecialidadesActuales(data.especialidades || []);
      setHorariosActuales(data.horarios || []);
      setEspecialidadesFaltantes(faltantesRes.data || []);
      setTurnos(turnosRes.data || []);
    } catch {
      showToast("Error al cargar el perfil", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const agregarEspecialidad = async () => {
    if (!especialidadSeleccionada) return;
    try {
      await updateEspPsicologoRequest([parseInt(especialidadSeleccionada, 10)]);
      showToast("Especialidad agregada", "success");
      setEspecialidadSeleccionada("");
      await cargarDatos();
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al agregar especialidad",
        "error"
      );
    }
  };

  const agregarHorario = async () => {
    if (!diaSeleccionado || !turnoSeleccionado) return;
    try {
      await updateTurnosPsicologoRequest([
        {
          idturno: parseInt(turnoSeleccionado, 10),
          dia_semana: diaSeleccionado,
        },
      ]);
      showToast("Horario agregado", "success");
      setTurnoSeleccionado("");
      await cargarDatos();
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al agregar horario",
        "error"
      );
    }
  };

  const handleGuardarPerfil = async (e) => {
    e.preventDefault();
    try {
      setGuardando(true);
      await updatePsicologoRequest({
        disponibilidad,
        foto: psicologo?.foto || null,
        descripcion,
        consulta_online: consultaOnline,
        cuenta_bancaria: cuentaBancaria.trim() || null,
        cci: cci.trim() || null,
        numero_yape: numeroYape.trim() || null,
        tarifa: tarifa ? Number(tarifa) : null,
      });
      showToast("Cambios guardados correctamente", "success");
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al guardar cambios",
        "error"
      );
    } finally {
      setGuardando(false);
    }
  };

  const turnosDelDia =
    horariosActuales.find((h) => h.dia === diaSeleccionado)?.turnos || [];

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      {loading || !psicologo ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : (
        <section className="ms-page-container">
          <NombrePantalla nombre="Modificar datos de psicólogo" />

          <div className="row g-4 align-items-start">
            <div className="col-lg-3">
              <div className={`card ms-card-surface ${modi.myCard}`}>
                <div className="card-body p-4">
                  <PsicologoConFoto
                    foto={psicologo.foto}
                    nombre={`${psicologo.nombre} ${psicologo.apellidop}`}
                    identificador={psicologo.dni}
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-9">
              <div className={`card ms-card-surface ${modi.myCard}`}>
                <div className="card-body p-4 p-md-5">
                  <form onSubmit={handleGuardarPerfil}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <LabelModifDatosSoloLectura
                          propiedad="Nombres"
                          ejemplo={psicologo.nombre}
                        />
                      </div>
                      <div className="col-md-6">
                        <LabelModifDatosSoloLectura
                          propiedad="Apellidos"
                          ejemplo={`${psicologo.apellidop} ${psicologo.apellidom}`}
                        />
                      </div>
                    </div>

                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="dia" className="form-label">
                          Día de atención
                        </label>
                        <select
                          className="form-select mb-3"
                          id="dia"
                          value={diaSeleccionado}
                          onChange={(e) => setDiaSeleccionado(e.target.value)}
                        >
                          <option value="">Selecciona un día</option>
                          {DIAS_DISPONIBLES.map((dia) => (
                            <option key={dia} value={dia}>
                              {dia}
                            </option>
                          ))}
                        </select>

                        {diaSeleccionado && (
                          <>
                            <label className="form-label">
                              Horarios en {diaSeleccionado}
                            </label>
                            <ul className={modi.scheduleList}>
                              {turnosDelDia.length === 0 ? (
                                <li
                                  className="small"
                                  style={{ color: "var(--ms-text-muted)" }}
                                >
                                  Sin horarios registrados
                                </li>
                              ) : (
                                turnosDelDia.map((t, idx) => (
                                  <li key={idx} className="ms-badge-pill">
                                    {formatearHora(t.hora_inicio)} -{" "}
                                    {formatearHora(t.hora_fin)}
                                  </li>
                                ))
                              )}
                            </ul>
                          </>
                        )}

                        <label htmlFor="nuevoHorario" className="form-label">
                          Añadir horario
                        </label>
                        <div className="input-group">
                          <select
                            className="form-select"
                            id="nuevoHorario"
                            value={turnoSeleccionado}
                            onChange={(e) =>
                              setTurnoSeleccionado(e.target.value)
                            }
                          >
                            <option value="">Selecciona un turno</option>
                            {turnos.map((t) => (
                              <option key={t.idturno} value={t.idturno}>
                                {formatearHora(t.hora_inicio)} -{" "}
                                {formatearHora(t.hora_fin)}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={agregarHorario}
                            disabled={!diaSeleccionado || !turnoSeleccionado}
                          >
                            Agregar
                          </button>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Opciones</label>
                        <ul className="list-group mb-3">
                          <li className="list-group-item">
                            <input
                              className="form-check-input me-3"
                              type="checkbox"
                              id="secondCheckbox"
                              checked={consultaOnline}
                              onChange={(e) =>
                                setConsultaOnline(e.target.checked)
                              }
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
                              checked={disponibilidad}
                              onChange={(e) =>
                                setDisponibilidad(e.target.checked)
                              }
                            />
                            <label
                              className="form-check-label"
                              htmlFor="firstCheckbox"
                            >
                              Disponibilidad
                            </label>
                          </li>
                        </ul>

                        <label className="form-label">Especialidades</label>
                        <ul className={modi.scheduleList}>
                          {especialidadesActuales.map((esp, idx) => (
                            <li key={idx} className="ms-badge-pill">
                              {esp.nombre}
                            </li>
                          ))}
                        </ul>

                        <div className="input-group">
                          <select
                            className="form-select"
                            value={especialidadSeleccionada}
                            onChange={(e) =>
                              setEspecialidadSeleccionada(e.target.value)
                            }
                          >
                            <option value="">Añadir especialidad</option>
                            {especialidadesFaltantes.map((esp) => (
                              <option
                                key={esp.idespecialidad}
                                value={esp.idespecialidad}
                              >
                                {esp.nombre}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={agregarEspecialidad}
                            disabled={!especialidadSeleccionada}
                          >
                            Agregar
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="descripcion" className="form-label">
                        Descripción
                      </label>
                      <textarea
                        className="form-control"
                        id="descripcion"
                        rows="3"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                      ></textarea>
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <label htmlFor="cuentaBancaria" className="form-label">
                          Cuenta bancaria
                        </label>
                        <input
                          id="cuentaBancaria"
                          type="text"
                          className="form-control"
                          placeholder="Ej. BCP 191-12345678-0-12"
                          value={cuentaBancaria}
                          onChange={(e) => setCuentaBancaria(e.target.value)}
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="cci" className="form-label">
                          CCI
                        </label>
                        <input
                          id="cci"
                          type="text"
                          className="form-control"
                          placeholder="20 dígitos"
                          value={cci}
                          onChange={(e) => setCci(e.target.value)}
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="numeroYape" className="form-label">
                          Número Yape
                        </label>
                        <input
                          id="numeroYape"
                          type="text"
                          className="form-control"
                          placeholder="Ej. 987 654 321"
                          value={numeroYape}
                          onChange={(e) => setNumeroYape(e.target.value)}
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="tarifa" className="form-label">
                          Tarifa por sesión (S/)
                        </label>
                        <input
                          id="tarifa"
                          type="number"
                          step="0.50"
                          min="0"
                          className="form-control"
                          value={tarifa}
                          onChange={(e) => setTarifa(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="d-flex justify-content-end pt-1">
                      <BotonAccion
                        nombre={guardando ? "Guardando..." : "Guardar Cambios"}
                        disabled={guardando}
                      />
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
