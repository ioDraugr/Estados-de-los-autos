// Tarjeta de un AUTO en /taller (modo General): estética crema con conos y
// selector de estado grande por servicio.
import type { CSSProperties } from "react";
import { COLOR_AREA, NOMBRE_AREA, autoTerminado } from "../dominio";
import { PASTILLA_LISTO, RESALTE_LISTO, TARJETA } from "../tema";
import type { EstadoServicio, Vehiculo } from "../types";
import { Cono } from "./Cono";
import { TallerEstados } from "./TallerEstados";
import type { Trabajo } from "./tallerTablero";

interface Props {
  vehiculo: Vehiculo;
  ocupado: boolean;
  onCambiar: (trabajo: Trabajo, estado: EstadoServicio) => void;
  entrada?: { className: string; style?: CSSProperties };
  destelloServicio?: { servicioId: number; clave: number } | null;
}

export function TallerAuto({
  vehiculo: v,
  ocupado,
  onCambiar,
  entrada,
  destelloServicio,
}: Props) {
  const auto = `${v.marca} ${v.modelo}`;
  const listo = autoTerminado(v);

  return (
    <li
      style={entrada?.style}
      className={`flex flex-col overflow-hidden ${TARJETA} ${listo ? RESALTE_LISTO : ""} ${entrada?.className ?? ""}`}
    >
      <div className="flex items-start justify-between gap-3 p-5">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-2xl leading-tight font-black tracking-tight break-words text-tinta">
            {auto}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="rounded-xl border border-linea bg-arena px-3 py-0.5 text-lg font-bold tracking-wider text-tinta tabular-nums">
              {v.matricula}
            </span>
            <span className="text-base font-medium text-tinta-suave">
              {v.color}
            </span>
          </div>
        </div>
        {listo && (
          <span className={`${PASTILLA_LISTO} px-3 py-1 text-xs`}>
            ✓ Listo
          </span>
        )}
      </div>

      <ul>
        {v.servicios.map((s) => {
          const area = NOMBRE_AREA[s.tipo];
          const toque = destelloServicio?.servicioId === s.id;
          return (
            <li
              key={s.id}
              className="relative flex flex-col gap-3 border-t border-linea p-5"
            >
              {toque && (
                <span
                  key={destelloServicio.clave}
                  className="con-anim-destello"
                />
              )}
              <div className="flex items-center gap-2.5">
                <Cono
                  color={COLOR_AREA[s.tipo]}
                  estado={s.estado}
                  className="h-8 w-8 shrink-0"
                />
                <span className="text-xl font-bold text-tinta">{area}</span>
              </div>
              <TallerEstados
                estado={s.estado}
                disabled={ocupado}
                etiqueta={`${area} de ${auto}`}
                onCambiar={(estado) =>
                  onCambiar({ vehiculo: v, servicio: s }, estado)
                }
              />
            </li>
          );
        })}
      </ul>
    </li>
  );
}
