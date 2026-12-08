// Barra para elegir período en /reportes: Semana / Mes, flechas y "Hoy".
import { TARJETA } from "../../tema";
import type { PeriodoReporte } from "../../types";

interface Props {
  periodo: PeriodoReporte;
  onPeriodo: (periodo: PeriodoReporte) => void;
  etiqueta: string | null;
  onAnterior: () => void;
  onSiguiente: () => void;
  onHoy: () => void;
  puedeAnterior: boolean;
  puedeSiguiente: boolean;
  puedeHoy: boolean;
}

const OPCIONES: { valor: PeriodoReporte; texto: string }[] = [
  { valor: "semana", texto: "Semana" },
  { valor: "mes", texto: "Mes" },
];

const BOTON =
  "con-foco inline-flex h-12 shrink-0 items-center justify-center rounded-2xl border border-linea bg-crema text-base font-bold text-tinta transition hover:bg-arena active:scale-95 disabled:opacity-40 disabled:hover:bg-crema";

export function SelectorPeriodo({
  periodo,
  onPeriodo,
  etiqueta,
  onAnterior,
  onSiguiente,
  onHoy,
  puedeAnterior,
  puedeSiguiente,
  puedeHoy,
}: Props) {
  return (
    <div
      className={`${TARJETA} flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:gap-6`}
    >
      <div
        role="group"
        aria-label="Período"
        className="flex shrink-0 gap-1 rounded-2xl border border-linea bg-crema p-1"
      >
        {OPCIONES.map(({ valor, texto }) => {
          const elegido = valor === periodo;
          return (
            <button
              key={valor}
              type="button"
              aria-pressed={elegido}
              onClick={() => onPeriodo(valor)}
              className={`con-foco h-11 flex-1 rounded-xl px-7 text-base font-bold transition lg:flex-none ${
                elegido
                  ? "bg-marca text-tinta shadow-sm"
                  : "text-tinta-suave hover:bg-arena hover:text-tinta"
              }`}
            >
              {texto}
            </button>
          );
        })}
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          onClick={onAnterior}
          disabled={!puedeAnterior}
          aria-label="Período anterior"
          className={`${BOTON} w-12 text-2xl leading-none`}
        >
          ‹
        </button>
        <p
          aria-live="polite"
          className="min-w-0 flex-1 text-center text-base font-bold text-tinta sm:text-lg"
        >
          {etiqueta ?? "…"}
        </p>
        <button
          type="button"
          onClick={onSiguiente}
          disabled={!puedeSiguiente}
          aria-label="Período siguiente"
          className={`${BOTON} w-12 text-2xl leading-none`}
        >
          ›
        </button>
        <button
          type="button"
          onClick={onHoy}
          disabled={!puedeHoy}
          className={`${BOTON} px-5`}
        >
          Hoy
        </button>
      </div>
    </div>
  );
}
