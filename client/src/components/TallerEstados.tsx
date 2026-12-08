// Selector de los tres estados de un servicio para /taller (General): alto
// táctil de 56px, estética crema + oro + verde.
import type { EstadoServicio } from "../types";

interface Props {
  estado: EstadoServicio;
  disabled: boolean;
  etiqueta: string;
  onCambiar: (estado: EstadoServicio) => void;
}

const OPCIONES: { estado: EstadoServicio; texto: string; activa: string }[] = [
  {
    estado: "esperando",
    texto: "Esperando",
    activa: "bg-tinta text-white shadow-sm",
  },
  {
    estado: "en_proceso",
    texto: "En proceso",
    activa: "bg-marca text-tinta shadow-sm",
  },
  {
    estado: "terminado",
    texto: "Terminado",
    activa: "bg-listo text-white shadow-sm",
  },
];

export function TallerEstados({
  estado,
  disabled,
  etiqueta,
  onCambiar,
}: Props) {
  return (
    <div
      role="group"
      aria-label={`Estado de ${etiqueta}`}
      className="grid grid-cols-3 gap-1.5 rounded-2xl border border-linea bg-crema p-1.5"
    >
      {OPCIONES.map(({ estado: e, texto, activa }) => {
        const activo = e === estado;
        return (
          <button
            key={e}
            type="button"
            aria-pressed={activo}
            aria-label={`${texto}: ${etiqueta}`}
            disabled={disabled}
            onClick={() => {
              if (!activo) onCambiar(e);
            }}
            className={`con-foco flex min-h-14 items-center justify-center gap-1.5 rounded-xl px-1 text-[15px] font-bold transition disabled:opacity-60 sm:text-base ${
              activo
                ? activa
                : "text-tinta-suave hover:bg-arena hover:text-tinta"
            }`}
          >
            {activo && <span aria-hidden="true">✓</span>}
            {texto}
          </button>
        );
      })}
    </div>
  );
}
