// Tablero de /taller: tres columnas por estado en pantallas anchas (lg+) y, en
// tablet vertical o celular, pestañas con contadores que muestran una columna.
import { useState } from "react";
import { NOMBRE_AREA, NOMBRE_ESTADO } from "../dominio";
import { TARJETA } from "../tema";
import { propsEntrada, useEntradaInicial } from "./useEntradaInicial";
import type { EstadoServicio, TipoServicio } from "../types";
import { TallerTrabajo } from "./TallerTrabajo";
import {
  ESTADOS_TABLERO,
  pestanaInicial,
  type Tablero,
  type Toque,
  type Trabajo,
} from "./tallerTablero";

interface Props {
  tablero: Tablero;
  area: TipoServicio;
  toque: Toque | null;
  ocupado: boolean;
  onCambiar: (trabajo: Trabajo, estado: EstadoServicio) => void;
}

const TEXTO_VACIO: Record<EstadoServicio, string> = {
  esperando: "No hay trabajos esperando",
  en_proceso: "Nada en proceso",
  terminado: "Todavía no hay trabajos terminados",
};

export function TallerTablero({
  tablero,
  area,
  toque,
  ocupado,
  onCambiar,
}: Props) {
  const [elegida, setElegida] = useState<EstadoServicio | null>(null);
  const activa = elegida ?? pestanaInicial(tablero);
  const entrada = useEntradaInicial();
  const total = ESTADOS_TABLERO.reduce((n, e) => n + tablero[e].length, 0);

  if (total === 0) {
    return (
      <p className={`${TARJETA} p-10 text-center text-xl text-tinta-suave`}>
        No hay trabajos de {NOMBRE_AREA[area]}.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="Estado de los trabajos"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-linea bg-crema-alta p-1.5 shadow-[0_2px_10px_rgba(14,14,14,0.05)] lg:hidden"
      >
        {ESTADOS_TABLERO.map((e) => {
          const on = e === activa;
          return (
            <button
              key={e}
              type="button"
              aria-pressed={on}
              onClick={() => setElegida(e)}
              className={`con-foco flex min-h-14 flex-col items-center justify-center rounded-xl px-1 transition ${
                on
                  ? "bg-marca text-tinta shadow-sm"
                  : "text-tinta-suave hover:bg-arena hover:text-tinta"
              }`}
            >
              <span className="text-[15px] leading-tight font-bold sm:text-base">
                {NOMBRE_ESTADO[e]}
              </span>
              <span className="text-lg leading-tight font-black tabular-nums">
                {tablero[e].length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {ESTADOS_TABLERO.map((e) => (
          <section
            key={e}
            aria-label={NOMBRE_ESTADO[e]}
            className={`min-w-0 flex-col gap-3.5 lg:flex ${
              e === activa ? "flex" : "hidden"
            }`}
          >
            <h2 className="hidden items-center justify-between border-b border-linea pb-2.5 lg:flex">
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-5 w-1.5 rounded-full bg-marca"
                />
                <span className="text-base font-black text-tinta">
                  {NOMBRE_ESTADO[e]}
                </span>
              </span>
              <span className="rounded-full bg-arena px-3 py-0.5 text-base font-black text-tinta tabular-nums">
                {tablero[e].length}
              </span>
            </h2>
            {tablero[e].length === 0 ? (
              <p className="rounded-3xl border-2 border-dashed border-linea bg-crema-alta/60 p-8 text-center text-lg text-tinta-suave">
                {TEXTO_VACIO[e]}
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {tablero[e].map((t, i) => (
                  <TallerTrabajo
                    key={t.servicio.id}
                    trabajo={t}
                    entrada={propsEntrada(entrada, i)}
                    destello={
                      toque?.servicioId === t.servicio.id ? toque.clave : 0
                    }
                    ocupado={ocupado}
                    onCambiar={onCambiar}
                  />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
