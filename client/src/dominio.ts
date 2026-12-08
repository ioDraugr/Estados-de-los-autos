import type { EstadoServicio, TipoServicio, Vehiculo } from "./types";

export const COLOR_AREA: Record<TipoServicio, string> = {
  instalacion: "#dc2626",
  polarizado: "#2563eb",
  vitrificado: "#eab308",
};

export const COLOR_AREA_OSCURO: Record<TipoServicio, string> = {
  instalacion: "#ef4444",
  polarizado: "#3b82f6",
  vitrificado: "#f2c230",
};

export const AREAS: TipoServicio[] = [
  "instalacion",
  "polarizado",
  "vitrificado",
];

export const NOMBRE_AREA: Record<TipoServicio, string> = {
  instalacion: "Instalación",
  polarizado: "Polarizado",
  vitrificado: "Vitrificado",
};

export const NOMBRE_ESTADO: Record<EstadoServicio, string> = {
  esperando: "Esperando",
  en_proceso: "En proceso",
  terminado: "Terminado",
};

export const ESTILO_ESTADO: Record<EstadoServicio, string> = {
  esperando: "bg-tinta/10 text-tinta",
  en_proceso: "bg-marca text-tinta",
  terminado: "bg-listo text-white",
};

export function autoTerminado(vehiculo: Vehiculo): boolean {
  return (
    vehiculo.servicios.length > 0 &&
    vehiculo.servicios.every((s) => s.estado === "terminado")
  );
}

// En /display nunca se muestra la matrícula entera: solo los últimos dígitos.
export function ultimosDigitos(matricula: string, cantidad = 4): string {
  const limpia = matricula.replace(/\s|-/g, "");
  return limpia.slice(-cantidad);
}

export function celularLocal(telefono: string): string {
  const partes = telefono.match(/^\+598(9\d)(\d{3})(\d{3})$/);
  return partes ? `0${partes[1]} ${partes[2]} ${partes[3]}` : telefono;
}

export function formatearDuracion(minutos: number): string {
  const total = Math.max(0, Math.round(minutos));
  if (total < 60) return `${total} min`;
  const dias = Math.floor(total / 1440);
  const horas = Math.floor((total % 1440) / 60);
  const resto = total % 60;
  if (dias > 0) return horas > 0 ? `${dias} d ${horas} h` : `${dias} d`;
  return resto > 0 ? `${horas} h ${resto} min` : `${horas} h`;
}
