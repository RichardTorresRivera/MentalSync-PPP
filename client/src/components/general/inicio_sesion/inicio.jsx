import logoMental from "../../../assets/logo_mentalsync.png";
import { BotonAccion } from "../../principales";
import styles from "./inicio.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useForm } from "react-hook-form";
import { useEffect } from "react";

export function FormInicioSesion({ error, onSubmit, register, errors }) {
  return (
    <div className={styles.formCard}>
      <h2 className={`text-center ${styles.subtitle}`}>Iniciar sesión</h2>
      {error && <div className={styles.alertError}>{error}</div>}
      <form className="d-flex flex-column gap-3" onSubmit={onSubmit}>
        <div>
          <label htmlFor="inputEmail4" className="form-label">
            Correo electrónico
          </label>
          <input
            type="email"
            className="form-control"
            id="inputEmail4"
            {...register("correo", { required: true })}
          />
          {errors.correo && (
            <p className={`text-danger ${styles.errorText}`}>
              Correo es requerido
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inputPassword4" className="form-label">
            Contraseña
          </label>
          <input
            type="password"
            className="form-control"
            id="inputPassword4"
            {...register("contrasenia", { required: true })}
          />
          {errors.contrasenia && (
            <p className={`text-danger ${styles.errorText}`}>
              Contraseña es requerida
            </p>
          )}
        </div>

        <div className="d-grid mt-2">
          <BotonAccion nombre="Ingresar" />
        </div>

        <div className={styles.authFooterLink}>
          ¿No tiene una cuenta?
          <Link to="/crear-cuenta" className="ms-2">
            Cree una
          </Link>
        </div>
      </form>
    </div>
  );
}

export function Inicio() {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();
  const { user, signin, error, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  const onSubmit = handleSubmit((data) => {
    signin(data);
  });

  useEffect(() => {
    if (error === "Contraseña incorrecta") {
      setValue("contrasenia", "");
    } else if (error === "Usuario no encontrado") {
      reset();
    }
  }, [error]);

  useEffect(() => {
    if (isAuthenticated) {
      console.log(user.rol);
      switch (user.rol) {
        case "Paciente":
          navigate("/principal");
          break;
        case "Psicologo":
          navigate("/mis-pacientes");
          break;
        case "Administrador":
          navigate("/lista-psicologos");
          break;
        default:
          navigate("/404");
          break;
      }
    }
  }, [isAuthenticated]);

  return (
    <div className={styles.containerFluid}>
      <div className={styles.authShell}>
        <div className={styles.brandPane}>
          <img src={logoMental} alt="Logo" className={styles.logo} />
          <h1 className={styles.title}>MentalSync</h1>
        </div>
        <div className={styles.formColumn}>
          <FormInicioSesion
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
