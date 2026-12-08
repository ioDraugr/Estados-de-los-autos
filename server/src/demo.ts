import { basename } from "node:path";
import type { VehiculoSemilla } from "./seed.js";

export const MODO_DEMO = process.env.MODO_DEMO === "1";

export const DEMO_RESENA_SEG = leerNumeroPositivo("DEMO_RESENA_SEG", 45);
export const DEMO_MANTENIMIENTO_SEG = leerNumeroPositivo("DEMO_MANTENIMIENTO_SEG", 105);

export const DEMO_AVISOS_DEMORA_MIN = 0.17;
export const DEMO_AVISOS_INTERVALO_SEG = 2;

export const NOMBRE_BASE_DEMO = "demo.db";

export function exigirBaseDemo(modoDemo: boolean, dbPathEnv: string | undefined, rutaDb: string): void {
  if (!modoDemo) return;
  if (!dbPathEnv || dbPathEnv.trim() === "") {
    throw new Error(
      `MODO_DEMO necesita DB_PATH explícito apuntando a un archivo ${NOMBRE_BASE_DEMO} ` +
        "(se niega a usar la base real). Lo más simple es arrancar con `npm run demo`.",
    );
  }
  if (basename(rutaDb) !== NOMBRE_BASE_DEMO) {
    throw new Error(
      `MODO_DEMO solo funciona con una base llamada ${NOMBRE_BASE_DEMO}, y DB_PATH apunta a ` +
        `"${rutaDb}". Se niega a arrancar para no tocar una base real.`,
    );
  }
}

export function desplazamientoPostventaDemo(tipo: "resena" | "mantenimiento"): string {
  const segundos = tipo === "resena" ? DEMO_RESENA_SEG : DEMO_MANTENIMIENTO_SEG;
  return `+${Math.round(segundos)} seconds`;
}

export const AJUSTES_DEMO = {
  postventa_resena_activa: true,
  postventa_mantenimiento_activo: true,
  postventa_resena_link: "https://ejemplo.invalid/resenas-ml-center-demo",
  postventa_espaciado_min: 0,
} as const;

export const SEMILLA_DEMO: VehiculoSemilla[] = [
  {
    marca: "Chevrolet",
    modelo: "Onix",
    color: "Blanco",
    matricula: "QRS 4821",
    diasAtras: 1,
    servicios: [
      { tipo: "instalacion", estado: "en_proceso" },
      { tipo: "polarizado", estado: "esperando" },
    ],
  },
  {
    marca: "Volkswagen",
    modelo: "Gol",
    color: "Gris",
    matricula: "TUV 2937",
    diasAtras: 2,
    servicios: [
      { tipo: "polarizado", estado: "terminado" },
      { tipo: "vitrificado", estado: "en_proceso" },
    ],
  },
  {
    marca: "Fiat",
    modelo: "Cronos",
    color: "Rojo",
    matricula: "MNP 6150",
    diasAtras: 1,
    servicios: [
      { tipo: "instalacion", estado: "esperando" },
      { tipo: "vitrificado", estado: "esperando" },
    ],
  },
  {
    marca: "Suzuki",
    modelo: "Fronx",
    color: "Azul",
    matricula: "KLM 3374",
    diasAtras: 3,
    servicios: [
      { tipo: "instalacion", estado: "terminado" },
      { tipo: "polarizado", estado: "terminado" },
      { tipo: "vitrificado", estado: "terminado" },
    ],
  },
  {
    marca: "Renault",
    modelo: "Kwid",
    color: "Naranja",
    matricula: "DEF 8062",
    diasAtras: 2,
    servicios: [{ tipo: "polarizado", estado: "en_proceso" }],
  },
];

function leerNumeroPositivo(nombre: string, porDefecto: number): number {
  const crudo = process.env[nombre];
  if (crudo === undefined || crudo.trim() === "") return porDefecto;
  const valor = Number(crudo);
  if (!Number.isFinite(valor) || valor <= 0) {
    console.warn(`${nombre}="${crudo}" no es válido; se usa ${porDefecto}.`);
    return porDefecto;
  }
  return valor;
}
