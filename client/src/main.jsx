import React from "react";
import ReactDOM from "react-dom/client";
import * as Sentry from "@sentry/react";
import App from "./App.jsx";
import "./index.css";

const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: import.meta.env.MODE,
    tracesSampleRate: 0.2,
  });
}

function ErrorFallback({ resetError }) {
  return (
    <div
      className="d-flex align-items-center justify-content-center p-4"
      style={{ minHeight: "100vh", backgroundColor: "#e4e4e3" }}
    >
      <div
        className="card ms-card-surface p-5 text-center"
        style={{ maxWidth: "460px", width: "100%" }}
      >
        <h4 className="fw-bold mb-2">Ocurrió un error inesperado</h4>
        <p className="mb-4" style={{ color: "#5a6270" }}>
          El incidente fue registrado automáticamente para el equipo técnico.
        </p>
        <div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              resetError();
              window.location.reload();
            }}
          >
            Recargar aplicación
          </button>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <Sentry.ErrorBoundary fallback={ErrorFallback}>
    <App />
  </Sentry.ErrorBoundary>
);
