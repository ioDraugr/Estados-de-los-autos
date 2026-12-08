// Tiempo promedio de cada servicio (de "en proceso" a "terminado"): una fila
// por área con su cono, barra proporcional, duración y cantidad de muestras.
import { COLOR_AREA, NOMBRE_AREA, formatearDuracion } from "../../dominio";
import type { TipoServicio } from "../../types";
import { Cono } from "../Cono";
import { PanelReporte } from "./PanelReporte";

interface Props {
  tiempos: {
    tipo: TipoServicio;
    minutosPromedio: number | null;
    muestras: number;
  }[];
}

export function TiemposPromedio({ tiempos }: Props) {
  const maximo = Math.max(0, ...tiempos.map((t) => t.minutosPromedio ?? 0));

  return (
    <PanelReporte
      titulo="Tiempo promedio por servicio"
      ayuda="Desde que pasa a “en proceso” hasta que queda terminado."
    >
      <ul className="flex flex-col gap-6">
        {tiempos.map(({ tipo, minutosPromedio, muestras }) => (
          <li key={tipo}>
            <div className="flex items-center gap-3">
              <Cono
                color={COLOR_AREA[tipo]}
                estado="esperando"
                className="h-7 w-7 shrink-0"
              />
              <span className="text-lg font-bold text-tinta">
                {NOMBRE_AREA[tipo]}
              </span>
              <span
                className={`ml-auto text-right tabular-nums ${
                  minutosPromedio === null
                    ? "text-base text-tinta-suave"
                    : "text-xl font-black text-tinta"
                }`}
              >
                {minutosPromedio === null
                  ? "Sin datos"
                  : formatearDuracion(minutosPromedio)}
              </span>
            </div>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-arena">
              {minutosPromedio !== null && maximo > 0 && (
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(4, (minutosPromedio / maximo) * 100)}%`,
                    backgroundColor: COLOR_AREA[tipo],
                  }}
                />
              )}
            </div>
            <p className="mt-1.5 text-sm text-tinta-suave">
              {muestras === 0
                ? "Ningún servicio con inicio y fin en el período."
                : `Promedio de ${muestras} ${muestras === 1 ? "servicio" : "servicios"}.`}
            </p>
          </li>
        ))}
      </ul>
    </PanelReporte>
  );
}
