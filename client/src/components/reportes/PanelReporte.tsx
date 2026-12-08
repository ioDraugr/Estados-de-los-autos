// Panel claro de /reportes: tarjeta redondeada con sombra suave y barrita
// dorada en el encabezado.
import type { ReactNode } from "react";
import { TARJETA } from "../../tema";

interface Props {
  titulo: string;
  ayuda?: string;
  children: ReactNode;
}

export function PanelReporte({ titulo, ayuda, children }: Props) {
  return (
    <section className={TARJETA}>
      <header className="border-b border-linea px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-5 w-1.5 shrink-0 rounded-full bg-marca"
          />
          <h3 className="text-lg font-black tracking-tight text-tinta">
            {titulo}
          </h3>
        </div>
        {ayuda && (
          <p className="mt-0.5 pl-4 text-sm text-tinta-suave">{ayuda}</p>
        )}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
