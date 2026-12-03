import logoMental from "../../../assets/logo_mentalsync.png";
import { BotonAccion } from "../../principales";
import styles from "./inicio.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useForm } from "react-hook-form";
import { useEffect } from "react";

export function FormCrearCuenta({ error, onSubmit, register, errors }) {
  return (
    <div className={`${styles.formCard} ${styles.formCardRegister}`}>
      <h2 className={`text-center ${styles.subtitle}`}>Crear cuenta</h2>
      {error && <div className={styles.alertError}>{error}</div>}
      <form className="row g-3" onSubmit={onSubmit}>
        <div className="col-12">
          <label htmlFor="inputNombre" className="form-label">
            Nombres
          </label>
          <input
            type="text"
            className="form-control"
            id="inputNombre"
            {...register("nombre", { required: true })}
          />
          {errors.nombre && (
            <p className={`text-danger ${styles.errorText}`}>
              Nombre es requerido
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputApellidoP" className="form-label">
            Apellido paterno
          </label>
          <input
            type="text"
            className="form-control"
            id="inputApellidoP"
            {...register("apellidop", { required: true })}
          />
          {errors.apellidop && (
            <p className={`text-danger ${styles.errorText}`}>
              Apellido paterno es requerido
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputApellidoM" className="form-label">
            Apellido materno
          </label>
          <input
            type="text"
            className="form-control"
            id="inputApellidoM"
            {...register("apellidom", { required: true })}
          />
          {errors.apellidom && (
            <p className={`text-danger ${styles.errorText}`}>
              Apellido materno es requerido
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputDNI" className="form-label">
            DNI
          </label>
          <input
            type="text"
            className="form-control"
            id="inputDNI"
            {...register("dni", {
              required: "El DNI es requerido",
              pattern: {
                value: /^\d{8}$/,
                message: "El DNI debe tener exactamente 8 números",
              },
            })}
          />
          {errors.dni && (
            <p className={`text-danger ${styles.errorText}`}>
              {errors.dni.message}
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputGenero" className="form-label">
            Género
          </label>
          <select
            id="inputGenero"
            className="form-select"
            {...register("genero", { required: true })}
          >
            <option value="">Seleccione su género</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Prefiero no decirlo">Prefiero no decirlo</option>
          </select>
          {errors.genero && (
            <p className={`text-danger ${styles.errorText}`}>
              Por favor, selecciona un género
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputCorreo" className="form-label">
            Correo electrónico
          </label>
          <input
            type="email"
            className="form-control"
            id="inputCorreo"
            {...register("correo", { required: true })}
          />
          {errors.correo && (
            <p className={`text-danger ${styles.errorText}`}>
              Correo es requerido
            </p>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="inputPassword" className="form-label">
            Contraseña
          </label>
          <input
            type="password"
            className="form-control"
            id="inputPassword"
            {...register("contrasenia", { required: true })}
          />
          {errors.contrasenia && (
            <p className={`text-danger ${styles.errorText}`}>
              Contraseña es requerida
            </p>
          )}
        </div>

        <div className="col-12 d-grid mt-3">
          <BotonAccion nombre="Ingresar" />
        </div>

        <div className={`col-12 ${styles.authFooterLink} mt-2`}>
          ¿Ya tienes una cuenta?
          <Link to="/" className="ms-2">
            Inicia sesión
          </Link>
        </div>
      </form>
    </div>
  );
}

export function CrearCuenta() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();
  const { signup, error } = useAuth();

  const navigate = useNavigate();

  const onSubmit = handleSubmit((data) => {
    signup(data);
  });

  useEffect(() => {
    if (error === "Registro exitoso") {
      navigate("/");
    } else if (error === "El correo ingresado ya existe") {
      setValue("correo", "");
    } else if (error === "El DNI ingresado ya existe") {
      setValue("dni", "");
    }
  }, [error]);

  return (
    <div className={styles.containerFluid}>
      <div className={styles.authShell}>
        <div className={styles.brandPane}>
          <img src={logoMental} alt="Logo" className={styles.logo} />
          <h1 className={styles.title}>MentalSync</h1>
        </div>
        <div className={styles.formColumn}>
          <FormCrearCuenta
            error={error}
            onSubmit={onSubmit}
            register={register}
            errors={errors}
          />
        </div>
      </div>
    </div>
  );
}
