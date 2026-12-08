// Tarjeta de un auto en la grilla del showroom (estética Ejemplo.png):
// tarjeta clara con sombra suave, botón redondo amarillo suave a la derecha,
// últimos dígitos de la matrícula y conos de colores abajo.
import type { Vehiculo } from "../types";
import { COLOR_AREA, autoTerminado, ultimosDigitos } from "../dominio";
import { PASTILLA_LISTO, RESALTE_LISTO, TARJETA } from "../tema";
import { Cono } from "./Cono";
import { Flecha } from "./Flecha";

interface Props {
  vehiculo: Vehiculo;
  onSeleccionar: (v: Vehiculo) => void;
}

export function TarjetaVehiculo({ vehiculo, onSeleccionar }: Props) {
  const terminado = autoTerminado(vehiculo);

  return (
    <button
      type="button"
      onClick={() => onSeleccionar(vehiculo)}
      className={`group animate-aparecer flex flex-col gap-3 p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(14,14,14,0.1)] active:scale-[0.98] sm:gap-4 sm:p-7 ${TARJETA} ${
        terminado ? RESALTE_LISTO : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xl leading-tight font-black break-words text-tinta sm:text-3xl 2xl:text-4xl">
            {vehiculo.marca} {vehiculo.modelo}
          </p>
          <p className="mt-1 text-lg font-bold text-tinta/75 sm:text-xl 2xl:text-2xl">
            {vehiculo.color}
          </p>
        </div>

        {/* Botón redondo amarillo suave con flecha, como en Ejemplo.png. */}
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marca-suave text-tinta transition group-hover:translate-x-0.5 group-hover:bg-marca sm:h-12 sm:w-12"
        >
          <Flecha direccion="derecha" className="h-5 w-5 sm:h-6 sm:w-6" />
        </span>
      </div>

      {/* Nunca la matrícula entera: solo los últimos dígitos. */}
      <p className="text-lg tracking-widest text-tinta-suave tabular-nums sm:text-xl 2xl:text-2xl">
        …{ultimosDigitos(vehiculo.matricula)}
      </p>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2 sm:gap-4">
        <div className="flex flex-wrap items-end gap-3 sm:gap-4">
          {vehiculo.servicios.map((s) => (
            <Cono
              key={s.id}
              color={COLOR_AREA[s.tipo]}
              estado={s.estado}
              className="h-11 w-11 shrink-0 sm:h-14 sm:w-14 2xl:h-16 2xl:w-16"
            />
          ))}
        </div>
        {terminado && (
          <span
            className={`${PASTILLA_LISTO} px-4 py-1 text-base sm:px-5 sm:py-2 sm:text-xl`}
          >
            Listo
          </span>
        )}
      </div>
    </button>
  );
}
