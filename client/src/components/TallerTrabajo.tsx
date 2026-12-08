// Tarjeta de un trabajo en /taller (modo Por sector): estética crema con cono,
// acción principal grande (Iniciar / Terminar) y botón discreto para volver atrás.
import type { CSSProperties } from "react";
import { COLOR_AREA, NOMBRE_AREA, NOMBRE_ESTADO, autoTerminado } from "../dominio";
import {
  BOTON_MARCA,
  BOTON_SUAVE,
  PASTILLA_LISTO,
  RESALTE_LISTO,
  TARJETA,
} from "../tema";
import type { EstadoServicio } from "../types";
import { Cono } from "./Cono";
import { estadoAnterior, type Trabajo } from "./tallerTablero";

interface Props {
  trabajo: Trabajo;
  ocupado: boolean;
  onCambiar: (trabajo: Trabajo, estado: EstadoServicio) => void;
  entrada?: { className: string; style?: CSSProperties };
  destello?: number;
}

export function TallerTrabajo({
  trabajo,
  ocupado,
  onCambiar,
  entrada,
  destello = 0,
}: Props) {
  const { vehiculo: v, servicio: s } = trabajo;
  const area = NOMBRE_AREA[s.tipo];
  const auto = `${v.marca} ${v.modelo}`;
  const listo = s.estado === "terminado" && autoTerminado(v);
  const otros = v.servicios.filter((o) => o.id !== s.id);
  const atras = estadoAnterior(s.estado);

  return (
    <li
      style={entrada?.style}
      className={`relative flex flex-col gap-4 p-5 ${TARJETA} ${listo ? RESALTE_LISTO : ""} ${entrada?.className ?? ""}`}
    >
      {destello > 0 && <span key={destello} className="con-anim-destello" />}
      <div className="flex items-center gap-2.5">
        <Cono
          color={COLOR_AREA[s.tipo]}
          estado={s.estado}
          className="h-8 w-8 shrink-0"
        />
        <span className="min-w-0 flex-1 text-xl font-bold text-tinta">
          {area}
        </span>
        {listo && (
          <span className={`${PASTILLA_LISTO} px-3 py-1 text-xs`}>
            ✓ Listo
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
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

      {otros.length > 0 && (
        <ul
          aria-label="Otros servicios del auto"
          className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-linea pt-3"
        >
          {otros.map((o) => (
            <li
              key={o.id}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-tinta-suave"
            >
              <Cono
                color={COLOR_AREA[o.tipo]}
                estado={o.estado}
                className="h-4 w-4 shrink-0"
              />
              {NOMBRE_AREA[o.tipo]}: {NOMBRE_ESTADO[o.estado]}
            </li>
          ))}
        </ul>
      )}

      {s.estado === "esperando" && (
        <button
          type="button"
          disabled={ocupado}
          onClick={() => onCambiar(trabajo, "en_proceso")}
          aria-label={`Iniciar ${area} de ${auto}`}
          className={`${BOTON_MARCA} min-h-16 w-full text-xl`}
        >
          Iniciar
        </button>
      )}
      {s.estado === "en_proceso" && (
        <button
          type="button"
          disabled={ocupado}
          onClick={() => onCambiar(trabajo, "terminado")}
          aria-label={`Terminar ${area} de ${auto}`}
          className="con-foco min-h-16 w-full rounded-2xl bg-listo text-xl font-bold text-white transition hover:bg-[#166534] active:scale-[0.98] disabled:opacity-50"
        >
          Terminar
        </button>
      )}
      {s.estado === "terminado" && (
        <p className="text-base font-bold text-listo">
          ✓ {NOMBRE_ESTADO.terminado}
        </p>
      )}

      {atras && (
        <button
          type="button"
          disabled={ocupado}
          onClick={() => onCambiar(trabajo, atras)}
          aria-label={`Volver a ${NOMBRE_ESTADO[atras].toLowerCase()}: ${area} de ${auto}`}
          className={`${BOTON_SUAVE} self-start px-4 text-[15px] text-tinta-suave`}
        >
          Volver a {NOMBRE_ESTADO[atras].toLowerCase()}
        </button>
      )}
    </li>
  );
}
