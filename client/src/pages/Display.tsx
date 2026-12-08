import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import type { Vehiculo } from "../types";
import { obtenerFrases, obtenerVehiculos } from "../api";
import { AVISO, BOTON_OSCURO, TEXTO_VACIO } from "../tema";
import { TarjetaVehiculo } from "../components/TarjetaVehiculo";
import { DetalleVehiculo } from "../components/DetalleVehiculo";
import { Bienvenida } from "../components/Bienvenida";
import { CabeceraCurva } from "../components/CabeceraCurva";
import { AnuncioListo } from "../components/AnuncioListo";
import { useAnunciosListo } from "../useAnunciosListo";
import { TituloSeccion } from "../components/TituloSeccion";

// Cada cuánto vuelve a pedir los datos. Hace falta para que un auto terminado
// desaparezca solo en una pantalla que nunca se recarga a mano.
const MS_REFRESCO = 30_000;

const MS_INACTIVIDAD = 60_000;

export function Display() {
  const [seleccionado, setSeleccionado] = useState<Vehiculo | null>(null);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sinConexion, setSinConexion] = useState(false);
  const [bienvenida, setBienvenida] = useState(true);
  const [frases, setFrases] = useState<string[]>([]);
  // Si ya llegaron datos alguna vez. En un ref para no re-disparar el efecto.
  const huboDatos = useRef(false);
  const { anuncio, registrar, descartar } = useAnunciosListo(bienvenida);

  function volverAInicio() {
    setSeleccionado(null);
    setBienvenida(true);
  }

  useEffect(() => {
    let vigente = true;

    async function cargar() {
      try {
        const datos = await obtenerVehiculos();
        if (!vigente) return;
        registrar(datos);
        setVehiculos(datos);
        setSinConexion(false);
        huboDatos.current = true;
      } catch (error) {
        console.error("No se pudieron traer los vehículos:", error);
        // Si ya había datos los dejamos en pantalla: en el showroom es mejor
        // mostrar algo apenas viejo que quedar en blanco por un corte de wifi.
        if (vigente) setSinConexion(true);
      } finally {
        if (vigente) setCargando(false);
      }
    }

    async function cargarFrases() {
      try {
        const lista = await obtenerFrases();
        if (vigente) setFrases(lista);
      } catch (error) {
        console.error("No se pudieron traer las frases:", error);
      }
    }

    cargar();
    cargarFrases();
    const id = setInterval(cargar, MS_REFRESCO);

    const socket = io();
    socket.on("vehiculos:cambio", cargar);
    socket.on("vehiculos:cambio", cargarFrases);
    socket.on("connect", cargar);
    socket.on("connect", cargarFrases);

    return () => {
      vigente = false;
      clearInterval(id);
      socket.disconnect();
    };
    // registrar es estable (useCallback sin dependencias): el efecto corre una vez.
  }, [registrar]);

  useEffect(() => {
    if (bienvenida) return;

    let timer: ReturnType<typeof setTimeout>;
    const reiniciar = () => {
      clearTimeout(timer);
      timer = setTimeout(volverAInicio, MS_INACTIVIDAD);
    };

    reiniciar();
    window.addEventListener("pointerdown", reiniciar);
    window.addEventListener("keydown", reiniciar);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reiniciar);
      window.removeEventListener("keydown", reiniciar);
    };
  }, [bienvenida]);

  if (bienvenida) {
    return (
      <Bienvenida
        onTocar={() => {
          descartar();
          setBienvenida(false);
        }}
        // Sin cápsula hasta tener datos (o si nunca llegaron por un corte),
        // para no anunciar "sin autos" sin saberlo.
        vehiculos={
          cargando || (sinConexion && vehiculos.length === 0) ? null : vehiculos
        }
        frases={frases}
        // El key reinicia la entrada y la barrita con cada auto de la cola.
        anuncio={
          anuncio ? <AnuncioListo key={anuncio.id} vehiculo={anuncio} /> : undefined
        }
      />
    );
  }

  return (
    <div className="min-h-full bg-crema text-tinta">
      <CabeceraCurva
        alto="compacta"
        conos
        acciones={
          <button
            type="button"
            onClick={volverAInicio}
            className={`${BOTON_OSCURO} min-h-11 px-4 py-2 text-base sm:px-5 sm:py-3 sm:text-xl`}
          >
            Inicio
          </button>
        }
      />

      <main className="px-4 pt-6 pb-10 sm:px-8 sm:pt-8 sm:pb-14 lg:px-12">
        {sinConexion && huboDatos.current && (
          <p
            className={`${AVISO} mb-5 px-4 py-3 text-lg sm:mb-6 sm:text-2xl`}
          >
            Sin conexión con el servidor — reintentando…
          </p>
        )}

        <TituloSeccion
          titulo="Autos en el taller"
          ayuda="Tocá tu auto para ver el estado."
        />

        {cargando ? (
          <p className={`${TEXTO_VACIO} p-10 text-2xl sm:p-16 sm:text-4xl`}>
            Cargando…
          </p>
        ) : vehiculos.length === 0 ? (
          <p className={`${TEXTO_VACIO} p-10 text-2xl sm:p-16 sm:text-4xl`}>
            {sinConexion
              ? "Sin conexión con el servidor — reintentando…"
              : "No hay autos en el taller."}
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 2xl:gap-7">
            {vehiculos.map((v) => (
              <TarjetaVehiculo
                key={v.id}
                vehiculo={v}
                onSeleccionar={setSeleccionado}
              />
            ))}
          </div>
        )}
      </main>

      {seleccionado && (
        <DetalleVehiculo
          vehiculo={seleccionado}
          onCerrar={() => setSeleccionado(null)}
        />
      )}
    </div>
  );
}
