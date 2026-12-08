// Primera pantalla de /taller: elegir modo (General o Por sector).
import type { ReactNode } from "react";
import { TARJETA } from "../tema";
import { Flecha } from "./Flecha";
import { TituloSeccion } from "./TituloSeccion";

export type Modo = "general" | "sector";

interface Props {
  onElegir: (m: Modo) => void;
}

const ICONO = "h-12 w-12 shrink-0 text-tinta";

const MODOS: {
  modo: Modo;
  etiqueta: string;
  titulo: string;
  ayuda: string;
  icono: ReactNode;
}[] = [
  {
    modo: "general",
    etiqueta: "Vista por auto",
    titulo: "General",
    ayuda: "Todos los sectores de cada auto en una sola tarjeta",
    icono: (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={ICONO}
      >
        <path d="M6 30l4-10a4 4 0 0 1 3.7-2.5h20.6A4 4 0 0 1 38 20l4 10v7a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-2H13v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7Z" />
        <path d="M6 30h36M14 25h0M34 25h0" />
      </svg>
    ),
  },
  {
    modo: "sector",
    etiqueta: "Vista por sector",
    titulo: "Por sector",
    ayuda: "Elegí tu sector y mirá solo sus autos",
    icono: (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={ICONO}
      >
        <rect x="6" y="6" width="15" height="15" rx="3" />
        <rect x="27" y="6" width="15" height="15" rx="3" />
        <rect x="6" y="27" width="15" height="15" rx="3" />
        <path d="M27 34.5h15M34.5 27v15" />
      </svg>
    ),
  },
];

export function TallerEleccionModo({ onElegir }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <TituloSeccion
        titulo="¿Cómo querés ver el taller?"
        ayuda="Elegí la vista que te resulte más cómoda para trabajar."
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {MODOS.map(({ modo, etiqueta, titulo, ayuda, icono }) => (
          <button
            key={modo}
            type="button"
            onClick={() => onElegir(modo)}
            className={`group con-foco flex min-h-56 flex-col items-start justify-between gap-6 p-7 text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(14,14,14,0.1)] active:scale-[0.98] ${TARJETA}`}
          >
            <div className="flex w-full items-center justify-between gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-arena">
                {icono}
              </span>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-marca-suave text-tinta transition group-hover:translate-x-0.5 group-hover:bg-marca"
              >
                <Flecha direccion="derecha" className="h-5 w-5" />
              </span>
            </div>
            <span className="flex flex-col gap-1.5">
              <span className="text-xs font-bold tracking-wider text-tinta-suave uppercase">
                {etiqueta}
              </span>
              <span className="text-3xl leading-none font-black tracking-tight text-tinta sm:text-4xl">
                {titulo}
              </span>
              <span className="text-lg text-tinta-suave">{ayuda}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
