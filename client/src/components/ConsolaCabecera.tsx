// Cabecera de /admin: cabecera oscura curva con resplandor dorado, logo ML,
// etiqueta y acciones globales (+ Nuevo auto, Configuración, Salir).
import { BOTON_OSCURO } from "../tema";
import { CabeceraCurva } from "./CabeceraCurva";

interface Props {
  ocupado: boolean;
  onNuevo: () => void;
  onConfiguracion: () => void;
  onSalir: () => void;
}

export function ConsolaCabecera({
  ocupado,
  onNuevo,
  onConfiguracion,
  onSalir,
}: Props) {
  return (
    <CabeceraCurva
      alto="compacta"
      etiqueta="Admin"
      acciones={
        <>
          <button
            type="button"
            onClick={onNuevo}
            disabled={ocupado}
            className="min-h-11 rounded-2xl bg-marca px-4 py-2 text-base font-bold text-tinta transition hover:bg-[#e5b526] active:scale-95 disabled:opacity-50 sm:px-5"
          >
            + Nuevo auto
          </button>
          <button
            type="button"
            onClick={onConfiguracion}
            aria-label="Configuración"
            className={`${BOTON_OSCURO} inline-flex min-h-11 w-11 items-center justify-center gap-2 px-0 text-base sm:w-auto sm:px-4`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
            >
              <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
              <circle cx="16" cy="6" r="2" />
              <circle cx="10" cy="12" r="2" />
              <circle cx="18" cy="18" r="2" />
            </svg>
            <span className="hidden sm:inline">Configuración</span>
          </button>
          <button
            type="button"
            onClick={onSalir}
            className={`${BOTON_OSCURO} min-h-11 px-4 py-2 text-base`}
          >
            Salir
          </button>
        </>
      }
    />
  );
}
