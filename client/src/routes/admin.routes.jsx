import { lazy } from "react";
import { Route } from "react-router-dom";

const ListaPsicologos = lazy(() =>
  import("../components/administrador/lista_psicologos/lista_psicologos").then(
    (m) => ({ default: m.ListaPsicologos })
  )
);
const AgregarPsicologo = lazy(() =>
  import(
    "../components/administrador/agregar_psicologo/agregar_psicologo"
  ).then((m) => ({ default: m.AgregarPsicologo }))
);
const ModificarPsicoAdmin = lazy(() =>
  import("../components/administrador/modificar_psico/mofificar_psico").then(
    (m) => ({ default: m.ModificarPsicoAdmin })
  )
);

export default function RutasAdmin() {
  return (
    <>
      <Route path="/lista-psicologos" element={<ListaPsicologos />} />
      <Route path="/agregar-psicologo" element={<AgregarPsicologo />} />
      <Route
        path="/modificar-datos-psicologo/:idpsicologo"
        element={<ModificarPsicoAdmin />}
      />
    </>
  );
}
