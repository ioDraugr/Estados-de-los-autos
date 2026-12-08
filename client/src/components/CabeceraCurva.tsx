// La parte oscura con la curva amplia y resplandor dorado hacia el fondo crema:
// le da la misma identidad a /display, /admin, /taller y /reportes.
// Arriba va el logo ML a la izquierda y, según la vista, la referencia de
// conos y/o las acciones a la derecha.
//
//   alto="hero"     → pantalla de bienvenida del showroom (con el rombo 3D).
//   alto="compacta" → cabecera curva baja para todas las vistas con contenido.
import type { ReactNode } from "react";
import { AREAS, COLOR_AREA, NOMBRE_AREA } from "../dominio";
import { Cono } from "./Cono";
import { LogoML } from "./LogoML";

interface Props {
  alto: "hero" | "compacta";
  // Referencia "cono = área" arriba a la derecha.
  conos?: boolean;
  // Botones propios de la vista (Inicio, + Nuevo auto, Salir…).
  acciones?: ReactNode;
  // Etiqueta opcional al lado del logo (ej. "Admin", "Taller", "Reportes").
  etiqueta?: string;
  // Contenido centrado del hero (emblema 3D, título, subtítulo, frase).
  children?: ReactNode;
  // Solo en el hero: cápsula del taller en vivo o anuncio de "listo".
  pie?: ReactNode;
  // Mantenido por compatibilidad; todas las vistas usan la cabecera curva oscura.
  tono?: "oscuro" | "claro";
}

export function CabeceraCurva({
  alto,
  conos,
  acciones,
  etiqueta,
  children,
  pie,
}: Props) {
  const hero = alto === "hero";

  return (
    <div
      className={`relative overflow-hidden bg-tinta text-white ${
        hero
          ? "curva flex min-h-[88dvh] flex-1 flex-col px-4 pt-4 pb-16 sm:px-8 sm:pt-6 sm:pb-24 bajo:pb-12"
          : "curva-baja px-4 pt-4 pb-10 sm:px-8 sm:pt-5 sm:pb-14 xl:pb-16"
      }`}
      style={{
        boxShadow:
          "inset 0 -42px 28px -32px rgba(238, 172, 28, 0.85), 0 8px 28px -14px rgba(242, 194, 48, 0.22)",
      }}
    >
      {/* Fila superior: logo (+ etiqueta opcional) a la izquierda, conos y acciones a la derecha. */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <LogoML className="h-10 w-auto shrink-0 sm:h-12 xl:h-14" />
          {etiqueta && (
            <>
              <span
                aria-hidden="true"
                className="h-5 w-px bg-white/20 sm:h-6"
              />
              <span className="text-sm font-bold tracking-[0.18em] text-marca uppercase sm:text-base">
                {etiqueta}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {conos && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6">
              {AREAS.map((tipo) => (
                <div key={tipo} className="flex items-center gap-2">
                  <Cono
                    color={COLOR_AREA[tipo]}
                    estado="esperando"
                    className="h-5 w-5 shrink-0 sm:h-7 sm:w-7 xl:h-8 xl:w-8"
                  />
                  <span className="text-sm font-medium text-white/90 sm:text-lg xl:text-xl">
                    {NOMBRE_AREA[tipo]}
                  </span>
                </div>
              ))}
            </div>
          )}
          {acciones && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {acciones}
            </div>
          )}
        </div>
      </div>

      {hero && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center pt-4 text-center bajo:pt-0">
          {children}
        </div>
      )}

      {hero && pie && (
        <div className="relative z-10 mt-4 flex justify-center sm:mt-6 bajo:mt-2">
          {pie}
        </div>
      )}
    </div>
  );
}
