export const TARJETA =
  "rounded-3xl border border-linea bg-crema-alta shadow-[0_3px_14px_rgba(14,14,14,0.06)]";

export const RESALTE_LISTO = "ring-4 ring-listo/55";

const FOCO =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta";

export const BOTON_MARCA = `min-h-12 rounded-2xl bg-marca font-bold text-tinta transition hover:bg-[#e5b526] active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

export const BOTON_SUAVE = `min-h-12 rounded-2xl border border-linea bg-crema font-bold text-tinta transition hover:bg-arena active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

export const BOTON_PELIGRO = `min-h-12 rounded-2xl border border-peligro/40 bg-crema-alta font-bold text-peligro transition hover:bg-peligro/10 active:scale-[0.98] disabled:opacity-50 ${FOCO}`;

export const BOTON_OSCURO =
  "rounded-2xl border border-white/25 bg-white/10 font-bold text-white transition hover:bg-white/20 active:scale-95 disabled:opacity-50";

export const PASTILLA_LISTO =
  "shrink-0 rounded-full bg-listo font-bold text-white";

// Alias para compatibilidad con componentes que lo importan.
export const PASTILLA_LISTO_OSCURO =
  "inline-flex shrink-0 items-center gap-2 rounded-full bg-listo font-bold text-white";

export const CAPSULA_MATRICULA =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-arena font-semibold tracking-[0.02em] text-tinta tabular-nums";

export const CAPSULA_MATRICULA_CLARA =
  "inline-flex h-[30px] shrink-0 items-center rounded-xl border border-linea bg-arena px-3 font-semibold tracking-[0.04em] text-tinta tabular-nums";

export const AVISO =
  "rounded-2xl bg-marca text-center font-bold text-tinta shadow-[0_3px_14px_rgba(14,14,14,0.08)]";

export const AVISO_CONEXION =
  "rounded-2xl border border-tinta/20 bg-marca font-bold text-tinta";

export const AVISO_ERROR =
  "rounded-2xl border border-peligro/40 bg-[#fee2e2] text-center font-bold text-peligro";

export const AVISO_OK =
  "rounded-2xl border border-listo/40 bg-[#dcfce7] text-center font-bold text-listo";

export const TEXTO_VACIO = "text-center text-tinta-suave";
