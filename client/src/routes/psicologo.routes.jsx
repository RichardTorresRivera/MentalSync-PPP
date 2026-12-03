import { lazy } from "react";
import { Route } from "react-router-dom";

const GenerarDiagnostico = lazy(() =>
  import(
    "../components/psicologo/generar_diagnostico/generar_diagnostico"
  ).then((m) => ({ default: m.GenerarDiagnostico }))
);
const ModificarDatosPsicologo = lazy(() =>
  import(
    "../components/psicologo/modificar_datos_psicologo/modificar_datos_psicologo"
  ).then((m) => ({ default: m.ModificarDatosPsicologo }))
);
const MisPacientes = lazy(() =>
  import("../components/psicologo/mis_pacientes/mis_pacientes").then((m) => ({
    default: m.MisPacientes,
  }))
);
const HistoriaClinica = lazy(() =>
  import("../components/psicologo/historia_clinica/historia_clinica").then(
    (m) => ({ default: m.HistoriaClinica })
  )
);
const CitaVirtual = lazy(() =>
  import("../components/paciente/cita_virtual/cita_virtual").then((m) => ({
    default: m.CitaVirtual,
  }))
);

export default function RutasPsicologo() {
  return (
    <>
      <Route
        path="/generar-diagnostico/:idcita"
        element={<GenerarDiagnostico />}
      />
      <Route
        path="/modificar-datos-psicologo"
        element={<ModificarDatosPsicologo />}
      />
      <Route path="/mis-pacientes" element={<MisPacientes />} />
      <Route
        path="/historia-clinica/:idpaciente"
        element={<HistoriaClinica />}
      />
      <Route path="/cita-virtual/:idcita" element={<CitaVirtual />} />
    </>
  );
}
