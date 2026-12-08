// Detalle del auto elegido en /admin: datos completos, servicios con conos y
// selector de estado, agregar/quitar servicios, Editar y Retirar.
import {
  AREAS,
  COLOR_AREA,
  ESTILO_ESTADO,
  NOMBRE_AREA,
  NOMBRE_ESTADO,
  autoTerminado,
  celularLocal,
} from "../dominio";
import {
  BOTON_PELIGRO,
  BOTON_SUAVE,
  PASTILLA_LISTO,
  TARJETA,
} from "../tema";
import type {
  EstadoServicio,
  Servicio,
  TipoServicio,
  Vehiculo,
} from "../types";
import { Cono } from "./Cono";
import { ConsolaEstados } from "./ConsolaEstados";

interface Props {
  vehiculo: Vehiculo;
  ocupado: boolean;
  onVolver: () => void;
  onCambiarEstado: (servicioId: number, estado: EstadoServicio) => void;
  onAgregarServicio: (vehiculoId: number, tipo: TipoServicio) => void;
  onQuitarServicio: (servicio: Servicio) => void;
  onEditar: (vehiculo: Vehiculo) => void;
  onRetirar: (vehiculo: Vehiculo) => void;
}

const SECCION = "text-xs font-bold tracking-wider text-tinta-suave uppercase";

export function ConsolaDetalle({
  vehiculo,
  ocupado,
  onVolver,
  onCambiarEstado,
  onAgregarServicio,
  onQuitarServicio,
  onEditar,
  onRetirar,
}: Props) {
  const listo = autoTerminado(vehiculo);
  const soloUno = vehiculo.servicios.length <= 1;
  const tiene = new Set(vehiculo.servicios.map((s) => s.tipo));
  const faltantes = AREAS.filter((t) => !tiene.has(t));

  return (
    <article className="flex min-h-full flex-col gap-6 p-4 sm:p-6">
      <button
        type="button"
        onClick={onVolver}
        className={`${BOTON_SUAVE} flex items-center gap-2 self-start px-4 text-base lg:hidden`}
      >
        <span aria-hidden="true">←</span> Volver a la lista
      </button>

      <header className={`${TARJETA} p-5 sm:p-6`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="h-8 w-1.5 shrink-0 rounded-full bg-marca"
            />
            <h2 className="min-w-0 text-3xl leading-tight font-black tracking-tight break-words text-tinta sm:text-4xl">
              {vehiculo.marca} {vehiculo.modelo}
            </h2>
          </div>
          {listo && (
            <span className={`${PASTILLA_LISTO} px-3.5 py-1 text-sm`}>
              ✓ Listo
            </span>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3">
          <div>
            <dt className={SECCION}>Color</dt>
            <dd className="mt-1 text-lg font-bold text-tinta">
              {vehiculo.color}
            </dd>
          </div>
          <div>
            <dt className={SECCION}>Matrícula</dt>
            <dd className="mt-1">
              <span className="inline-block rounded-xl border border-linea bg-arena px-3 py-0.5 text-lg font-bold tracking-wider text-tinta tabular-nums">
                {vehiculo.matricula}
              </span>
            </dd>
          </div>
          {vehiculo.telefono && (
            <div>
              <dt className={SECCION}>WhatsApp</dt>
              <dd className="mt-1 text-lg font-bold text-tinta tabular-nums">
                {celularLocal(vehiculo.telefono)}
              </dd>
            </div>
          )}
        </dl>
      </header>

      <section aria-label="Servicios">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-5 w-1.5 shrink-0 rounded-full bg-marca"
          />
          <h3 className="text-base font-black text-tinta">Servicios</h3>
        </div>
        <ul className="mt-3 flex flex-col gap-3">
          {vehiculo.servicios.map((s) => (
            <li key={s.id} className={`${TARJETA} p-4 sm:p-5`}>
              <div className="mb-3 flex items-center gap-3">
                <Cono
                  color={COLOR_AREA[s.tipo]}
                  estado={s.estado}
                  className="h-10 w-10 shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-tight font-bold text-tinta">
                    {NOMBRE_AREA[s.tipo]}
                  </span>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${ESTILO_ESTADO[s.estado]}`}
                  >
                    {NOMBRE_ESTADO[s.estado]}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onQuitarServicio(s)}
                  disabled={ocupado || soloUno}
                  title={soloUno ? "Si terminó, retirá el auto" : undefined}
                  className={`${BOTON_SUAVE} shrink-0 px-4 text-sm disabled:opacity-40`}
                >
                  Quitar servicio
                </button>
              </div>
              <ConsolaEstados
                estado={s.estado}
                disabled={ocupado}
                etiquetaServicio={NOMBRE_AREA[s.tipo]}
                onCambiar={(e) => onCambiarEstado(s.id, e)}
              />
            </li>
          ))}
        </ul>

        {faltantes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {faltantes.map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => onAgregarServicio(vehiculo.id, tipo)}
                disabled={ocupado}
                className="con-foco inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-dashed border-linea bg-crema-alta px-4 text-[15px] font-bold text-tinta transition hover:border-marca hover:bg-arena disabled:opacity-40"
              >
                <Cono
                  color={COLOR_AREA[tipo]}
                  estado="esperando"
                  className="h-5 w-5 shrink-0"
                />
                + {NOMBRE_AREA[tipo]}
              </button>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-auto flex items-center gap-3 border-t border-linea pt-5">
        <button
          type="button"
          onClick={() => onEditar(vehiculo)}
          disabled={ocupado}
          className={`${BOTON_SUAVE} px-6 text-base`}
        >
          Editar
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => onRetirar(vehiculo)}
          disabled={ocupado}
          className={`${BOTON_PELIGRO} px-6 text-base`}
        >
          Retirar auto
        </button>
      </footer>
    </article>
  );
}
