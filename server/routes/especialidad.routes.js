import { Router } from "express";
import {
  createEspPsicologo,
  getEspecialidades,
  getEspsPsicologo,
  getEspFaltantesPsicologo,
  updateEspPsicologo,
} from "../controllers/especialidad.controller.js";
import { verifyToken, isAdmin, hasRole, isPsicologo } from "../libs/auth.middleware.js";

const router = Router();

router.get("/especialidades/faltantes", verifyToken, isPsicologo, getEspFaltantesPsicologo);
router.post("/especialidades/:id", verifyToken, isAdmin, createEspPsicologo);
router.get("/especialidades", verifyToken, hasRole("Administrador", "Paciente", "Psicologo"), getEspecialidades);
router.get("/especialidades/:id", verifyToken, hasRole("Administrador", "Paciente"), getEspsPsicologo);
router.put("/especialidades", verifyToken, isPsicologo, updateEspPsicologo);

export default router;
