import type { NextFunction, Request, Response } from "express";
import { db } from "./db.js";
import { ErrorValidacion } from "./errores.js";
import { crearLimitador, type LimitadorPin } from "./intentosPin.js";

export const limitePin = crearLimitador();

// Separado de limitePin para que fallos en /admin no bloqueen /reportes al dueño en la misma IP (y viceversa).
export const limitePinReportes = crearLimitador();

export interface RechazoPin {
  status: 401 | 429;
  // "pin_actual": el 401 es por el PIN actual del cambio (no por el header), así el front no desloguea.
  cuerpo: {
    error: string;
    minutosRestantes?: number;
    motivo?: "pin_actual" | "sin_pin_reportes";
  };
}

const CLAVE_PIN = "pin";
const CLAVE_PIN_REPORTES = "pin_reportes";

function leerPin(clave: string): string {
  const fila = db
    .prepare("SELECT valor FROM config WHERE clave = ?")
    .get(clave) as { valor: string } | undefined;
  return fila?.valor ?? "";
}

export function obtenerPin(): string {
  return leerPin(CLAVE_PIN);
}

export function obtenerPinReportes(): string {
  return leerPin(CLAVE_PIN_REPORTES);
}

export function hayPinReportes(): boolean {
  return obtenerPinReportes() !== "";
}

export function pinEsValido(pin: unknown): boolean {
  return typeof pin === "string" && pin.length > 0 && pin === obtenerPin();
}

function formatoDePin(nuevo: unknown): nuevo is string {
  return typeof nuevo === "string" && /^\d{4,8}$/.test(nuevo);
}

export function ipDe(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? "desconocida";
}

// Solo el login (`reiniciarFallos: true`) reinicia los fallos: si lo hiciera
// cualquier request autenticado, en el cambio de PIN el header borraría los
// fallos del PIN actual y se podría adivinar sin límite.
export function verificarPin(
  ip: string,
  pin: unknown,
  opciones: OpcionesVerificar = {},
): RechazoPin | null {
  return verificarContra(limitePin, obtenerPin(), ip, pin, opciones);
}

export function verificarPinReportes(
  ip: string,
  pin: unknown,
  opciones: OpcionesVerificar = {},
): RechazoPin | null {
  const guardado = obtenerPinReportes();
  if (!guardado) {
    return {
      status: 401,
      cuerpo: { error: "Todavía no hay PIN de reportes.", motivo: "sin_pin_reportes" },
    };
  }
  return verificarContra(limitePinReportes, guardado, ip, pin, opciones);
}

interface OpcionesVerificar {
  mensaje?: string;
  reiniciarFallos?: boolean;
}

function verificarContra(
  limite: LimitadorPin,
  guardado: string,
  ip: string,
  pin: unknown,
  { mensaje = "PIN inválido", reiniciarFallos = false }: OpcionesVerificar,
): RechazoPin | null {
  const estado = limite.consultar(ip);
  if (estado.bloqueado) return bloqueado(estado.minutosRestantes);

  if (typeof pin === "string" && pin.length > 0 && pin === guardado) {
    if (reiniciarFallos) limite.registrarExito(ip);
    return null;
  }
  if (typeof pin === "string" && pin.length > 0) {
    const despues = limite.registrarFallo(ip);
    if (despues.bloqueado) return bloqueado(despues.minutosRestantes);
  }
  return { status: 401, cuerpo: { error: mensaje } };
}

export function exigirPin(req: Request, res: Response, next: NextFunction): void {
  const rechazo = verificarPin(ipDe(req), req.header("x-pin"));
  if (rechazo) {
    res.status(rechazo.status).json(rechazo.cuerpo);
    return;
  }
  next();
}

export function exigirPinReportes(req: Request, res: Response, next: NextFunction): void {
  const rechazo = verificarPinReportes(ipDe(req), req.header("x-pin-reportes"));
  if (rechazo) {
    res.status(rechazo.status).json(rechazo.cuerpo);
    return;
  }
  next();
}

export function cambiarPin(
  ip: string,
  actual: unknown,
  nuevo: unknown,
): RechazoPin | null {
  const rechazo = verificarPin(ip, actual, { mensaje: "El PIN actual no es correcto" });
  if (rechazo?.status === 401) rechazo.cuerpo.motivo = "pin_actual";
  if (rechazo) return rechazo;

  if (!formatoDePin(nuevo)) {
    throw new ErrorValidacion("El PIN nuevo tiene que tener de 4 a 8 números.");
  }
  if (nuevo === obtenerPin()) {
    throw new ErrorValidacion("El PIN nuevo es igual al actual.");
  }
  // No rechazar si coincide con el PIN de reportes: revelaría ese PIN como oráculo.
  db.prepare("UPDATE config SET valor = ? WHERE clave = ?").run(nuevo, CLAVE_PIN);
  return null;
}

export function crearPinReportes(nuevo: unknown): boolean {
  if (!formatoDePin(nuevo)) {
    throw new ErrorValidacion("El PIN tiene que tener de 4 a 8 números.");
  }
  if (nuevo === obtenerPin()) {
    throw new ErrorValidacion("El PIN de reportes no puede ser igual al de /admin.");
  }
  const { changes } = db
    .prepare("INSERT OR IGNORE INTO config (clave, valor) VALUES (?, ?)")
    .run(CLAVE_PIN_REPORTES, nuevo);
  return changes > 0;
}

export function cambiarPinReportes(
  ip: string,
  actual: unknown,
  nuevo: unknown,
): RechazoPin | null {
  const rechazo = verificarPinReportes(ip, actual, {
    mensaje: "El PIN actual no es correcto",
  });
  if (rechazo?.status === 401 && !rechazo.cuerpo.motivo) rechazo.cuerpo.motivo = "pin_actual";
  if (rechazo) return rechazo;

  if (!formatoDePin(nuevo)) {
    throw new ErrorValidacion("El PIN nuevo tiene que tener de 4 a 8 números.");
  }
  if (nuevo === obtenerPinReportes()) {
    throw new ErrorValidacion("El PIN nuevo es igual al actual.");
  }
  if (nuevo === obtenerPin()) {
    throw new ErrorValidacion("El PIN de reportes no puede ser igual al de /admin.");
  }
  db.prepare("UPDATE config SET valor = ? WHERE clave = ?").run(nuevo, CLAVE_PIN_REPORTES);
  return null;
}

function bloqueado(minutosRestantes: number): RechazoPin {
  return {
    status: 429,
    cuerpo: {
      error: `Demasiados intentos. Probá de nuevo en ${minutosRestantes} min.`,
      minutosRestantes,
    },
  };
}
