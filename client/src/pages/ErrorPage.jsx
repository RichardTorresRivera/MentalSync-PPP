import { Link } from "react-router-dom";

function ErrorPage({ code, message }) {
  return (
    <div
      className="d-flex align-items-center justify-content-center p-4"
      style={{ minHeight: "100vh", backgroundColor: "var(--ms-bg)" }}
    >
      <div
        className="card ms-card-surface p-5 text-center"
        style={{ maxWidth: "440px", width: "100%" }}
      >
        <h1 className="fw-bold mb-2">Error {code}</h1>
        <p className="mb-4" style={{ color: "var(--ms-text-muted)" }}>
          {message}
        </p>
        <div>
          <Link to="/" className="btn btn-primary">
            Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ErrorPage;
