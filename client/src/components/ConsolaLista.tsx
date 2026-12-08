// Lista de autos de /admin: tarjetas claras redondeadas con sombra suave,
// matrícula visible, conos de áreas y botón de avance rápido.
import { COLOR_AREA, NOMBRE_AREA, autoTerminado } from "../dominio";
import { PASTILLA_LISTO, TARJETA } from "../tema";
import type { EstadoServicio, Servicio, Vehiculo } from "../types";
import { ESTADO_CORTO, siguienteEstado } from "./consola";
import { Cono } from "./Cono";
import { Flecha } from "./Flecha";

interface Props {
  vehiculos: Vehiculo[];
  seleccionadoId: number | null;
  ocupado: boolean;
  onSeleccionar: (id: number) => void;
  onAvanzar: (servicio: Servicio, estado: EstadoServicio) => void;
}

export function ConsolaLista({
  vehiculos,
  seleccionadoId,
  ocupado,
  onSeleccionar,
  onAvanzar,
}: Props) {
  return (
    <ul className="flex flex-col gap-3">
      {vehiculos.map((v) => {
        const elegido = v.id === seleccionadoId;
        const listo = autoTerminado(v);
        const pendientes = v.servicios.filter((s) => s.estado !== "terminado");
        const unico = pendientes.length === 1 ? pendientes[0] : null;
        const proximo = unico ? siguienteEstado(unico.estado) : null;
        return (
          <li
            key={v.id}
            className={`flex items-stretch transition ${TARJETA} ${
              elegido
                ? "border-marca! ring-2 ring-marca/45"
                : "hover:shadow-[0_6px_20px_rgba(14,14,14,0.09)]"
            }`}
          >
            <button
              type="button"
              onClick={() => onSeleccionar(v.id)}
              aria-current={elegido ? "true" : undefined}
              className="con-foco flex min-h-[76px] min-w-0 flex-1 items-center gap-3 rounded-l-3xl px-4 py-3.5 text-left"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 truncate text-lg leading-tight font-black text-tinta">
                    {v.marca} {v.modelo}
                  </span>
                  {listo && (
                    <span className={`${PASTILLA_LISTO} px-2.5 py-0.5 text-xs`}>
                      ✓ Listo
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="rounded-xl border border-linea bg-arena px-2.5 py-0.5 text-sm font-bold tracking-wider text-tinta tabular-nums">
                    {v.matricula}
                  </span>
                  <span className="text-sm font-medium text-tinta-suave">
                    {v.color}
                  </span>
                </span>
                <span className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                  {v.servicios.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-tinta-suave"
                    >
                      <Cono
                        color={COLOR_AREA[s.tipo]}
                        estado={s.estado}
                        className="h-5 w-5 shrink-0"
                      />
                      <span className="sr-only">{NOMBRE_AREA[s.tipo]}: </span>
                      <span
                        className={
                          s.estado === "en_proceso"
                            ? "font-bold text-[#9a6b00]"
                            : s.estado === "terminado"
                              ? "font-bold text-listo"
                              : ""
                        }
                      >
                        {ESTADO_CORTO[s.estado]}
                      </span>
                    </span>
                  ))}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  elegido
                    ? "bg-marca text-tinta"
                    : "bg-marca-suave/70 text-tinta"
                }`}
              >
                <Flecha direccion="derecha" className="h-4 w-4" />
              </span>
            </button>

            {unico && proximo ? (
              <div className="flex items-center border-l border-linea px-2.5">
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => onAvanzar(unico, proximo)}
                  aria-label={`${NOMBRE_AREA[unico.tipo]} de ${v.marca} ${v.modelo}: pasar a ${ESTADO_CORTO[proximo].toLowerCase()}`}
                  className={`con-foco flex min-h-12 min-w-[104px] flex-col items-center justify-center rounded-2xl px-3 text-[15px] leading-tight font-bold transition active:scale-95 disabled:opacity-50 ${
                    proximo === "terminado"
                      ? "bg-listo text-white hover:bg-[#166534]"
                      : "bg-marca text-tinta hover:bg-[#e5b526]"
                  }`}
                >
                  {proximo === "terminado" ? "Terminar" : "Iniciar"}
                  <span className="text-[11px] font-semibold opacity-85">
                    {NOMBRE_AREA[unico.tipo]}
                  </span>
                </button>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
