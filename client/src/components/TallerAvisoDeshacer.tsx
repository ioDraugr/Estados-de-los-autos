// Aviso fijo abajo tras cada cambio de estado, con Deshacer grande. Lo
// reemplaza el siguiente cambio y se va solo a los pocos segundos.
import { useEffect, useState } from "react";

export interface AvisoDeshacer {
  clave: number;
  texto: string;
}

interface Props {
  aviso: AvisoDeshacer | null;
  ocupado: boolean;
  onDeshacer: () => void;
  onCerrar: () => void;
}

const MS_AVISO = 6000;

export function TallerAvisoDeshacer({
  aviso,
  ocupado,
  onDeshacer,
  onCerrar,
}: Props) {
  const clave = aviso?.clave;
  useEffect(() => {
    if (clave === undefined) return;
    const id = setTimeout(onCerrar, MS_AVISO);
    return () => clearTimeout(id);
  }, [clave, onCerrar]);

  // Mientras sale (fade) se sigue mostrando el último aviso.
  const [ultimo, setUltimo] = useState<AvisoDeshacer | null>(aviso);
  if (aviso && aviso !== ultimo) setUltimo(aviso);
  const saliendo = !aviso && ultimo !== null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-3 sm:px-6 sm:pb-4"
    >
      {ultimo && (
        <div
          key={ultimo.clave}
          onAnimationEnd={() => {
            if (saliendo) setUltimo(null);
          }}
          className={`${saliendo ? "con-anim-aviso-sale pointer-events-none" : "con-anim-aviso-entra pointer-events-auto"} flex w-full max-w-3xl items-center gap-3 rounded-3xl bg-tinta py-2.5 pr-2.5 pl-5 text-white shadow-2xl`}
        >
          <p className="min-w-0 flex-1 text-base leading-snug font-medium sm:text-lg">
            {ultimo.texto}
          </p>
          <button
            type="button"
            disabled={ocupado}
            onClick={onDeshacer}
            className="con-foco min-h-13 focus-visible:outline-marca! shrink-0 rounded-2xl bg-marca px-6 text-lg font-bold text-tinta transition hover:bg-[#e5b526] active:scale-95 disabled:opacity-50"
          >
            Deshacer
          </button>
        </div>
      )}
    </div>
  );
}
