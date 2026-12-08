// Ventana flotante de la consola de /admin (hoy: Configuración). Se abre
// encima de la lista de autos, con el fondo atenuado; se cierra con el botón
// "Cerrar" de la barra de título, con Escape o tocando afuera. En el celular
// ocupa toda la pantalla. Foco: entra al botón Cerrar, queda atrapado adentro
// mientras está abierta y vuelve a donde estaba al cerrar.
import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

const FOCALIZABLES =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function ConsolaVentana({ titulo, onCerrar, children }: Props) {
  const idTitulo = useId();
  const caja = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  // Siempre la última función, sin volver a montar el efecto.
  const alCerrar = useRef(onCerrar);
  useEffect(() => {
    alCerrar.current = onCerrar;
  });

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    cerrar.current?.focus();
    // Sin scroll de la página de atrás mientras la ventana está abierta.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function teclado(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        alCerrar.current();
        return;
      }
      if (e.key !== "Tab" || !caja.current) return;
      const items = Array.from(
        caja.current.querySelectorAll<HTMLElement>(FOCALIZABLES),
      );
      if (items.length === 0) return;
      const primero = items[0];
      const ultimo = items[items.length - 1];
      const activo = document.activeElement;
      if (
        e.shiftKey &&
        (activo === primero || !caja.current.contains(activo))
      ) {
        e.preventDefault();
        ultimo.focus();
      } else if (
        !e.shiftKey &&
        (activo === ultimo || !caja.current.contains(activo))
      ) {
        e.preventDefault();
        primero.focus();
      }
    }
    document.addEventListener("keydown", teclado);
    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = overflow;
      if (previo && document.contains(previo)) previo.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-20 flex items-stretch justify-center bg-tinta/70 sm:items-center sm:p-6"
      onClick={onCerrar}
    >
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-5xl flex-col overflow-hidden bg-crema text-tinta shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl sm:border sm:border-linea"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-linea bg-crema-alta px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-6 w-1.5 shrink-0 rounded-full bg-marca"
            />
            <h2 id={idTitulo} className="text-xl font-black tracking-tight">
              {titulo}
            </h2>
          </div>
          <button
            ref={cerrar}
            type="button"
            onClick={onCerrar}
            className="con-foco inline-flex min-h-11 items-center gap-2 rounded-2xl border border-linea bg-crema px-4 text-base font-bold text-tinta transition hover:bg-arena"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
            Cerrar
          </button>
        </div>
        <div className="tema-consola fondo-claro min-h-0 flex-1 overflow-y-auto p-4 text-tinta sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
