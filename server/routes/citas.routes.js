import { Router } from "express";
import {
  createCita,
  getCitasPaciente,
  getCitasPsicologo,
  getCita,
  getDiagnostico,
  getPacientesPsicologo,
  getCitasPacientePsicologo,
  updateCita,
  getPacientePsicologo,
  cancelarCita,
  calificarCita,
  iniciarSesionOnline,
  finalizarSesionOnline,
  reportarPagoCita,
  confirmarPagoCita,
} from "../controllers/citas.controller.js";
import {
  verifyToken,
  isPaciente,
  isPsicologo,
  hasRole,
} from "../libs/auth.middleware.js";

const router = Router();

router.post("/cita", verifyToken, isPaciente, createCita);
router.get("/citas_paciente", verifyToken, isPaciente, getCitasPaciente);
router.get("/citas_psicologo", verifyToken, isPsicologo, getCitasPsicologo);
router.get("/citas/pacientes", verifyToken, isPsicologo, getPacientesPsicologo);
router.get("/last-cita/:idpaciente", verifyToken, isPsicologo, getPacientePsicologo);
router.get("/citas/pacientes/:idpaciente", verifyToken, isPsicologo, getCitasPacientePsicologo);
router.get("/cita/:id", verifyToken, hasRole("Administrador", "Paciente", "Psicologo"), getCita);
router.get("/diagnostico", verifyToken, hasRole("Administrador", "Psicologo"), getDiagnostico);
router.put("/cita/:idcita", verifyToken, hasRole("Administrador", "Paciente", "Psicologo"), updateCita);
router.patch("/cita/:idcita/cancelar", verifyToken, isPaciente, cancelarCita);
router.post("/cita/:idcita/calificar", verifyToken, isPaciente, calificarCita);
router.patch("/cita/:idcita/iniciar-sesion", verifyToken, isPsicologo, iniciarSesionOnline);
router.patch("/cita/:idcita/finalizar-sesion", verifyToken, isPsicologo, finalizarSesionOnline);
router.patch("/cita/:idcita/reportar-pago", verifyToken, isPaciente, reportarPagoCita);
router.patch("/cita/:idcita/confirmar-pago", verifyToken, isPsicologo, confirmarPagoCita);

export default router;
