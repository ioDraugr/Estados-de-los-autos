// Título de sección sobre fondo crema: barrita vertical amarilla de la marca a
// la izquierda y, opcional, una línea de ayuda debajo.
interface Props {
  titulo: string;
  ayuda?: string;
  // Mantenido por compatibilidad con llamadas anteriores.
  tono?: "claro" | "oscuro";
}

export function TituloSeccion({ titulo, ayuda }: Props) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-7 w-1.5 shrink-0 rounded-full bg-marca sm:h-9 sm:w-2"
        />
        <h2 className="text-2xl font-black tracking-tight text-tinta sm:text-3xl xl:text-4xl">
          {titulo}
        </h2>
      </div>
      {ayuda && (
        <p className="mt-1 pl-4 text-base text-tinta-suave sm:pl-5 sm:text-xl xl:text-2xl">
          {ayuda}
        </p>
      )}
    </div>
  );
}
