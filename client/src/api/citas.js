import axios from "./axios";

export const pacientesPsicologoRequest = async () => await axios.get("/citas/pacientes");
export const pacientePsicologoRequest = async (idpaciente) => await axios.get(`/last-cita/${idpaciente}`);
export const citasPacientePsicologoRequest = async (idpaciente) => await axios.get(`/citas/pacientes/${idpaciente}`);
export const citaRequest = async (idcita) => await axios.get(`/cita/${idcita}`);
export const createCitaRequest = async (data) => await axios.post("/cita", data);
export const putCitaRequest = async (idcita, data) => await axios.put(`/cita/${idcita}`, data);
export const cancelarCitaRequest = async (idcita) => await axios.patch(`/cita/${idcita}/cancelar`);
export const calificarCitaRequest = async (idcita, data) => await axios.post(`/cita/${idcita}/calificar`, data);
export const getCitasPacienteRequest = async () => await axios.get("/citas_paciente");
export const getCitasPsicologoRequest = async () => await axios.get("/citas_psicologo");
