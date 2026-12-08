import { NOMBRE_ESTADO } from "../dominio";
import type { EstadoServicio } from "../types";

const ESTADOS: EstadoServicio[] = ["esperando", "en_proceso", "terminado"];

const ACTIVO: Record<EstadoServicio, string> = {
  esperando: "border-tinta bg-arena text-tinta",
  en_proceso: "border-tinta bg-marca text-tinta",
  terminado: "border-listo bg-listo text-crema-alta",
};

interface Props {
  estado: EstadoServicio;
  onCambiar: (estado: EstadoServicio) => void;
  disabled: boolean;
  tamano?: "normal" | "grande";
}

export function BotonesEstado({
  estado,
  onCambiar,
  disabled,
  tamano = "normal",
}: Props) {
  const grande = tamano === "grande";
  const segmento = grande
    ? "min-h-14 text-base sm:text-lg xl:text-base 2xl:text-lg"
    : "min-h-12 text-[15px] sm:text-base";

  return (
    <div
      role="group"
      aria-label="Estado del servicio"
      className="grid grid-cols-3 gap-1.5"
    >
      {ESTADOS.map((e) => {
        const activo = e === estado;
        return (
          <button
            key={e}
            type="button"
            aria-pressed={activo}
            onClick={() => !activo && onCambiar(e)}
            disabled={disabled}
            className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg border-2 px-1 leading-tight font-semibold break-words transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60 ${segmento} ${
              activo
                ? ACTIVO[e]
                : "border-linea bg-crema-alta text-tinta hover:bg-arena/60"
            }`}
          >
            {activo && (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
              >
                <path
                  d="M5 12.5 L10 17 L19 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {NOMBRE_ESTADO[e]}
          </button>
        );
      })}
    </div>
  );
}
