import express, { type Response } from "express";
import { createServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import "./db.js";
import { guardarAjustes, listarAjustes } from "./ajustes.js";
import { cambiarPin, exigirPin, ipDe, verificarPin } from "./auth.js";
import { iniciarAvisos } from "./avisos.js";
import { elegirEnviador } from "./enviadores.js";
import { ErrorValidacion } from "./errores.js";
import { estadoBackups, hacerBackup, iniciarBackups } from "./respaldos.js";
import { rutaFrases } from "./rutaFrases.js";
import { rutaReportes } from "./rutaReportes.js";
import { sembrarSiVacia } from "./seed.js";
import {
  agregarServicio,
  cambiarEstado,
  quitarServicio,
} from "./servicios.js";
import {
  crearVehiculo,
  editarVehiculo,
  listarTodos,
  listarVehiculosVisibles,
  retirarVehiculo,
} from "./vehiculos.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

sembrarSiVacia();

const app = express();
app.use(express.json());

const httpServer = createServer(app);
const io = new SocketServer(httpServer);

function emitirCambio(): void {
  io.emit("vehiculos:cambio");
}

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

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/login", (req, res) => {
  const rechazo = verificarPin(ipDe(req), req.body?.pin, { reiniciarFallos: true });
  if (rechazo) {
    res.status(rechazo.status).json(rechazo.cuerpo);
    return;
  }
  res.json({ ok: true });
});

// Pública sin `x-pin`, pero sin teléfonos (privacidad de /display). Si viene `x-pin`
// se valida con rate limit: si no, la presencia de teléfonos revelaría si el PIN es válido.
app.get("/api/vehiculos", (req, res) => {
  const pin = req.header("x-pin");
  if (pin) {
    const rechazo = verificarPin(ipDe(req), pin);
    if (rechazo) {
      res.status(rechazo.status).json(rechazo.cuerpo);
      return;
    }
  }
  manejar(res, "listar vehículos", () => {
    const opciones = { incluirTelefono: Boolean(pin) };
    const lista = req.query.todos
      ? listarTodos(opciones)
      : listarVehiculosVisibles(opciones);
    res.json(lista);
  });
});

app.post("/api/vehiculos", exigirPin, (req, res) => {
  manejar(res, "crear vehículo", () => {
    const { marca, modelo, color, matricula, telefono, acepta_whatsapp, servicios } =
      req.body ?? {};
    const id = crearVehiculo(
      { marca, modelo, color, matricula, telefono, acepta_whatsapp },
      servicios,
    );
    emitirCambio();
    res.status(201).json({ id });
  });
});

app.patch("/api/vehiculos/:id", exigirPin, (req, res) => {
  manejar(res, "editar vehículo", () => {
    const { marca, modelo, color, matricula, telefono, acepta_whatsapp } = req.body ?? {};
    const ok = editarVehiculo(Number(req.params.id), {
      marca,
      modelo,
      color,
      matricula,
      telefono,
      acepta_whatsapp,
    });
    if (!ok) {
      res.status(404).json({ error: "Auto no encontrado" });
      return;
    }
    emitirCambio();
    res.json({ ok: true });
  });
});

app.post("/api/vehiculos/:id/retirar", exigirPin, (req, res) => {
  manejar(res, "retirar vehículo", () => {
    const ok = retirarVehiculo(Number(req.params.id));
    if (!ok) {
      res.status(404).json({ error: "Auto no encontrado" });
      return;
    }
    emitirCambio();
    res.json({ ok: true });
  });
});

app.post("/api/vehiculos/:id/servicios", exigirPin, (req, res) => {
  manejar(res, "agregar servicio", () => {
    agregarServicio(Number(req.params.id), req.body?.tipo);
    emitirCambio();
    res.status(201).json({ ok: true });
  });
});

app.patch("/api/servicios/:id", exigirPin, (req, res) => {
  manejar(res, "cambiar estado", () => {
    const ok = cambiarEstado(Number(req.params.id), req.body?.estado);
    if (!ok) {
      res.status(404).json({ error: "Servicio no encontrado" });
      return;
    }
    emitirCambio();
    res.json({ ok: true });
  });
});

app.delete("/api/servicios/:id", exigirPin, (req, res) => {
  manejar(res, "quitar servicio", () => {
    const ok = quitarServicio(Number(req.params.id));
    if (!ok) {
      res.status(404).json({ error: "Servicio no encontrado" });
      return;
    }
    emitirCambio();
    res.json({ ok: true });
  });
});

app.use(rutaFrases);

function configuracion() {
  return { ajustes: listarAjustes(), backups: estadoBackups() };
}

app.get("/api/config", exigirPin, (_req, res) => {
  manejar(res, "leer configuración", () => {
    res.json(configuracion());
  });
});

app.patch("/api/config", exigirPin, (req, res) => {
  manejar(res, "guardar configuración", () => {
    guardarAjustes(req.body);
    emitirCambio();
    res.json(configuracion());
  });
});

app.post("/api/config/pin", exigirPin, (req, res) => {
  manejar(res, "cambiar PIN", () => {
    const rechazo = cambiarPin(ipDe(req), req.body?.actual, req.body?.nuevo);
    if (rechazo) {
      res.status(rechazo.status).json(rechazo.cuerpo);
      return;
    }
    res.json({ ok: true });
  });
});

app.post("/api/backups", exigirPin, async (_req, res) => {
  try {
    await hacerBackup("manual");
    res.json(estadoBackups());
  } catch (error) {
    const motivo = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: `No se pudo hacer el backup: ${motivo}` });
  }
});

app.use(rutaReportes);

const distFront = join(__dirname, "..", "..", "client", "dist");
app.use(express.static(distFront));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(join(distFront, "index.html"));
});

io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor del taller escuchando en http://localhost:${PORT}`);
  iniciarBackups();
  elegirEnviador()
    .then(iniciarAvisos)
    .catch((error) =>
      console.error("No se pudo iniciar el envío de avisos; quedan pendientes:", error),
    );
});
