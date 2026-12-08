// Franja de contadores de /admin: tarjetas claras redondeadas con sombra suave.
// Cada tarjeta filtra la lista por ese estado.
import { TARJETA } from "../tema";
import type { FiltroEstado } from "./consola";

interface Props {
  conteo: Record<FiltroEstado, number>;
  filtro: FiltroEstado;
  onFiltro: (f: FiltroEstado) => void;
}

const ITEMS: { clave: FiltroEstado; etiqueta: string; acento: string }[] = [
  { clave: "todos", etiqueta: "En el taller", acento: "text-tinta" },
  { clave: "en_proceso", etiqueta: "En proceso", acento: "text-[#b8860b]" },
  { clave: "esperando", etiqueta: "Esperando", acento: "text-tinta" },
  { clave: "listo", etiqueta: "Listos para entregar", acento: "text-listo" },
];

export function ConsolaResumen({ conteo, filtro, onFiltro }: Props) {
  return (
    <section
      aria-label="Resumen del taller"
      className="grid shrink-0 grid-cols-2 gap-3 px-3 pt-4 pb-2 sm:px-6 lg:grid-cols-4"
    >
      {ITEMS.map(({ clave, etiqueta, acento }) => {
        const activo = filtro === clave;
        return (
          <button
            key={clave}
            type="button"
            aria-pressed={activo}
            onClick={() => onFiltro(clave)}
            className={`con-foco flex min-h-[76px] flex-col items-start justify-center px-4 py-3 text-left transition ${TARJETA} ${
              activo
                ? "border-marca! ring-2 ring-marca/45"
                : "hover:bg-arena/50"
            }`}
          >
            <span className="text-xs font-bold tracking-wider text-tinta-suave uppercase">
              {etiqueta}
            </span>
            <span
              className={`mt-1 text-3xl leading-none font-black tabular-nums sm:text-4xl ${acento}`}
            >
              {conteo[clave]}
            </span>
          </button>
        );
      })}
    </section>
  );
}
