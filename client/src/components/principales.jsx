import styles from "./principales.module.css";
import logoMental from "../assets/logo_mentalsync.png";
import logoUsuario from "../assets/user.png";
import logoCampana from "../assets/bell.png";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function NavBarMental() {
  const { user, logout } = useAuth();
  let ruta = "";
  let ruta2 = "";
  switch (user.rol) {
    case "Paciente":
      ruta = "/principal";
      ruta2 = "/modificar-datos-paciente";
      break;
    case "Psicologo":
      ruta = "/mis-pacientes";
      ruta2 = "/modificar-datos-psicologo";
      break;
    case "Administrador":
      ruta = "/lista-psicologos";
      ruta2 = "/";
      break;
    default:
      ruta = "/404";
      ruta2 = "/403";
      break;
  }

  return (
    <nav className={styles.navbarModern}>
      <div className={styles.navInner}>
        <Link className={styles.brandLink} to={ruta}>
          <img src={logoMental} alt="Logo" className={styles.logoNav} />
          <span>MentalSync</span>
        </Link>

        <div className={styles.navActions}>
          <Link
            to="/notificaciones"
            className={styles.iconBtn}
            title="Notificaciones"
          >
            <img src={logoCampana} alt="Campana" className={styles.iconImg} />
          </Link>

          <Link to={ruta2} className={styles.iconBtn} title="Perfil">
            <img src={logoUsuario} alt="Usuario" className={styles.iconImg} />
          </Link>

          <button
            className="btn btn-primary ms-1"
            onClick={() => {
              logout();
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  );
}

export function NavBarAdmin() {
  const { logout } = useAuth();
  let ruta = "/lista-psicologos";

  return (
    <nav className={styles.navbarModern}>
      <div className={styles.navInner}>
        <Link className={styles.brandLink} to={ruta}>
          <img src={logoMental} alt="Logo" className={styles.logoNav} />
          <span>MentalSync</span>
        </Link>

        <div className={styles.navActions}>
          <Link className="btn btn-primary" to="/" onClick={() => logout()}>
            Cerrar sesión
          </Link>
        </div>
      </div>
    </nav>
  );
}

export function InfoPsicologo(props) {
  return (
    <div className={`card ${styles.myCardInfoPsico}`}>
      <div className="card-body p-4">
        <div className={styles.psicoCardLayout}>
          <div className={styles.psicoProfileCol}>
            <img
              src={props.foto}
              alt="Psicólogo"
              loading="lazy"
              decoding="async"
              className={`mb-3 ${styles.logoPsico}`}
            />
            <h5 className={styles.profileName}>{props.nombre}</h5>
            <h6 className={styles.profileSub}>DNI: {props.dni}</h6>
          </div>

          <div className={styles.psicoDetailsCol}>
            <div>
              <p className="mb-3" style={{ lineHeight: 1.55 }}>
                {props.descripcion}
              </p>

              <div className={styles.psicoMetaRow}>
                <span className="ms-badge-pill">
                  <strong className="me-1">Especialidades:</strong>
                  {props.especialidades.length > 0
                    ? props.especialidades
                        .map((especialidad) => especialidad.nombre)
                        .join(", ")
                    : "No especificadas"}
                </span>

                <span className="ms-badge-pill">
                  <strong className="me-1">Consulta Online:</strong>
                  {props.consulta_online ? "Sí" : "No"}
                </span>
              </div>
            </div>

            <div className="d-flex justify-content-end pt-2">
              <Link to={`/reserva-cita/${props.idpsicologo}`}>
                <BotonAccion nombre="Reservar cita" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InputInfoSinLabel(props) {
  return (
    <input
      type="text"
      className="form-control"
      value={props.value}
      placeholder={props.placeholder}
      onChange={props.onChange}
    />
  );
}

export function InputInfoConLabel(props) {
  return (
    <div className="col-md-6">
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

export function InputInfoConLabelDoce(props) {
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

export function SelectInfoConLabel(props) {
  return (
    <div className="col-md-6">
      <label className="form-label">{props.propiedad}</label>
      <select className="form-select">
        <option value="1">{props.valor1}</option>
        <option value="2">{props.valor2}</option>
        <option value="3">{props.valor3}</option>
        <option value="4">{props.valor4}</option>
        <option value="5">{props.valor5}</option>
      </select>
    </div>
  );
}

export function SelectInfoConLabelDoce(props) {
  return (
    <div className="mb-3">
      <label className="form-label">{props.propiedad}</label>
      <select className="form-select">
        <option value="1">{props.valor1}</option>
        <option value="2">{props.valor2}</option>
        <option value="3">{props.valor3}</option>
        <option value="4">{props.valor4}</option>
        <option value="5">{props.valor5}</option>
      </select>
    </div>
  );
}

export function SelectInfo({
  descripcion,
  options,
  filtro,
  handleFiltroChange,
}) {
  return (
    <select
      className="form-select"
      value={filtro}
      onChange={handleFiltroChange}
    >
      <option value="">{descripcion}</option>
      {options.map((option, index) => (
        <option key={index} value={option.nombre}>
          {option.nombre}
        </option>
      ))}
    </select>
  );
}

export function BotonAccion(props) {
  return (
    <button type="submit" className="btn btn-primary">
      {props.nombre}
    </button>
  );
}

export function NombrePantalla(props) {
  return <h2 className={styles.pageTitle}>{props.nombre}</h2>;
}

export function EnlaceLabel(props) {
  return (
    <div className="mb-3">
      <label className="form-label">Enlace</label>
      <a
        href={props.enlace}
        target="_blank"
        rel="noreferrer"
        className="form-control text-truncate d-block"
      >
        {props.enlace}
      </a>
    </div>
  );
}

export function PacienteConFoto(props) {
  return (
    <div className="d-flex flex-column align-items-center text-center">
      <img
        src={props.foto}
        alt="Paciente"
        loading="lazy"
        decoding="async"
        className={`mb-3 ${styles.logoPsico}`}
      />
      <h5 className={styles.profileName}>{props.nombre}</h5>
      <h6 className={styles.profileSub}>DNI: {props.dni}</h6>
      {props.labelFecha && props.fecha && (
        <span className={styles.profileDate}>
          <b>{props.labelFecha + ": "}</b>
          {props.fecha}
        </span>
      )}
    </div>
  );
}

export function PsicologoConFoto(props) {
  return (
    <div className="d-flex flex-column align-items-center text-center">
      <img
        src={props.foto}
        alt="Psicólogo"
        loading="lazy"
        decoding="async"
        className={`mb-3 ${styles.logoPsico}`}
      />
      <h5 className={styles.profileName}>{props.nombre}</h5>
      <h6 className={styles.profileSub}>DNI: {props.identificador}</h6>
    </div>
  );
}
