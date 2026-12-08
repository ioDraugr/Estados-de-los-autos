import { leerAjuste } from "./ajustes.js";
import { db } from "./db.js";
import { DEMO_AVISOS_DEMORA_MIN, DEMO_AVISOS_INTERVALO_SEG, MODO_DEMO } from "./demo.js";
import { ErrorDefinitivo, type Enviador } from "./enviadores.js";
import {
  esPostventa,
  espaciadoCumplido,
  horarioAbierto,
  mensajePostventa,
  motivoPostventa,
  type TipoPostventa,
} from "./postventa.js";
import type { TipoServicio } from "./tipos.js";

export type TipoAvisoTaller = "ingreso" | "en_proceso" | "listo";
export type TipoAviso = TipoAvisoTaller | TipoPostventa;

export const DEMORA_MIN = leerNumero("AVISOS_DEMORA_MIN", MODO_DEMO ? DEMO_AVISOS_DEMORA_MIN : 5);
export const INTERVALO_SEG = leerNumero("AVISOS_INTERVALO_SEG", MODO_DEMO ? DEMO_AVISOS_INTERVALO_SEG : 30, 1);

const MAX_INTENTOS = 5;

// Sin matrícula por privacidad.
const MENSAJES: Record<TipoAvisoTaller, (auto: { marca: string; modelo: string }) => string> = {
  ingreso: ({ marca, modelo }) =>
    `¡Hola! Tu ${marca} ${modelo} ya ingresó al taller de ML Center. Te vamos a ir avisando por acá cómo va.`,
  en_proceso: ({ marca, modelo }) =>
    `¡Buenas! Ya arrancamos a trabajar en tu ${marca} ${modelo}. Te avisamos cuando esté listo.`,
  listo: ({ marca, modelo }) =>
    `¡Tu ${marca} ${modelo} está listo! Ya podés pasar a buscarlo por ML Center.`,
};

const CUIDADOS = [
  { tipo: "instalacion", titulo: "Cuidados de la instalación:", clave: "cuidados_instalacion" },
  { tipo: "polarizado", titulo: "Cuidados del polarizado:", clave: "cuidados_polarizado" },
  { tipo: "vitrificado", titulo: "Cuidados del vitrificado:", clave: "cuidados_vitrificado" },
] as const satisfies readonly { tipo: TipoServicio; titulo: string; clave: string }[];

const DESPLAZAMIENTO_DEMORA = `+${Math.round(DEMORA_MIN * 60)} seconds`;

export function programarIngreso(vehiculoId: number): void {
  db.prepare(
    `INSERT OR IGNORE INTO avisos (vehiculo_id, tipo, enviar_en)
     VALUES (?, 'ingreso', datetime('now', ?))`,
  ).run(vehiculoId, DESPLAZAMIENTO_DEMORA);
}

export function evaluarAvisos(vehiculoId: number): void {
  if (!autoActivo(vehiculoId)) {
    cancelarAvisos(vehiculoId);
    return;
  }

  const condiciones = condicionesActuales(vehiculoId);
  for (const tipo of ["en_proceso", "listo"] as const) {
    if (condiciones[tipo]) {
      db.prepare(
        `INSERT INTO avisos (vehiculo_id, tipo, enviar_en)
         VALUES (@vehiculoId, @tipo, datetime('now', @demora))
         ON CONFLICT (vehiculo_id, tipo) DO UPDATE
           SET estado = 'pendiente', enviar_en = excluded.enviar_en,
               intentos = 0, ultimo_error = NULL
           WHERE avisos.estado IN ('cancelado', 'sin_telefono', 'fallido')`,
      ).run({ vehiculoId, tipo, demora: DESPLAZAMIENTO_DEMORA });
    } else {
      db.prepare(
        `UPDATE avisos SET estado = 'cancelado'
         WHERE vehiculo_id = ? AND tipo = ? AND estado = 'pendiente'`,
      ).run(vehiculoId, tipo);
    }
  }
}

export function cancelarAvisos(vehiculoId: number): void {
  db.prepare(
    `UPDATE avisos SET estado = 'cancelado'
     WHERE vehiculo_id = ? AND estado = 'pendiente'
       AND tipo IN ('ingreso', 'en_proceso', 'listo')`,
  ).run(vehiculoId);
}

interface AvisoAEnviar {
  id: number;
  vehiculo_id: number;
  tipo: TipoAviso;
  intentos: number;
  marca: string;
  modelo: string;
  telefono: string | null;
  retirado_en: string | null;
  acepta_whatsapp: number;
}

export async function despacharPendientes(
  enviador: Enviador,
  reloj: () => Date = () => new Date(),
): Promise<void> {
  if (!enviadorListo(enviador)) return;

  const vencidos = db
    .prepare(
      `SELECT id FROM avisos
       WHERE estado = 'pendiente' AND enviar_en <= datetime('now')
       ORDER BY enviar_en ASC, id ASC`,
    )
    .all() as { id: number }[];

  for (const { id } of vencidos) {
    if (!enviadorListo(enviador)) return;
    try {
      await despacharUno(id, enviador, reloj);
    } catch (error) {
      console.error(`[aviso] Error inesperado con el aviso ${id}:`, error);
    }
  }
}

export function iniciarAvisos(enviador: Enviador): void {
  let despachando = false;
  const pasada = (): void => {
    if (despachando) return;
    despachando = true;
    despacharPendientes(enviador)
      .catch((error) => console.error("[aviso] Falló la revisión de avisos:", error))
      .finally(() => {
        despachando = false;
      });
  };

  console.log(
    `Avisos por WhatsApp: envío "${enviador.nombre}", demora ${DEMORA_MIN} min, revisión cada ${INTERVALO_SEG} s.`,
  );
  pasada();
  setInterval(pasada, INTERVALO_SEG * 1000);
}

async function despacharUno(
  id: number,
  enviador: Enviador,
  reloj: () => Date,
): Promise<void> {
  // Releer justo antes de enviar: pudo cancelarse o retirarse el auto mientras salían los anteriores.
  const aviso = db
    .prepare(
      `SELECT a.id, a.vehiculo_id, a.tipo, a.intentos,
              v.marca, v.modelo, v.telefono, v.retirado_en, v.acepta_whatsapp
       FROM avisos a JOIN vehiculos v ON v.id = a.vehiculo_id
       WHERE a.id = ? AND a.estado = 'pendiente' AND a.enviar_en <= datetime('now')`,
    )
    .get(id) as AvisoAEnviar | undefined;
  if (!aviso) return;
  const postventa = esPostventa(aviso.tipo);

  if (postventa && !horarioAbierto(reloj())) return;

  const motivo = motivoParaNoMandar(aviso);
  if (motivo) {
    marcar(id, "cancelado", postventa ? motivo : null);
    console.log(`[aviso] "${aviso.tipo}" del auto ${aviso.vehiculo_id} cancelado: ${motivo}.`);
    return;
  }
  if (!aviso.telefono) {
    marcar(id, "sin_telefono");
    console.log(`[aviso] "${aviso.tipo}" del auto ${aviso.vehiculo_id} no sale: no tiene celular.`);
    return;
  }
  if (postventa && !espaciadoCumplido()) return;

  try {
    await enviador.enviar(aviso.telefono, armarMensaje(aviso));
  } catch (error) {
    registrarFalla(aviso, error);
    return;
  }

  // Sin filtrar por estado: si ya salió, queda enviado aunque lo hayan cancelado en el medio.
  db.prepare(
    "UPDATE avisos SET estado = 'enviado', enviado_en = datetime('now') WHERE id = ?",
  ).run(id);
}

function armarMensaje(aviso: AvisoAEnviar): string {
  if (esPostventa(aviso.tipo)) return mensajePostventa(aviso.tipo, aviso);
  const base = MENSAJES[aviso.tipo](aviso);
  if (aviso.tipo !== "listo") return base;
  return [base, ...cuidadosDe(aviso.vehiculo_id)].join("\n\n");
}

function cuidadosDe(vehiculoId: number): string[] {
  const filas = db
    .prepare("SELECT DISTINCT tipo FROM servicios WHERE vehiculo_id = ? AND eliminado_en IS NULL")
    .all(vehiculoId) as { tipo: TipoServicio }[];
  const tipos = new Set(filas.map((fila) => fila.tipo));
  const bloques: string[] = [];
  for (const { tipo, titulo, clave } of CUIDADOS) {
    if (!tipos.has(tipo)) continue;
    const texto = leerAjuste(clave);
    if (texto !== "") bloques.push(`${titulo}\n${texto}`);
  }
  return bloques;
}

function motivoParaNoMandar(aviso: AvisoAEnviar): string | null {
  if (esPostventa(aviso.tipo)) return motivoPostventa(aviso.tipo, aviso.acepta_whatsapp);
  if (aviso.retirado_en) return "el auto ya se retiró";
  if (aviso.tipo === "ingreso") return null;
  const condiciones = condicionesActuales(aviso.vehiculo_id);
  if (aviso.tipo === "en_proceso" && !condiciones.en_proceso) {
    return "ya no hay ningún servicio en proceso";
  }
  if (aviso.tipo === "listo" && !condiciones.listo) {
    return "no están todos los servicios terminados";
  }
  return null;
}

function registrarFalla(aviso: AvisoAEnviar, error: unknown): void {
  const intentos = aviso.intentos + 1;
  const mensaje = error instanceof Error ? error.message : String(error);
  const definitivo = error instanceof ErrorDefinitivo;
  const agotado = definitivo || intentos >= MAX_INTENTOS;
  const espera = `+${60 * 2 ** (intentos - 1)} seconds`;

  db.prepare(
    `UPDATE avisos
     SET intentos = @intentos, ultimo_error = @mensaje,
         estado = CASE WHEN @agotado THEN 'fallido' ELSE 'pendiente' END,
         enviar_en = CASE WHEN @agotado THEN enviar_en ELSE datetime('now', @espera) END
     WHERE id = @id AND estado = 'pendiente'`,
  ).run({ id: aviso.id, intentos, mensaje, agotado: agotado ? 1 : 0, espera });

  console.error(
    definitivo
      ? `[aviso] No se puede mandar "${aviso.tipo}" del auto ${aviso.vehiculo_id}: ${mensaje}. Queda como fallido (no se reintenta).`
      : agotado
      ? `[aviso] No se pudo mandar "${aviso.tipo}" del auto ${aviso.vehiculo_id} (intento ${intentos} de ${MAX_INTENTOS}): ${mensaje}. Queda como fallido.`
      : `[aviso] No se pudo mandar "${aviso.tipo}" del auto ${aviso.vehiculo_id} (intento ${intentos} de ${MAX_INTENTOS}): ${mensaje}. Se reintenta en ${2 ** (intentos - 1)} min.`,
  );
}

function condicionesActuales(vehiculoId: number): Record<"en_proceso" | "listo", boolean> {
  const { total, en_proceso, terminados } = db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(estado = 'en_proceso'), 0) AS en_proceso,
              COALESCE(SUM(estado = 'terminado'), 0) AS terminados
       FROM servicios
       WHERE vehiculo_id = ? AND eliminado_en IS NULL`,
    )
    .get(vehiculoId) as { total: number; en_proceso: number; terminados: number };
  return {
    en_proceso: en_proceso > 0,
    listo: total > 0 && terminados === total,
  };
}

function autoActivo(vehiculoId: number): boolean {
  return Boolean(
    db
      .prepare("SELECT 1 FROM vehiculos WHERE id = ? AND retirado_en IS NULL")
      .get(vehiculoId),
  );
}

function marcar(
  id: number,
  estado: "cancelado" | "sin_telefono",
  motivo: string | null = null,
): void {
  if (motivo === null) {
    db.prepare("UPDATE avisos SET estado = ? WHERE id = ?").run(estado, id);
  } else {
    db.prepare("UPDATE avisos SET estado = ?, ultimo_error = ? WHERE id = ?").run(
      estado,
      motivo,
      id,
    );
  }
}

// Arranca en true para avisar si inicia desconectado, sin loguear si arranca listo.
let ultimoListo = true;

function enviadorListo(enviador: Enviador): boolean {
  const listo = enviador.listo ? enviador.listo() : true;
  if (listo !== ultimoListo) {
    ultimoListo = listo;
    console.log(
      listo
        ? `[aviso] El envío "${enviador.nombre}" está listo: se retoman los avisos.`
        : `[aviso] El envío "${enviador.nombre}" no está listo (¿WhatsApp sin conectar o sin vincular?): los avisos esperan, sin gastar intentos.`,
    );
  }
  return listo;
}

function leerNumero(nombre: string, porDefecto: number, minimo = 0): number {
  const crudo = process.env[nombre];
  if (crudo === undefined || crudo.trim() === "") return porDefecto;
  const valor = Number(crudo);
  if (!Number.isFinite(valor) || valor < minimo) {
    console.warn(`${nombre}="${crudo}" no es válido; se usa ${porDefecto}.`);
    return porDefecto;
  }
  return valor;
}
