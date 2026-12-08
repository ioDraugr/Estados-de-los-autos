// "Autos que más tardaron" en el período: marca, modelo, color, últimos
// dígitos de la matrícula, conos de áreas y duración total.
import { COLOR_AREA, NOMBRE_AREA, formatearDuracion } from "../../dominio";
import type { AutoLento } from "../../types";
import { Cono } from "../Cono";
import { PanelReporte } from "./PanelReporte";

interface Props {
  autos: AutoLento[];
}

export function AutosLentos({ autos }: Props) {
  return (
    <PanelReporte
      titulo="Autos que más tardaron"
      ayuda="Desde que entraron hasta que terminaron todos sus servicios."
    >
      {autos.length === 0 ? (
        <p className="py-6 text-center text-lg text-tinta-suave">
          Ningún auto terminó todos sus servicios en este período.
        </p>
      ) : (
        <ol className="flex flex-col">
          {autos.map((auto, i) => (
            <li
              key={auto.id}
              className="flex items-start gap-3 border-t border-linea py-4 first:border-t-0 first:pt-0 last:pb-0 sm:gap-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marca-suave text-xs font-black text-tinta tabular-nums">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span className="text-lg font-bold text-tinta">
                    {auto.marca} {auto.modelo} {auto.color}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-linea bg-arena px-2.5 py-0.5 text-sm font-bold text-tinta tabular-nums">
                    <span aria-hidden="true" className="text-tinta-suave">
                      ••
                    </span>
                    {auto.ultimosDigitos}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {auto.tipos.map((tipo) => (
                    <span
                      key={tipo}
                      className="inline-flex items-center gap-1.5 rounded-full border border-linea bg-crema px-2.5 py-0.5 text-xs font-bold text-tinta"
                    >
                      <Cono
                        color={COLOR_AREA[tipo]}
                        estado="esperando"
                        className="h-4 w-4 shrink-0"
                      />
                      {NOMBRE_AREA[tipo]}
                    </span>
                  ))}
                </div>
              </div>
              <span className="shrink-0 pt-0.5 text-right text-xl font-black text-tinta tabular-nums">
                {formatearDuracion(auto.minutos)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </PanelReporte>
  );
}
