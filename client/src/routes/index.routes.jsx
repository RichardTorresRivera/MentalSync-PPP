import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Inicio } from "../components/general/inicio_sesion/inicio";
import { PrivateRoute } from "./private.routes";
import RutasPaciente from "./paciente.routes";
import RutasPsicologo from "./psicologo.routes";
import RutasAdmin from "./admin.routes";
import Loading from "../pages/Loading";

const CrearCuenta = lazy(() =>
  import("../components/general/inicio_sesion/crear_cuenta").then((m) => ({
    default: m.CrearCuenta,
  }))
);
const Notificaciones = lazy(() =>
  import("../components/general/notificaciones/notificaciones").then((m) => ({
    default: m.Notificaciones,
  }))
);
const ErrorPage = lazy(() => import("../pages/ErrorPage"));

export default function Rutas() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          {/* Ruta pública */}
          <Route path="/" element={<Inicio />} />
          <Route path="/crear-cuenta" element={<CrearCuenta />} />
          <Route path="/notificaciones" element={<Notificaciones />} />

          {/* Rutas protegidas por rol */}
          <Route element={<PrivateRoute requiredRole="Paciente" />}>
            {RutasPaciente()}
          </Route>
          <Route element={<PrivateRoute requiredRole="Psicologo" />}>
            {RutasPsicologo()}
          </Route>
          <Route element={<PrivateRoute requiredRole="Administrador" />}>
            {RutasAdmin()}
          </Route>

          {/* Manejo de errores */}
          <Route
            path="/403"
            element={<ErrorPage code={403} message={"No autorizado"} />}
          />
          <Route
            path="*"
            element={<ErrorPage code={404} message={"No encontrado"} />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
