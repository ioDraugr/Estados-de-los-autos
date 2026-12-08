// Pantalla de bienvenida del showroom (modo kiosko): cabecera oscura curva
// con resplandor dorado sobre el fondo crema, conservando el emblema ML 3D
// giratorio, las frases rotativas, la cápsula en vivo y el anuncio de "listo".
import type { ReactNode } from "react";
import type { Vehiculo } from "../types";
import { CabeceraCurva } from "./CabeceraCurva";
import { CapsulaTaller } from "./CapsulaTaller";
import { EmblemaML } from "./EmblemaML";
import { Flecha } from "./Flecha";
import { FraseRotativa } from "./FraseRotativa";

interface Props {
  onTocar: () => void;
  // La lista de /display; null mientras todavía no llegó.
  vehiculos: Vehiculo[] | null;
  // Frases de Configuración; vacía = no se muestra ninguna.
  frases: string[];
  // Aviso que, mientras venga, ocupa el lugar de la cápsula en el pie.
  anuncio?: ReactNode;
}

export function Bienvenida({ onTocar, vehiculos, frases, anuncio }: Props) {
  const pie =
    anuncio ?? (vehiculos ? <CapsulaTaller vehiculos={vehiculos} /> : null);

  return (
    <button
      type="button"
      onClick={onTocar}
      className="flex min-h-full w-full flex-col bg-crema pb-6 text-left sm:pb-10"
    >
      <CabeceraCurva alto="hero" conos pie={pie}>
        {/* Rombo giratorio animado 3D del inicio */}
        <EmblemaML />

        {/* "TALLER ML" entre dos líneas doradas, como en Ejemplo.png. */}
        <div
          className="animate-subir flex items-center gap-4 sm:gap-6"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="h-0.5 w-10 rounded-full bg-marca sm:w-16" />
          <p className="text-base font-bold tracking-[0.3em] text-marca uppercase sm:text-xl xl:text-2xl">
            Taller ML
          </p>
          <span className="h-0.5 w-10 rounded-full bg-marca sm:w-16" />
        </div>

        <h1
          className="animate-subir mt-2 text-5xl leading-[1.04] font-black tracking-tight text-balance text-white sm:mt-3 sm:text-7xl lg:text-8xl xl:text-9xl bajo:mt-1 bajo:text-5xl"
          style={{ animationDelay: "0.22s" }}
        >
          ¿Cómo va tu auto?
        </h1>

        <p
          className="animate-subir mt-2 text-xl text-white/60 sm:mt-3 sm:text-3xl lg:text-4xl bajo:mt-1 bajo:text-xl"
          style={{ animationDelay: "0.35s" }}
        >
          Tocá para ver el estado
        </p>

        <FraseRotativa frases={frases} />

        {/* Flecha dorada flotante invitando a tocar */}
        <Flecha
          direccion="abajo"
          className="animate-flotar mt-3 h-9 w-9 text-marca sm:mt-5 sm:h-12 sm:w-12 bajo:hidden"
        />
      </CabeceraCurva>
    </button>
  );
}
