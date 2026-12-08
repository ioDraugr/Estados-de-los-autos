// Clases compartidas por todas las vistas (estética clásica Taller ML).
// Los colores viven en index.css (bloque @theme) y las piezas que se repiten
// —tarjetas, botones, pastillas, avisos— se arman acá para mantener coherencia.

// Tarjeta clara sobre el fondo crema: esquinas redondeadas y sombra suave.
export const TARJETA =
  "rounded-3xl border border-linea bg-crema-alta shadow-[0_3px_14px_rgba(14,14,14,0.06)]";

// Se suma a TARJETA cuando el auto tiene todos sus servicios terminados.
export const RESALTE_LISTO = "ring-4 ring-listo/55";

// Foco visible para teclado y lectores de pantalla.
const FOCO =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta";

// Botón principal: oro de la marca con texto tinta, esquinas redondeadas.
export const BOTON_MARCA = `min-h-12 rounded-2xl bg-marca font-bold text-tinta transition hover:bg-[#e5b526] active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

// Botón secundario sobre fondo claro: crema/arena con borde suave.
export const BOTON_SUAVE = `min-h-12 rounded-2xl border border-linea bg-crema font-bold text-tinta transition hover:bg-arena active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

// Botón destructivo (Quitar, Retirar).
export const BOTON_PELIGRO = `min-h-12 rounded-2xl border border-peligro/40 bg-crema-alta font-bold text-peligro transition hover:bg-peligro/10 active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

// Botón sobre la cabecera oscura (Inicio, Salir, + Nuevo auto, Configuración).
export const BOTON_OSCURO =
  "rounded-2xl border border-white/25 bg-white/10 font-bold text-white transition hover:bg-white/20 active:scale-95 disabled:opacity-50";

// Etiqueta "Listo" de un auto terminado.
export const PASTILLA_LISTO =
  "shrink-0 rounded-full bg-listo font-bold text-white";

// Alias para compatibilidad con componentes que lo importan.
export const PASTILLA_LISTO_OSCURO =
  "inline-flex shrink-0 items-center gap-2 rounded-full bg-listo font-bold text-white";

// Cápsula de la matrícula parcial ("…4821").
export const CAPSULA_MATRICULA =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-arena font-semibold tracking-[0.02em] text-tinta tabular-nums";

// Matrícula entera en las tarjetas del personal.
export const CAPSULA_MATRICULA_CLARA =
  "inline-flex h-[30px] shrink-0 items-center rounded-xl border border-linea bg-arena px-3 font-semibold tracking-[0.04em] text-tinta tabular-nums";

// Aviso de "sin conexión".
export const AVISO =
  "rounded-2xl bg-marca text-center font-bold text-tinta shadow-[0_3px_14px_rgba(14,14,14,0.08)]";

// Aviso de "sin conexión" en vistas del personal.
export const AVISO_CONEXION =
  "rounded-2xl border border-tinta/20 bg-marca font-bold text-tinta";

// Aviso de error.
export const AVISO_ERROR =
  "rounded-2xl border border-peligro/40 bg-[#fee2e2] text-center font-bold text-peligro";

// Aviso de éxito.
export const AVISO_OK =
  "rounded-2xl border border-listo/40 bg-[#dcfce7] text-center font-bold text-listo";

// Mensajes de "Cargando…" / "No hay autos…".
export const TEXTO_VACIO = "text-center text-tinta-suave";
