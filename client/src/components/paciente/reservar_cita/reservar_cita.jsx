import styles from "../../principales.module.css";
import {
  BotonAccion,
  InputInfoConLabel,
  NavBarMental,
  NombrePantalla,
} from "../../principales";
import { useNavigate, useParams } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import { psicologoRequest } from "../../../api/psicologos";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { createCitaRequest } from "../../../api/citas";
import { useToast } from "../../../context/ToastContext";

export function ReservaCita() {
  const { idpsicologo } = useParams();
  const {
    data: [psicologo],
    loading,
    error,
    mensaje,
  } = useFetchData([() => psicologoRequest(idpsicologo)]);

  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const onSubmit = async (data) => {
    try {
      const datosCompletos = {
        ...data,
        idpsicologo,
      };
      await createCitaRequest(datosCompletos);
      showToast("Cita creada satisfactoriamente", "success");
      navigate("/mis-citas");
    } catch (error) {
      showToast(
        error?.response?.data?.message || "Error al crear la cita",
        "error"
      );
    }
  };

  const [diaSeleccionado, setDiaSeleccionado] = useState("");

  const diasDisponibles =
    psicologo?.horarios.map((horario) => horario.dia) || [];

  const horariosPorDia =
    psicologo?.horarios.reduce((acc, horario) => {
      acc[horario.dia] = horario.turnos.map((turno) => ({
        idhorario: turno.idhorario,
        rango: `${formatearHora(turno.hora_inicio)} - ${formatearHora(
          turno.hora_fin
        )}`,
      }));
      return acc;
    }, {}) || {};

  const handleDiaChange = (e) => {
    setDiaSeleccionado(e.target.value);
  };

  function formatearHora(hora) {
    const [h, m] = hora.split(":");
    const amPm = h >= 12 ? "PM" : "AM";
    const hora12 = h % 12 || 12;
    return `${hora12}:${m} ${amPm}`;
  }

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container" style={{ maxWidth: "820px" }}>
          <NombrePantalla nombre="Reservar cita" />
          <div className="card ms-card-surface">
            <div className="card-body p-4 p-md-5">
              <div className="row g-3 mb-3">
                <InputInfoConLabel
                  propiedad="Nombre"
                  ejemplo={psicologo.nombre}
                />
                <InputInfoConLabel
                  propiedad="Apellidos"
                  ejemplo={psicologo.apellidop + " " + psicologo.apellidom}
                />
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="dia" className="form-label">
                      Día de atención
                    </label>
                    <select
                      className="form-select"
                      id="dia"
                      value={diaSeleccionado}
                      onChange={handleDiaChange}
                    >
                      <option value="">Selecciona un día</option>
                      {diasDisponibles.map((dia) => (
                        <option key={dia} value={dia}>
                          {dia}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="horario" className="form-label">
                      Horario disponible
                    </label>
                    <select
                      className="form-select"
                      id="horario"
                      disabled={!diaSeleccionado}
                      {...register("idhorario", { required: true })}
                    >
                      <option value="">Selecciona un horario</option>
                      {diaSeleccionado &&
                        horariosPorDia[diaSeleccionado]?.map((horario) => (
                          <option
                            key={horario.idhorario}
                            value={horario.idhorario}
                          >
                            {horario.rango}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="descripcion" className="form-label">
                    Motivo
                  </label>
                  <textarea
                    className="form-control"
                    id="descripcion"
                    rows="4"
                    maxLength="255"
                    placeholder="Ingrese el motivo de la cita"
                    {...register("motivo", { required: true })}
                  ></textarea>
                </div>

                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-2">
                  <div className="form-check m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="secondCheckbox"
                      {...register("online")}
                    />
                    <label
                      className="form-check-label ms-1 fw-medium"
                      htmlFor="secondCheckbox"
                    >
                      Consulta Online
                    </label>
                  </div>

                  <BotonAccion nombre="Completar cita" />
                </div>
              </form>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
