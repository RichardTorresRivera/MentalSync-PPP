function Loading() {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center gap-3"
      style={{ minHeight: "100vh", backgroundColor: "var(--ms-bg)" }}
    >
      <div className="spinner-border text-primary" role="status" />
      <h5 className="mb-0 fw-semibold" style={{ color: "var(--ms-text-muted)" }}>
        Cargando ...
      </h5>
    </div>
  );
}

export default Loading;
