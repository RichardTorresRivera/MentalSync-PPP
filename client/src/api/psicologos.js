import axios from "./axios";

export const psicologosRequest = async () => await axios.get("/psicologos");
export const psicologosRequestAdmin = async () => await axios.get("/psicologos/admin");
export const perfilPsicologoRequest = async () => await axios.get("/psicologo/perfil");
export const psicologoRequest = async (idpsicologo) => await axios.get(`/psicologos/${idpsicologo}`);
export const createPsicologoRequest = async (data) => await axios.post("/psicologos", data);
export const deletePsicologoRequest = async (idpsicologo) => await axios.delete(`/psicologos/${idpsicologo}`);
export const updatePsicologoRequest = async (data) => await axios.put("/psicologos", data);
export const getTurnosRequest = async () => await axios.get("/turnos");
export const updateTurnosPsicologoRequest = async (horarios) => await axios.put("/turnos", { horarios });
export const getEspFaltantesRequest = async () => await axios.get("/especialidades/faltantes");
export const updateEspPsicologoRequest = async (idespecialidades) => await axios.put("/especialidades", { idespecialidades });
export const assignEspPsicologoRequest = async (idpsicologo, idespecialidad) =>
  await axios.post(`/especialidades/${idpsicologo}`, { idespecialidad });
export const assignTurnoPsicologoRequest = async (idpsicologo, idturno, dia) =>
  await axios.post(`/turnos/${idpsicologo}`, { idturno, dia });
