// Cabecera de /taller: cabecera oscura curva con resplandor dorado, logo ML,
// indicador de conexión en vivo y botones Cambiar modo / Salir.
import { BOTON_OSCURO } from "../tema";
import { CabeceraCurva } from "./CabeceraCurva";

interface Props {
  enVivo: boolean;
  onSalir: () => void;
  onCambiarModo?: () => void;
}

export function TallerCabecera({ enVivo, onSalir, onCambiarModo }: Props) {
  return (
    <CabeceraCurva
      alto="compacta"
      etiqueta="Taller"
      acciones={
        <>
          <p
            role="status"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 text-sm font-semibold text-white/90"
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                enVivo ? "bg-listo-claro" : "bg-red-400"
              }`}
            />
            <span className={enVivo ? "hidden sm:inline" : "text-red-200"}>
              {enVivo ? "En vivo" : "Sin conexión — reintentando…"}
            </span>
          </p>
          {onCambiarModo && (
            <button
              type="button"
              onClick={onCambiarModo}
              aria-label="Cambiar modo"
              className={`${BOTON_OSCURO} min-h-11 px-4 py-2 text-base`}
            >
              <span className="sm:hidden">Modo</span>
              <span className="hidden sm:inline">Cambiar modo</span>
            </button>
          )}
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
