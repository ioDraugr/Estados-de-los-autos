import type { EstadoServicio } from "../types";

interface Props {
  color: string;
  estado: EstadoServicio;
  className?: string;
}

export function Cono({ color, estado, className = "h-14 w-14" }: Props) {
  const atenuado = estado === "terminado";
  return (
    <svg
      viewBox="0 0 40 48"
      className={className}
      aria-hidden="true"
      style={{ opacity: atenuado ? 0.45 : 1 }}
    >
      <path d="M18.9 6.7 Q20 3 21.1 6.7 L31 40 L9 40 Z" fill={color} />
      <path d="M15.54 18 L24.46 18 L26.54 25 L13.46 25 Z" fill="#FFFFFF" />
      <path d="M11.97 30 L28.03 30 L29.81 36 L10.19 36 Z" fill="#FFFFFF" />
      <rect x="4" y="40" width="32" height="5" rx="2.5" fill={color} />
    </svg>
  );
}
