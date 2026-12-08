import {
  borrarPin,
  borrarPinReportes,
  leerPin,
  leerPinReportes,
} from "./sesion";
import type {
  DatosConfig,
  EstadoBackups,
  EstadoServicio,
  PeriodoReporte,
  Reporte,
  TipoServicio,
  Vehiculo,
} from "./types";

export class NoAutorizado extends Error {}

export class ErrorApi extends Error {}

export function textoDeError(e: unknown): string {
  return e instanceof ErrorApi ? e.message : "No se pudo conectar con el servidor.";
}

export async function obtenerVehiculos(): Promise<Vehiculo[]> {
  const res = await fetch("/api/vehiculos");
  if (!res.ok) {
    throw new Error(`La API respondió ${res.status}`);
  }
  return res.json();
}

export async function obtenerFrases(): Promise<string[]> {
  const res = await fetch("/api/frases");
  if (!res.ok) {
    throw new Error(`La API respondió ${res.status}`);
  }
  const { frases } = (await res.json()) as { frases: string[] };
  return frases;
}

export async function obtenerVehiculosAdmin(): Promise<Vehiculo[]> {
  const res = await fetch("/api/vehiculos?todos=1", {
    headers: { "x-pin": leerPin() ?? "" },
  });
  if (!res.ok) await lanzarError(res);
  return res.json();
}

export type ResultadoLogin =
  | { ok: true }
  | { ok: false; bloqueado: false; mensaje: string }
  | { ok: false; bloqueado: true; mensaje: string; minutosRestantes: number | null };

export async function login(pin: string): Promise<ResultadoLogin> {
  return loginEn("/api/login", pin);
}

async function resultadoDeRechazo(res: Response): Promise<ResultadoLogin> {
  const detalle = await res.json().catch(() => null);
  if (res.status === 429) {
    const minutos = detalle?.minutosRestantes;
    return {
      ok: false,
      bloqueado: true,
      mensaje: detalle?.error ?? "Demasiados intentos.",
      minutosRestantes: typeof minutos === "number" ? minutos : null,
    };
  }
  return { ok: false, bloqueado: false, mensaje: "PIN incorrecto" };
}

async function loginEn(ruta: string, pin: string): Promise<ResultadoLogin> {
  const res = await fetch(ruta, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  if (res.ok) return { ok: true };
  return resultadoDeRechazo(res);
}

export interface DatosVehiculo {
  marca: string;
  modelo: string;
  color: string;
  matricula: string;
  telefono: string;
  acepta_whatsapp: boolean;
}

export async function crearVehiculo(
  datos: DatosVehiculo,
  servicios: TipoServicio[],
): Promise<void> {
  await escribir("/api/vehiculos", "POST", { ...datos, servicios });
}

export async function editarVehiculo(
  id: number,
  datos: DatosVehiculo,
): Promise<void> {
  await escribir(`/api/vehiculos/${id}`, "PATCH", datos);
}

export async function retirarVehiculo(id: number): Promise<void> {
  await escribir(`/api/vehiculos/${id}/retirar`, "POST");
}

export async function agregarServicio(
  vehiculoId: number,
  tipo: TipoServicio,
): Promise<void> {
  await escribir(`/api/vehiculos/${vehiculoId}/servicios`, "POST", { tipo });
}

export async function cambiarEstadoServicio(
  id: number,
  estado: EstadoServicio,
): Promise<void> {
  await escribir(`/api/servicios/${id}`, "PATCH", { estado });
}

export async function quitarServicio(id: number): Promise<void> {
  await escribir(`/api/servicios/${id}`, "DELETE");
}

export async function obtenerConfig(): Promise<DatosConfig> {
  const res = await fetch("/api/config", {
    headers: { "x-pin": leerPin() ?? "" },
  });
  if (!res.ok) await lanzarError(res);
  return res.json();
}

export async function guardarAjustes(
  cambios: Record<string, number | boolean | string | string[]>,
): Promise<DatosConfig> {
  const res = await escribir("/api/config", "PATCH", cambios);
  return res.json();
}

export async function hacerBackup(): Promise<EstadoBackups> {
  const res = await escribir("/api/backups", "POST");
  return res.json();
}

// Cambia el PIN compartido de /admin y /taller. Ojo con el 401: acá casi
// siempre quiere decir que el trabajador escribió mal el PIN *actual* (el del
// header sigue sirviendo), así que es un ErrorApi para mostrar en el campo y NO
// desloguea. Solo si el 401 es del header (el PIN guardado ya no sirve, ej. lo
// cambiaron desde otra tablet) se vuelve al login como en el resto.
export async function cambiarPin(actual: string, nuevo: string): Promise<void> {
  const res = await fetch("/api/config/pin", {
    method: "POST",
    headers: { "x-pin": leerPin() ?? "", "content-type": "application/json" },
    body: JSON.stringify({ actual, nuevo }),
  });
  if (res.ok) return;
  if (res.status === 401) {
    const detalle = await res.json().catch(() => null);
    if (detalle?.motivo === "pin_actual") throw new ErrorApi(`${detalle.error}.`);
  }
  await lanzarError(res);
}

export async function existePinReportes(): Promise<boolean> {
  const res = await fetch("/api/reportes/pin");
  if (!res.ok) throw new Error(`La API respondió ${res.status}`);
  const { existe } = (await res.json()) as { existe: boolean };
  return existe;
}

export async function loginReportes(pin: string): Promise<ResultadoLogin> {
  return loginEn("/api/reportes/login", pin);
}

export async function crearPinReportes(
  pinAdmin: string,
  nuevo: string,
): Promise<ResultadoLogin> {
  const res = await fetch("/api/reportes/pin", {
    method: "POST",
    headers: { "x-pin": pinAdmin, "content-type": "application/json" },
    body: JSON.stringify({ nuevo }),
  });
  if (res.ok) return { ok: true };
  if (res.status === 401) {
    return {
      ok: false,
      bloqueado: false,
      mensaje: "El PIN de administración no es correcto.",
    };
  }
  if (res.status === 429) return resultadoDeRechazo(res);
  const detalle = await res.json().catch(() => null);
  return {
    ok: false,
    bloqueado: false,
    mensaje: detalle?.error ?? `La API respondió ${res.status}`,
  };
}

export async function cambiarPinReportes(
  actual: string,
  nuevo: string,
): Promise<void> {
  const res = await fetch("/api/reportes/pin/cambiar", {
    method: "POST",
    headers: {
      "x-pin-reportes": leerPinReportes() ?? "",
      "content-type": "application/json",
    },
    body: JSON.stringify({ actual, nuevo }),
  });
  if (res.ok) return;
  if (res.status === 401) {
    const detalle = await res.json().catch(() => null);
    if (detalle?.motivo === "pin_actual") throw new ErrorApi(`${detalle.error}.`);
  }
  await lanzarError(res, borrarPinReportes);
}

export async function obtenerReporte(
  periodo: PeriodoReporte,
  fecha: string | null,
): Promise<Reporte> {
  const parametros = new URLSearchParams({ periodo });
  if (fecha) parametros.set("fecha", fecha);
  const res = await fetch(`/api/reportes?${parametros}`, {
    headers: { "x-pin-reportes": leerPinReportes() ?? "" },
  });
  if (!res.ok) await lanzarError(res, borrarPinReportes);
  return res.json();
}

async function escribir(
  ruta: string,
  metodo: "POST" | "PATCH" | "DELETE",
  cuerpo?: unknown,
): Promise<Response> {
  const res = await fetch(ruta, {
    method: metodo,
    headers: {
      "x-pin": leerPin() ?? "",
      ...(cuerpo !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
  });

  if (!res.ok) await lanzarError(res);
  return res;
}

async function lanzarError(
  res: Response,
  borrar: () => void = borrarPin,
): Promise<never> {
  if (res.status === 401) {
    borrar();
    throw new NoAutorizado("Sesión vencida: volvé a ingresar el PIN.");
  }
  const detalle = await res.json().catch(() => null);
  throw new ErrorApi(detalle?.error ?? `La API respondió ${res.status}`);
}
