// Modal de detalle de un auto en /display: estética crema clásica con conos,
// pastillas de estado de alto contraste y barra de progreso en 3 tramos.
import type { EstadoServicio, Vehiculo } from "../types";
import {
  COLOR_AREA,
  ESTILO_ESTADO,
  NOMBRE_AREA,
  NOMBRE_ESTADO,
  autoTerminado,
  ultimosDigitos,
} from "../dominio";
import { BOTON_SUAVE, PASTILLA_LISTO } from "../tema";
import { Cono } from "./Cono";

const TRAMOS: Record<EstadoServicio, number> = {
  esperando: 1,
  en_proceso: 2,
  terminado: 3,
};

const TRAMO_LLENO: Record<EstadoServicio, string> = {
  esperando: "bg-tinta/30",
  en_proceso: "bg-marca",
  terminado: "bg-listo",
};

interface Props {
  vehiculo: Vehiculo;
  onCerrar: () => void;
}

export function DetalleVehiculo({ vehiculo, onCerrar }: Props) {
  const terminado = autoTerminado(vehiculo);

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-tinta/75 p-3 sm:p-4"
      onClick={onCerrar}
    >
      <div
        className="animate-hoja flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-3xl border border-linea bg-crema p-5 shadow-2xl sm:p-8 tv:max-w-3xl tv:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-2xl font-black break-words text-tinta sm:text-4xl tv:text-5xl">
              {vehiculo.marca} {vehiculo.modelo}
            </p>
            <p className="mt-1 text-lg text-tinta-suave sm:text-2xl tv:text-3xl">
              {vehiculo.color} · …{ultimosDigitos(vehiculo.matricula)}
            </p>
          </div>
          {terminado && (
            <span
              className={`${PASTILLA_LISTO} px-3.5 py-1 text-base sm:px-5 sm:py-2 sm:text-2xl`}
            >
              Listo
            </span>
          )}
        </div>

        <ul className="mt-5 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto sm:mt-7 sm:gap-4">
          {vehiculo.servicios.map((s) => (
            <li
              key={s.id}
              className="flex shrink-0 items-center gap-3 rounded-2xl border border-linea bg-crema-alta p-3.5 shadow-[0_2px_10px_rgba(14,14,14,0.04)] sm:gap-5 sm:p-5"
            >
              <Cono
                color={COLOR_AREA[s.tipo]}
                estado={s.estado}
                className="h-12 w-12 shrink-0 sm:h-16 sm:w-16"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xl font-bold text-tinta sm:text-3xl">
                    {NOMBRE_AREA[s.tipo]}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-3.5 py-1 text-sm font-bold sm:px-5 sm:py-1.5 sm:text-xl ${ESTILO_ESTADO[s.estado]}`}
                  >
                    {NOMBRE_ESTADO[s.estado]}
                  </span>
                </div>
                <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((tramo) => {
                    const lleno = tramo <= TRAMOS[s.estado];
                    const ultimo = tramo === TRAMOS[s.estado];
                    const llena = s.estado !== "esperando" ? "animate-llenar" : "";
                    const titila = s.estado === "en_proceso" && ultimo ? "animate-titilar" : "";
                    return (
                      <span
                        key={tramo}
                        className={`h-1.5 rounded-full sm:h-2 ${
                          lleno
                            ? `${llena} ${TRAMO_LLENO[s.estado]} ${titila}`
                            : "bg-linea"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onCerrar}
          className={`${BOTON_SUAVE} mt-5 w-full shrink-0 py-4 text-2xl sm:mt-7 sm:py-5 sm:text-3xl`}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
