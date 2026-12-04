import { useEffect, useRef, useState } from "react";
import styles from "./principales.module.css";
import logoMental from "../assets/logo_mentalsync.png";
import logoCampana from "../assets/bell.png";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  notificacionesPacienteRequest,
  notificacionesPsicologoRequest,
} from "../api/auth";
import Cookies from "js-cookie";

export function NavBarMental() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const [hasUnread, setHasUnread] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notificaciones, setNotificaciones] = useState([]);
  const [loadingNotif, setLoadingNotif] = useState(false);
  const notifRef = useRef(null);

  let ruta = "";
  let links = [];

  switch (user?.rol) {
    case "Paciente":
      ruta = "/principal";
      links = [
        { to: "/principal", label: "Psicólogos" },
        { to: "/mis-citas", label: "Mis citas" },
        { to: "/modificar-datos-paciente", label: "Mi perfil" },
      ];
      break;
    case "Psicologo":
      ruta = "/mis-pacientes";
      links = [
        { to: "/mis-pacientes", label: "Mis pacientes" },
        { to: "/modificar-datos-psicologo", label: "Mi perfil" },
      ];
      break;
    case "Administrador":
      ruta = "/lista-psicologos";
      links = [
        { to: "/lista-psicologos", label: "Psicólogos" },
        { to: "/agregar-psicologo", label: "Agregar" },
      ];
      break;
    default:
      ruta = "/404";
      break;
  }

  // Conexión WebSocket en tiempo real con reconexión automática (compatible con Nginx / Blue-Green)
  useEffect(() => {
    if (user?.rol !== "Psicologo") return;
    const token = Cookies.get("token");
    if (!token) return;

    const apiBase =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:4000/api";
    const resolvedBase = apiBase.startsWith("/")
      ? `${window.location.origin}${apiBase}`
      : apiBase;
    const wsUrl = resolvedBase
      .replace(/^http/, "ws")
      .replace(/\/api\/?$/, "");

    let ws;
    let reconnectTimer;
    let isUnmounted = false;

    const connect = () => {
      if (isUnmounted) return;
      try {
        ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(token)}`);
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === "new_cita_notification" && data.payload) {
              setHasUnread(true);
              showToast(
                `Nueva cita: ${data.payload.pacienteNombre} (${data.payload.fecha} ${data.payload.hora})`,
                "info",
                5500
              );
            }
          } catch {
            // Ignorar mensajes no JSON
          }
        };
        ws.onclose = () => {
          if (!isUnmounted) {
            reconnectTimer = setTimeout(connect, 3000);
          }
        };
      } catch {
        // Silenciar si WS no está disponible
      }
    };

    connect();

    return () => {
      isUnmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws && ws.readyState <= 1) {
        ws.close();
      }
    };
  }, [user?.rol, showToast]);

  // Cerrar dropdown al hacer clic fuera o presionar Escape
  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifOpen]);

  const toggleNotificaciones = async () => {
    const nextOpen = !notifOpen;
    setNotifOpen(nextOpen);
    if (!nextOpen) return;

    setHasUnread(false);
    const request =
      user?.rol === "Psicologo"
        ? notificacionesPsicologoRequest
        : notificacionesPacienteRequest;

    try {
      setLoadingNotif(true);
      const res = await request();
      setNotificaciones(res.data || []);
    } catch {
      setNotificaciones([]);
    } finally {
      setLoadingNotif(false);
    }
  };

  return (
    <nav className={styles.navbarModern}>
      <div className={styles.navInner}>
        <div className="d-flex align-items-center gap-4">
          <Link className={styles.brandLink} to={ruta}>
            <img src={logoMental} alt="Logo" className={styles.logoNav} />
            <span>MentalSync</span>
          </Link>

          <div className={`${styles.navLinks} d-none d-md-flex`}>
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`${styles.navLink} ${
                  location.pathname === item.to ? styles.navLinkActive : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className={styles.navActions}>
          <div className={styles.notifWrapper} ref={notifRef}>
            <button
              type="button"
              className={styles.iconBtn}
              title="Notificaciones"
              onClick={toggleNotificaciones}
              aria-expanded={notifOpen}
            >
              <img src={logoCampana} alt="Campana" className={styles.iconImg} />
              {hasUnread && <span className={styles.unreadDot} />}
            </button>

            {notifOpen && (
              <div className={styles.notifDropdown}>
                <div className={styles.notifHeader}>
                  <span className="fw-bold" style={{ fontSize: "0.92rem" }}>
                    Notificaciones
                  </span>
                </div>

                <div className={styles.notifList}>
                  {loadingNotif ? (
                    <div className="p-3 text-center small text-muted">
                      Cargando...
                    </div>
                  ) : notificaciones.length === 0 ? (
                    <div className="p-4 text-center small text-muted">
                      No hay notificaciones
                    </div>
                  ) : (
                    notificaciones.slice(0, 5).map((n) => {
                      const emisor =
                        user?.rol === "Psicologo"
                          ? `${n.paciente_nombre || ""} ${
                              n.paciente_apellidop || ""
                            }`.trim()
                          : `${n.psicologo_nombre || ""} ${
                              n.psicologo_apellidop || ""
                            }`.trim();

                      return (
                        <div
                          key={n.idnotificaciones || n.idnotificacion}
                          className={styles.notifItem}
                        >
                          <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                            <span className="fw-semibold small">
                              {emisor || "Notificación"}
                            </span>
                            <span
                              className="text-muted"
                              style={{ fontSize: "0.75rem" }}
                            >
                              {n.fecha_creacion}
                            </span>
                          </div>
                          <p
                            className="mb-0 small"
                            style={{ color: "var(--ms-text-muted)" }}
                          >
                            {n.mensaje}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className={styles.notifFooter}>
                  <Link
                    to="/notificaciones"
                    onClick={() => setNotifOpen(false)}
                  >
                    Ver todo
                  </Link>
                </div>
              </div>
            )}
          </div>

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
  const location = useLocation();
  const ruta = "/lista-psicologos";

  return (
    <nav className={styles.navbarModern}>
      <div className={styles.navInner}>
        <div className="d-flex align-items-center gap-4">
          <Link className={styles.brandLink} to={ruta}>
            <img src={logoMental} alt="Logo" className={styles.logoNav} />
            <span>MentalSync</span>
          </Link>

          <div className={`${styles.navLinks} d-none d-md-flex`}>
            <Link
              to="/lista-psicologos"
              className={`${styles.navLink} ${
                location.pathname === "/lista-psicologos"
                  ? styles.navLinkActive
                  : ""
              }`}
            >
              Psicólogos
            </Link>
            <Link
              to="/agregar-psicologo"
              className={`${styles.navLink} ${
                location.pathname === "/agregar-psicologo"
                  ? styles.navLinkActive
                  : ""
              }`}
            >
              Agregar
            </Link>
          </div>
        </div>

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
    <div className={`card ms-card-surface ms-card-hover h-100`}>
      <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <img
            src={props.foto}
            alt="Psicólogo"
            loading="lazy"
            decoding="async"
            className={styles.logoPsico}
            style={{ width: "76px", height: "76px", flexShrink: 0 }}
          />
          <div className="flex-grow-1 min-w-0">
            <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
              <h5 className={`${styles.profileName} mb-0`}>{props.nombre}</h5>
              {props.promedio_calificacion > 0 && (
                <span className="ms-rating-pill">
                  <span style={{ color: "#f59e0b" }}>★</span>
                  {Number(props.promedio_calificacion).toFixed(1)}
                </span>
              )}
            </div>
            <h6 className={`${styles.profileSub} mb-0`}>DNI: {props.dni}</h6>
          </div>
        </div>

        <p className="mb-0" style={{ lineHeight: 1.5, fontSize: "0.92rem" }}>
          {props.descripcion}
        </p>

        <div className={styles.psicoMetaRow}>
          {props.especialidades.length > 0 ? (
            props.especialidades.map((especialidad, idx) => (
              <span key={idx} className="ms-badge-pill">
                {especialidad.nombre}
              </span>
            ))
          ) : (
            <span className="ms-badge-pill">Sin especialidad</span>
          )}

          <span className="ms-badge-pill">
            <strong className="me-1">Online:</strong>
            {props.consulta_online ? "Sí" : "No"}
          </span>
        </div>

        <div className="d-flex justify-content-end pt-1">
          <Link to={`/reserva-cita/${props.idpsicologo}`}>
            <BotonAccion nombre="Reservar cita" />
          </Link>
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
    <button
      type={props.type || "submit"}
      className={props.className || "btn btn-primary"}
      onClick={props.onClick}
      disabled={props.disabled}
    >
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

export function StatusBadge({ estado }) {
  const key = (estado || "").toLowerCase();
  const variant =
    key === "realizado"
      ? "ms-status-realizado"
      : key === "ausente"
      ? "ms-status-ausente"
      : key === "cancelado"
      ? "ms-status-cancelado"
      : "ms-status-pendiente";

  return <span className={`ms-status ${variant}`}>{estado}</span>;
}
