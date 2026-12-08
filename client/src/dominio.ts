// Constantes y helpers de dominio compartidos por la interfaz.
import type { EstadoServicio, TipoServicio, Vehiculo } from "./types";

// Color del cono por área de trabajo (según CLAUDE.md).
export const COLOR_AREA: Record<TipoServicio, string> = {
  instalacion: "#dc2626", // rojo
  polarizado: "#2563eb", // azul
  vitrificado: "#eab308", // amarillo
};

// Mismos tonos vivos para fondos oscuros (cabecera negra y emblema 3D).
export const COLOR_AREA_OSCURO: Record<TipoServicio, string> = {
  instalacion: "#ef4444", // rojo
  polarizado: "#3b82f6", // azul
  vitrificado: "#f2c230", // amarillo
};

// Las tres áreas, en el orden en que se muestran siempre (referencia de conos,
// alta de un auto, botones para agregar un servicio).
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

// Estilos de la pastilla de estado (texto + fondo) sobre el fondo crema.
export const ESTILO_ESTADO: Record<EstadoServicio, string> = {
  esperando: "bg-tinta/10 text-tinta",
  en_proceso: "bg-marca text-tinta",
  terminado: "bg-listo text-white",
};

// Un auto está terminado solo cuando TODOS sus servicios están terminados.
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

// El server guarda el celular como "+5989XXXXXXX" (formato de WhatsApp). Para
// leerlo en la tablet lo mostramos como se escribe acá: "099 123 456". Si no
// tiene esa forma (no debería pasar), se muestra tal cual.
export function celularLocal(telefono: string): string {
  const partes = telefono.match(/^\+598(9\d)(\d{3})(\d{3})$/);
  return partes ? `0${partes[1]} ${partes[2]} ${partes[3]}` : telefono;
}

// Duración legible para los reportes: "45 min", "2 h 15 min", "1 d 3 h". Más
// de un día no muestra los minutos (no aportan) y se omiten las partes en cero
// ("2 h", "3 d").
export function formatearDuracion(minutos: number): string {
  const total = Math.max(0, Math.round(minutos));
  if (total < 60) return `${total} min`;
  const dias = Math.floor(total / 1440);
  const horas = Math.floor((total % 1440) / 60);
  const resto = total % 60;
  if (dias > 0) return horas > 0 ? `${dias} d ${horas} h` : `${dias} d`;
  return resto > 0 ? `${horas} h ${resto} min` : `${horas} h`;
}
