// Búsqueda y filtros (estado y área) de la lista de /admin.
import { AREAS, COLOR_AREA, NOMBRE_AREA } from "../dominio";
import type { TipoServicio } from "../types";
import type { FiltroEstado } from "./consola";
import { Cono } from "./Cono";

interface Props {
  busqueda: string;
  onBusqueda: (t: string) => void;
  estado: FiltroEstado;
  onEstado: (f: FiltroEstado) => void;
  area: TipoServicio | null;
  onArea: (a: TipoServicio | null) => void;
}

const ESTADOS: { clave: FiltroEstado; etiqueta: string }[] = [
  { clave: "todos", etiqueta: "Todos" },
  { clave: "en_proceso", etiqueta: "En proceso" },
  { clave: "esperando", etiqueta: "Esperando" },
  { clave: "listo", etiqueta: "Listos" },
];

function chip(activo: boolean) {
  return `con-foco inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-bold transition ${
    activo
      ? "border-marca bg-marca text-tinta shadow-[0_2px_8px_rgba(242,194,48,0.35)]"
      : "border-linea bg-crema-alta text-tinta hover:bg-arena"
  }`;
}

export function ConsolaFiltros({
  busqueda,
  onBusqueda,
  estado,
  onEstado,
  area,
  onArea,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          placeholder="Buscar marca, modelo, color o matrícula"
          aria-label="Buscar autos"
          autoComplete="off"
          className="con-foco h-12 w-full min-w-0 rounded-2xl border border-linea bg-crema-alta pr-12 pl-4 text-lg text-tinta shadow-[0_2px_8px_rgba(14,14,14,0.04)] placeholder:text-tinta-suave focus-visible:border-marca"
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => onBusqueda("")}
            aria-label="Borrar búsqueda"
            className="con-foco absolute top-1 right-1 flex h-10 w-10 items-center justify-center rounded-xl text-xl text-tinta-suave hover:bg-arena hover:text-tinta"
          >
            ×
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filtrar por estado"
        className="flex flex-wrap gap-2"
      >
        {ESTADOS.map(({ clave, etiqueta }) => (
          <button
            key={clave}
            type="button"
            aria-pressed={estado === clave}
            onClick={() => onEstado(clave)}
            className={chip(estado === clave)}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Filtrar por área"
        className="flex flex-wrap gap-2"
      >
        {AREAS.map((tipo) => (
          <button
            key={tipo}
            type="button"
            aria-pressed={area === tipo}
            onClick={() => onArea(area === tipo ? null : tipo)}
            className={chip(area === tipo)}
          >
            <Cono
              color={COLOR_AREA[tipo]}
              estado="esperando"
              className="h-5 w-5 shrink-0"
            />
            {NOMBRE_AREA[tipo]}
          </button>
        ))}
      </div>
    </div>
  );
}
