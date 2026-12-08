import { Router, type Response } from "express";
import {
  cambiarPinReportes,
  crearPinReportes,
  exigirPin,
  exigirPinReportes,
  hayPinReportes,
  ipDe,
  verificarPinReportes,
} from "./auth.js";
import { ErrorValidacion } from "./errores.js";
import { diaLocal, generarReporte } from "./reportes.js";

export const rutaReportes = Router();

function manejar(res: Response, contexto: string, fn: () => unknown): void {
  try {
    fn();
  } catch (error) {
    if (error instanceof ErrorValidacion) {
      res.status(400).json({ error: error.message });
      return;
    }
    console.error(`Error en ${contexto}:`, error);
    res.status(500).json({ error: "Error del servidor" });
  }
}

// Pública a propósito: solo informa si el PIN existe para decidir la pantalla inicial.
rutaReportes.get("/api/reportes/pin", (_req, res) => {
  manejar(res, "consultar PIN de reportes", () => {
    res.json({ existe: hayPinReportes() });
  });
});

rutaReportes.post("/api/reportes/pin", exigirPin, (req, res) => {
  manejar(res, "crear PIN de reportes", () => {
    if (!crearPinReportes(req.body?.nuevo)) {
      res.status(409).json({ error: "El PIN de reportes ya existe." });
      return;
    }
    res.status(201).json({ ok: true });
  });
});

rutaReportes.post("/api/reportes/login", (req, res) => {
  const rechazo = verificarPinReportes(ipDe(req), req.body?.pin, { reiniciarFallos: true });
  if (rechazo) {
    res.status(rechazo.status).json(rechazo.cuerpo);
    return;
  }
  res.json({ ok: true });
});

rutaReportes.post("/api/reportes/pin/cambiar", exigirPinReportes, (req, res) => {
  manejar(res, "cambiar PIN de reportes", () => {
    const rechazo = cambiarPinReportes(ipDe(req), req.body?.actual, req.body?.nuevo);
    if (rechazo) {
      res.status(rechazo.status).json(rechazo.cuerpo);
      return;
    }
    res.json({ ok: true });
  });
});

rutaReportes.get("/api/reportes", exigirPinReportes, (req, res) => {
  manejar(res, "generar reporte", () => {
    const periodo = req.query.periodo ?? "semana";
    const fecha = req.query.fecha ?? diaLocal(new Date());
    res.json(generarReporte(periodo, fecha));
  });
});
