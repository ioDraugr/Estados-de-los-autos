import { useCallback, useEffect, useRef, useState } from "react";
import type { Vehiculo } from "./types";
import { autoTerminado } from "./dominio";

// Cuánto dura cada anuncio en pantalla. Lo maneja un timer (no el fin de la
// animación de la barrita): con "reducir movimiento" la animación no corre y
// el anuncio igual tiene que durar lo mismo.
export const MS_ANUNCIO = 10_000;

export function useAnunciosListo(activo: boolean) {
  const [cola, setCola] = useState<Vehiculo[]>([]);
  const anterior = useRef<Map<number, boolean> | null>(null);
  // Si se está viendo la bienvenida; en un ref para leerlo desde registrar sin
  // que cambie la función (Display la usa dentro de su efecto de carga).
  const activoRef = useRef(activo);

  useEffect(() => {
    activoRef.current = activo;
  }, [activo]);

  const registrar = useCallback((vehiculos: Vehiculo[]) => {
    const antes = anterior.current;
    anterior.current = new Map(vehiculos.map((v) => [v.id, autoTerminado(v)]));

    const nuevos =
      antes && activoRef.current
        ? vehiculos.filter((v) => antes.get(v.id) === false && autoTerminado(v))
        : [];

    setCola((cola) => {
      const vigentes = cola.flatMap((enCola) => {
        const v = vehiculos.find((x) => x.id === enCola.id);
        return v && autoTerminado(v) ? [v] : [];
      });
      const sinRepetir = nuevos.filter(
        (v) => !vigentes.some((x) => x.id === v.id),
      );
      // Nada cambió: misma cola, así no se re-dibuja en cada poll.
      if (
        sinRepetir.length === 0 &&
        vigentes.length === cola.length &&
        vigentes.every((v, i) => v === cola[i])
      ) {
        return cola;
      }
      return [...vigentes, ...sinRepetir];
    });
  }, []);

  const descartar = useCallback(() => setCola([]), []);

  // El reloj del anuncio que se está mostrando. Depende solo del id: si llega
  // una lista nueva con el mismo auto adelante, no vuelve a arrancar.
  const actualId = cola[0]?.id;
  useEffect(() => {
    if (actualId === undefined) return;
    const timer = setTimeout(() => {
      setCola((cola) => (cola[0]?.id === actualId ? cola.slice(1) : cola));
    }, MS_ANUNCIO);
    return () => clearTimeout(timer);
  }, [actualId]);

  return { anuncio: cola[0] ?? null, registrar, descartar };
}
