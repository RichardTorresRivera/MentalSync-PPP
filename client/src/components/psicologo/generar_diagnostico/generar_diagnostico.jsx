import gen from "./generar_diagnostico.module.css";
import styles from "../../principales.module.css";
import {
  BotonAccion,
  NavBarMental,
  NombrePantalla,
  PacienteConFoto,
} from "../../principales";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import { citaRequest, putCitaRequest } from "../../../api/citas";
import { diagnosticosRequest } from "../../../api/diagnostico";
import { useForm } from "react-hook-form";
import { useToast } from "../../../context/ToastContext";

export function GenerarDiagnostico() {
  const { idcita } = useParams();
  const navigate = useNavigate();

  const {
    data: [cita, diagnosticos],
    loading,
    error,
    mensaje,
  } = useFetchData([() => citaRequest(idcita), diagnosticosRequest]);

  const { register, handleSubmit } = useForm();
  const { showToast } = useToast();

  const onSubmit = async (data) => {
    try {
      await putCitaRequest(idcita, data);
      showToast("Diagnóstico guardado correctamente", "success");
      navigate("/mis-pacientes");
    } catch (error) {
      showToast(
        error?.response?.data?.message || "Error al actualizar la cita",
        "error"
      );
    }
  };

  return (
    <div className={styles.fondo}>
      <NavBarMental />
      {loading ? (
        <div className="ms-state-box">Cargando ...</div>
      ) : error ? (
        <div className="ms-state-box">{mensaje}</div>
      ) : (
        <section className="ms-page-container" style={{ maxWidth: "1200px" }}>
          <NombrePantalla nombre="Generar diagnóstico" />

          <div className={gen.myInfo}>
            <p>
              <b>Motivo: </b>
              {cita.motivo}
            </p>
            <p>
              <b>Fecha y hora: </b>
              {cita.fecha + " " + cita.hora}
            </p>
            <p>
              <b>Online: </b>
              {cita.online ? "Si" : "No"}
            </p>
          </div>

          <div className={`card ms-card-surface ${gen.myCard}`}>
            <div className="card-body p-4 p-md-5">
              <div className="row g-4 align-items-start">
                <div className="col-lg-4 text-center">
                  <PacienteConFoto
                    foto={cita.foto_paciente}
                    nombre={
                      cita.nombre_paciente + " " + cita.apellidop_paciente
                    }
                    dni={cita.dni_paciente}
                  />
                  <div className="mt-3">
                    <Link to={`/historia-clinica/${cita.idpaciente}`}>
                      <BotonAccion nombre="Ver historia clínica" />
                    </Link>
                  </div>
                </div>

                <div className="col-lg-8">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="selectDiagnostico" className="form-label">
                          Diagnóstico
                        </label>
                        <select
                          id="selectDiagnostico"
                          className="form-select"
                          {...register("iddiagnostico", {
                            required: true,
                          })}
                        >
                          <option value="">Seleccione un diagnóstico</option>
                          {diagnosticos.map((dg) => (
                            <option
                              key={dg.iddiagnostico}
                              value={dg.iddiagnostico}
                            >
                              {dg.nombre}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="selectEstado" className="form-label">
                          Estado
                        </label>
                        <select
                          id="selectEstado"
                          className="form-select"
                          {...register("estado", { required: true })}
                        >
                          <option value="">Seleccione el estado</option>
                          <option value="Pendiente">Pendiente</option>
                          <option value="Ausente">Ausente</option>
                          <option value="Realizado">Realizado</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="textareaComentarios" className="form-label">
                        Comentarios
                      </label>
                      <textarea
                        id="textareaComentarios"
                        className="form-control"
                        rows="4"
                        {...register("comentario", {
                          required: true,
                        })}
                      ></textarea>
                    </div>

                    <div className="d-flex justify-content-end">
                      <BotonAccion nombre="Aceptar" />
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
