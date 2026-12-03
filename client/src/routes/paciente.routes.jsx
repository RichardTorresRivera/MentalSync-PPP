import { lazy } from "react";
import { Route } from "react-router-dom";

const BuscarPsico = lazy(() =>
  import("../components/paciente/pantalla_principal_paciente/buscar_psico").then(
    (m) => ({ default: m.BuscarPsico })
  )
);
const ReservaCita = lazy(() =>
  import("../components/paciente/reservar_cita/reservar_cita").then((m) => ({
    default: m.ReservaCita,
  }))
);
const CalificarPsico = lazy(() =>
  import("../components/paciente/calificar_psico/calificar_psico").then(
    (m) => ({ default: m.CalificarPsico })
  )
);
const MisCitas = lazy(() =>
  import("../components/paciente/mis_citas/mis_citas").then((m) => ({
    default: m.MisCitas,
  }))
);
const ModificarDatosPaciente = lazy(() =>
  import(
    "../components/paciente/modificar_datos_paciente/modificar_datos_paciente"
  ).then((m) => ({ default: m.ModificarDatosPaciente }))
);
const FuncionChat = lazy(() =>
  import("../components/general/crear_chat/FuncionChat").then((m) => ({
    default: m.FuncionChat,
  }))
);

export default function RutasPaciente() {
  return (
    <>
      <Route path="/principal" element={<BuscarPsico />} />
      <Route path="/reserva-cita/:idpsicologo" element={<ReservaCita />} />
      <Route path="/calificar-psicologo/:idcita" element={<CalificarPsico />} />
      <Route path="/mis-citas" element={<MisCitas />} />
      <Route
        path="/modificar-datos-paciente"
        element={<ModificarDatosPaciente />}
      />
      <Route path="/chat" element={<FuncionChat />} />
    </>
  );
}
