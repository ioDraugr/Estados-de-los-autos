// Conmutador de sector de /taller: tres pills grandes con conos de colores.
import { AREAS, COLOR_AREA, NOMBRE_AREA } from "../dominio";
import type { TipoServicio } from "../types";
import { Cono } from "./Cono";

interface Props {
  area: TipoServicio;
  onArea: (a: TipoServicio) => void;
}

function chip(activo: boolean) {
  return `con-foco inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-5 text-base font-bold transition sm:px-6 sm:text-lg ${
    activo
      ? "border-marca bg-marca text-tinta shadow-[0_2px_10px_rgba(242,194,48,0.35)]"
      : "border-linea bg-crema-alta text-tinta hover:bg-arena"
  }`;
}

export function TallerFiltroArea({ area, onArea }: Props) {
  return (
    <div
      role="group"
      aria-label="Cambiar de sector"
      className="flex flex-wrap gap-2.5"
    >
      {AREAS.map((tipo) => (
        <button
          key={tipo}
          type="button"
          aria-pressed={area === tipo}
          onClick={() => onArea(tipo)}
          className={chip(area === tipo)}
        >
          <Cono
            color={COLOR_AREA[tipo]}
            estado="esperando"
            className="h-6 w-6 shrink-0"
          />
          {NOMBRE_AREA[tipo]}
        </button>
      ))}
    </div>
  );
}
