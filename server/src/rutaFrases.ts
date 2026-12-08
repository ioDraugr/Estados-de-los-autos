// Ruta pública (sin PIN): /display la consulta sin autenticación.
import { Router } from "express";
import { frasesBienvenida } from "./ajustes.js";

export const rutaFrases = Router();

rutaFrases.get("/api/frases", (_req, res) => {
  try {
    res.json(frasesBienvenida());
  } catch (error) {
    console.error("Error en leer frases:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
});
