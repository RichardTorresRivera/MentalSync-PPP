import modi from "./modificar_datos_paciente.module.css";
import styles from "../../principales.module.css";
import {
  NavBarMental,
  NombrePantalla,
  PacienteConFoto,
} from "../../principales";
import { useNavigate } from "react-router-dom";
import { useFetchData } from "../../../hooks/useFetchData";
import {
  perfilPacienteRequest,
  putPacienteRequest,
} from "../../../api/pacientes";
import { useForm } from "react-hook-form";
import { useToast } from "../../../context/ToastContext";

export function LabelModifDatosSoloLectura(props) {
  return (
    <div className="mb-3">
      <label className="form-label">{props.propiedad}</label>
      <input
        type="text"
        className="form-control"
        placeholder={`${props.ejemplo}`}
        readOnly
      />
    </div>
  );
}

export function LabelModifDatosEditar(props) {
  return (
    <div className="mb-3">
      <label className="form-label">{props.propiedad}</label>
      <input
        type="text"
        className="form-control"
        placeholder={`${props.ejemplo}`}
      />
    </div>
  );
}

export function ModificarDatosPaciente() {
  const {
    data: [paciente],
    loading,
    error,
    mensaje,
  } = useFetchData([perfilPacienteRequest]);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      await putPacienteRequest({
        correo: data.correo,
        contrasenia: data.password,
      });
      showToast("Datos actualizados correctamente", "success");
      navigate("/principal");
    } catch (error) {
      showToast(
        error?.response?.data?.message || "Hubo un error al actualizar",
        "error"
      );
      reset();
    }
  };

  return (
    <div className={styles.fondo}>
      <NavBarMental />

      <section className="ms-page-container" style={{ maxWidth: "1020px" }}>
        <NombrePantalla nombre="Modificar datos de paciente" />
        {loading ? (
          <div className="ms-state-box">Cargando ...</div>
        ) : error ? (
          <div className="ms-state-box">{mensaje}</div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-lg-4">
              <div className={`card ms-card-surface ${modi.myCard}`}>
                <div className="card-body p-4">
                  <PacienteConFoto
                    foto={paciente.foto}
                    nombre={paciente.nombre + " " + paciente.apellidop}
                    dni={paciente.dni}
                    ultimaCita="23/09/2024"
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className={`card ms-card-surface ${modi.myCard}`}>
                <div className="card-body p-4 p-md-5">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <LabelModifDatosSoloLectura
                        propiedad="Nombres"
                        ejemplo={paciente.nombre}
                      />
                    </div>
                    <div className="col-md-6">
                      <LabelModifDatosSoloLectura
                        propiedad="Apellidos"
                        ejemplo={paciente.apellidop + " " + paciente.apellidom}
                      />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                      <label htmlFor="inputCorreo" className="form-label">
                        Correo:
                      </label>
                      <input
                        type="text"
                        id="inputCorreo"
                        className="form-control"
                        placeholder={paciente.correo}
                        {...register("correo", {
                          required: {
                            value: true,
                            message: "Correo es requerido",
                          },
                          pattern: {
                            value:
                              /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/,
                            message: "Correo no válido",
                          },
                        })}
                      />
                      {errors.correo && (
                        <p className="text-danger small mt-1 mb-0">
                          {errors.correo.message}
                        </p>
                      )}
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <label htmlFor="password" className="form-label">
                          Nueva contraseña:
                        </label>
                        <input
                          id="password"
                          className="form-control"
                          type="password"
                          placeholder="contraseña"
                          {...register("password", {
                            required: {
                              value: true,
                              message: "Contraseña es requerida",
                            },
                            minLength: {
                              value: 6,
                              message:
                                "La contraseña debe ser mayor a 6 caracteres",
                            },
                          })}
                        />
                        {errors.password && (
                          <p className="text-danger small mt-1 mb-0">
                            {errors.password.message}
                          </p>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label
                          htmlFor="confirmarPassword"
                          className="form-label"
                        >
                          Confirmar contraseña:
                        </label>
                        <input
                          id="confirmarPassword"
                          className="form-control"
                          type="password"
                          placeholder="nueva contraseña"
                          {...register("confirmarPassword", {
                            required: {
                              value: true,
                              message: "Confirmar contraseña es requerido",
                            },
                            validate: (value) =>
                              value === getValues("password") ||
                              "Las contraseñas no coinciden",
                          })}
                        />
                        {errors.confirmarPassword && (
                          <p className="text-danger small mt-1 mb-0">
                            {errors.confirmarPassword.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="d-flex justify-content-end">
                      <button type="submit" className="btn btn-primary">
                        Guardar cambios
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
