// Elección de sector (modo Por sector): tres tarjetas grandes con conos y
// contadores de lo pendiente.
import { AREAS, COLOR_AREA, NOMBRE_AREA } from "../dominio";
import { TARJETA } from "../tema";
import type { TipoServicio, Vehiculo } from "../types";
import { Cono } from "./Cono";
import { Flecha } from "./Flecha";
import { contarSector } from "./tallerTablero";
import { TituloSeccion } from "./TituloSeccion";

interface Props {
  vehiculos: Vehiculo[];
  ultimo: TipoServicio | null;
  onElegir: (a: TipoServicio) => void;
}

export function TallerSectores({ vehiculos, ultimo, onElegir }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <TituloSeccion
        titulo="¿En qué sector estás?"
        ayuda="Elegí tu área para ver solo sus trabajos."
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {AREAS.map((tipo) => {
          const c = contarSector(vehiculos, tipo);
          const es = tipo === ultimo;
          return (
            <button
              key={tipo}
              type="button"
              onClick={() => onElegir(tipo)}
              aria-label={`${NOMBRE_AREA[tipo]}: ${c.esperando} esperando, ${c.en_proceso} en proceso`}
              className={`group con-foco flex min-h-56 flex-col items-start justify-between gap-6 p-7 text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(14,14,14,0.1)] active:scale-[0.98] ${TARJETA} ${
                es ? "border-marca! ring-2 ring-marca/45" : ""
              }`}
            >
              <span className="flex w-full items-center justify-between gap-3">
                <Cono
                  color={COLOR_AREA[tipo]}
                  estado="esperando"
                  className="h-14 w-14 shrink-0"
                />
                <span className="flex items-center gap-2">
                  {es && (
                    <span className="rounded-full bg-marca/25 px-3 py-1 text-xs font-bold tracking-wider text-tinta uppercase">
                      Último usado
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marca-suave text-tinta transition group-hover:translate-x-0.5 group-hover:bg-marca"
                  >
                    <Flecha direccion="derecha" className="h-5 w-5" />
                  </span>
                </span>
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-3xl leading-none font-black tracking-tight text-tinta sm:text-4xl">
                  {NOMBRE_AREA[tipo]}
                </span>
                <span className="text-lg font-medium text-tinta-suave tabular-nums">
                  {c.esperando} esperando · {c.en_proceso} en proceso
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
