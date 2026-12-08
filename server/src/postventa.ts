import { leerAjuste } from "./ajustes.js";
import { db } from "./db.js";
import { MODO_DEMO, desplazamientoPostventaDemo } from "./demo.js";

export type TipoPostventa = "resena" | "mantenimiento";

export const TIPOS_POSTVENTA: readonly TipoPostventa[] = ["resena", "mantenimiento"];

export function esPostventa(tipo: string): tipo is TipoPostventa {
  return (TIPOS_POSTVENTA as readonly string[]).includes(tipo);
}

// Se encolan aunque estén desactivados o sin aceptación; el despachador decide al vencer.
export function programarPostventa(vehiculoId: number): void {
  const programar = db.prepare(
    `INSERT OR IGNORE INTO avisos (vehiculo_id, tipo, enviar_en)
     VALUES (?, ?, datetime('now', ?))`,
  );
  const cuando = (tipo: TipoPostventa): string =>
    MODO_DEMO
      ? desplazamientoPostventaDemo(tipo)
      : tipo === "resena"
        ? `+${leerAjuste("postventa_resena_dias")} days`
        : `+${leerAjuste("postventa_mantenimiento_meses")} months`;
  programar.run(vehiculoId, "resena", cuando("resena"));

  const tuvoVitrificado = db
    .prepare(
      `SELECT 1 FROM servicios
       WHERE vehiculo_id = ? AND tipo = 'vitrificado' AND eliminado_en IS NULL`,
    )
    .get(vehiculoId);
  if (tuvoVitrificado) {
    programar.run(vehiculoId, "mantenimiento", cuando("mantenimiento"));
  }
}

export function horarioAbierto(ahora: Date): boolean {
  if (MODO_DEMO) return true;
  if (ahora.getDay() === 0 && !leerAjuste("postventa_domingos")) return false;
  const hora = ahora.getHours();
  return hora >= leerAjuste("postventa_hora_desde") && hora < leerAjuste("postventa_hora_hasta");
}

export function espaciadoCumplido(): boolean {
  if (MODO_DEMO) return true;
  const minutos = leerAjuste("postventa_espaciado_min");
  if (minutos === 0) return true;
  const reciente = db
    .prepare(
      `SELECT 1 FROM avisos
       WHERE tipo IN ('resena', 'mantenimiento') AND estado = 'enviado'
         AND enviado_en > datetime('now', ?)`,
    )
    .get(`-${minutos} minutes`);
  return !reciente;
}

export function motivoPostventa(tipo: TipoPostventa, aceptaWhatsapp: number): string | null {
  if (tipo === "resena" && !leerAjuste("postventa_resena_activa")) {
    return "el pedido de reseña está desactivado";
  }
  if (tipo === "mantenimiento" && !leerAjuste("postventa_mantenimiento_activo")) {
    return "el recordatorio de mantenimiento está desactivado";
  }
  if (aceptaWhatsapp !== 1) return "el cliente no aceptó mensajes";
  if (tipo === "resena" && !leerAjuste("postventa_resena_link")) {
    return "no hay link de reseñas cargado";
  }
  return null;
}

// Nunca incluye la matrícula por privacidad.
export function mensajePostventa(
  tipo: TipoPostventa,
  auto: { marca: string; modelo: string },
): string {
  const texto =
    tipo === "resena"
      ? leerAjuste("postventa_resena_texto")
      : leerAjuste("postventa_mantenimiento_texto");
  return texto
    .replaceAll("{marca}", auto.marca)
    .replaceAll("{modelo}", auto.modelo)
    .replaceAll("{link}", leerAjuste("postventa_resena_link"));
}
