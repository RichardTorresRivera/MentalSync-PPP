import { Router } from "express";
import {
  createTurnoPsicologo,
  getTurnoPsicologo,
  getTurnos,
  getTurnosFaltantesPsicologo,
  updateTurnoPsicologo,
} from "../controllers/turnos.controller.js";
import { verifyToken, isAdmin, isPsicologo, hasRole } from "../libs/auth.middleware.js";

const router = Router();

router.get("/turnos/faltantes", verifyToken, isPsicologo, getTurnosFaltantesPsicologo);
router.post("/turnos/:id", verifyToken, isAdmin, createTurnoPsicologo);
router.get("/turnos", verifyToken, hasRole("Administrador", "Psicologo"), getTurnos);
router.get("/turnos/:id", verifyToken, isAdmin, getTurnoPsicologo);
router.put("/turnos", verifyToken, isPsicologo, updateTurnoPsicologo);

export default router;
