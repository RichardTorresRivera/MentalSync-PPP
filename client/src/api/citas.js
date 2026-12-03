import axios from "./axios";

export const pacientesPsicologoRequest = async () => await axios.get("/citas/pacientes");
export const pacientePsicologoRequest = async (idpaciente) => await axios.get(`/last-cita/${idpaciente}`);
export const citasPacientePsicologoRequest = async (idpaciente) => await axios.get(`/citas/pacientes/${idpaciente}`);
export const citaRequest = async (idcita) => await axios.get(`/cita/${idcita}`);
export const createCitaRequest = async (data) => await axios.post("/cita", data);
export const putCitaRequest = async (idcita, data) => await axios.put(`/cita/${idcita}`, data);
export const cancelarCitaRequest = async (idcita) => await axios.patch(`/cita/${idcita}/cancelar`);
export const calificarCitaRequest = async (idcita, data) => await axios.post(`/cita/${idcita}/calificar`, data);
export const iniciarSesionOnlineRequest = async (idcita, enlace_reunion) =>
  await axios.patch(`/cita/${idcita}/iniciar-sesion`, { enlace_reunion });
export const finalizarSesionOnlineRequest = async (idcita) =>
  await axios.patch(`/cita/${idcita}/finalizar-sesion`);
export const reportarPagoCitaRequest = async (idcita, data) =>
  await axios.patch(`/cita/${idcita}/reportar-pago`, data);
export const confirmarPagoCitaRequest = async (idcita) =>
  await axios.patch(`/cita/${idcita}/confirmar-pago`);
export const getCitasPacienteRequest = async () => await axios.get("/citas_paciente");
export const getCitasPsicologoRequest = async () => await axios.get("/citas_psicologo");
