// Formulario de auto, en modal. Sirve para el alta (elige los servicios
// iniciales) y para editar los datos de un auto ya cargado (sin tocar sus
// servicios: eso se hace desde la tarjeta). Sin <form> submit: onClick/onChange.
// El celular es opcional: si se carga, el server lo valida (un error vuelve como
// mensaje en /admin, igual que los demás datos). Abajo, el interruptor "Acepta
// recibir mensajes por WhatsApp" (post-venta): en el alta arranca prendido; al
// editar muestra lo guardado.
// Se ve como una hoja oscura (tema de la consola de /admin, solo se usa ahí)
// sobre la lista oscurecida: los campos con etiqueta visible arriba y borde
// propio (la etiqueta larga del celular entra en el celular y en la tablet) y
// los servicios con un interruptor cada uno.
import { useState } from "react";
import type { DatosVehiculo } from "../api";
import { AREAS, COLOR_AREA, NOMBRE_AREA, celularLocal } from "../dominio";
import { AVISO_ERROR, BOTON_MARCA, BOTON_SUAVE } from "../tema";
import type { TipoServicio, Vehiculo } from "../types";
import { Cono } from "./Cono";

// Grupo claro redondeado con borde suave.
const GRUPO = "overflow-hidden rounded-2xl border border-linea bg-crema-alta";

// Interruptor (solo el dibujo): verde con la perilla a la derecha si está
// prendido; gris con la perilla a la izquierda si no. Va dentro de un
// <button role="switch"> que ocupa toda la fila.
function Pista({ prendido }: { prendido: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors ${
        prendido
          ? "border-listo bg-listo"
          : "border-linea bg-arena"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full transition-transform ${
          prendido ? "translate-x-6 bg-white" : "bg-tinta-suave"
        }`}
      />
    </span>
  );
}

interface Props {
  modo: "alta" | "edicion";
  // Al editar llega el auto tal como lo manda la API (telefono puede ser null).
  inicial?: Pick<
    Vehiculo,
    "marca" | "modelo" | "color" | "matricula" | "telefono" | "acepta_whatsapp"
  >;
  guardando: boolean;
  // Mensaje del server si no se pudo guardar (ej. celular mal escrito). Se
  // muestra dentro del modal: el aviso de la página queda tapado por el fondo.
  error?: string | null;
  onGuardar: (datos: DatosVehiculo, servicios: TipoServicio[]) => void;
  onCancelar: () => void;
}

export function FormVehiculo({
  modo,
  inicial,
  guardando,
  error,
  onGuardar,
  onCancelar,
}: Props) {
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [modelo, setModelo] = useState(inicial?.modelo ?? "");
  const [color, setColor] = useState(inicial?.color ?? "");
  const [matricula, setMatricula] = useState(inicial?.matricula ?? "");
  const [telefono, setTelefono] = useState(
    inicial?.telefono ? celularLocal(inicial.telefono) : "",
  );
  const [servicios, setServicios] = useState<TipoServicio[]>([]);

  const esAlta = modo === "alta";
  // Alta: prendido (lo habitual es que acepte). Edición: lo guardado.
  const [aceptaWhatsapp, setAceptaWhatsapp] = useState(
    esAlta ? true : (inicial?.acepta_whatsapp ?? false),
  );
  // El celular no cuenta: es opcional.
  const datosCompletos =
    marca.trim() && modelo.trim() && color.trim() && matricula.trim();
  // En alta hace falta al menos un servicio; en edición no se tocan.
  const listo = datosCompletos && (!esAlta || servicios.length > 0);

  function alternarServicio(tipo: TipoServicio) {
    setServicios((prev) =>
      prev.includes(tipo) ? prev.filter((t) => t !== tipo) : [...prev, tipo],
    );
  }

  function guardar() {
    if (!listo || guardando) return;
    onGuardar(
      {
        marca,
        modelo,
        color,
        matricula,
        telefono,
        acepta_whatsapp: aceptaWhatsapp,
      },
      servicios,
    );
  }

  return (
    // El fondo oscurece la lista (sin desenfoque); tocarlo cancela.
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-tinta/75 p-3 sm:p-4"
      onClick={onCancelar}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-y-auto rounded-3xl border border-linea bg-crema p-5 text-tinta shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-8 w-1.5 shrink-0 rounded-full bg-marca"
          />
          <h2 className="text-3xl leading-tight font-black tracking-tight text-tinta sm:text-4xl">
            {esAlta ? "Nuevo auto" : "Editar auto"}
          </h2>
        </div>

        <div className={`mt-5 shrink-0 ${GRUPO}`}>
          <Campo etiqueta="Marca" valor={marca} onCambio={setMarca} />
          <Campo etiqueta="Modelo" valor={modelo} onCambio={setModelo} />
          <Campo etiqueta="Color" valor={color} onCambio={setColor} />
          <Campo
            etiqueta="Matrícula"
            valor={matricula}
            onCambio={setMatricula}
          />
          <Campo
            etiqueta="Celular para avisos por WhatsApp (opcional)"
            valor={telefono}
            onCambio={setTelefono}
            tipo="tel"
            placeholder="099 123 456"
          />
        </div>

        <div className={`mt-4 shrink-0 ${GRUPO}`}>
          <button
            type="button"
            role="switch"
            aria-checked={aceptaWhatsapp}
            onClick={() => setAceptaWhatsapp((v) => !v)}
            className="flex min-h-[72px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-con-sup2 con-foco -outline-offset-3!"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-medium text-con-texto">
                Acepta recibir mensajes por WhatsApp
              </span>
              <span className="mt-0.5 block text-[15px] text-con-suave">
                Pedido de reseña y recordatorio de mantenimiento, después del
                retiro.
              </span>
            </span>
            <Pista prendido={aceptaWhatsapp} />
          </button>
        </div>

        {esAlta && (
          <div className="mt-6 shrink-0">
            <p className="mb-2 text-xs font-bold tracking-wider text-tinta-suave uppercase">
              Servicios
            </p>
            <div className={GRUPO}>
              {AREAS.map((tipo) => {
                const activo = servicios.includes(tipo);
                return (
                  <button
                    key={tipo}
                    type="button"
                    role="switch"
                    aria-checked={activo}
                    onClick={() => alternarServicio(tipo)}
                    className="flex min-h-[62px] w-full items-center gap-3.5 border-t border-linea px-4 py-2.5 text-left transition-colors first:border-t-0 hover:bg-arena/60 con-foco -outline-offset-3!"
                  >
                    <Cono
                      color={COLOR_AREA[tipo]}
                      estado="esperando"
                      className="h-7 w-7 shrink-0"
                    />
                    <span className="min-w-0 flex-1 text-lg font-bold text-tinta">
                      {NOMBRE_AREA[tipo]}
                    </span>
                    <Pista prendido={activo} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className={`${AVISO_ERROR} mt-5 shrink-0 px-4 py-3 text-lg`}>
            {error}
          </p>
        )}

        <div className="mt-7 flex shrink-0 gap-3">
          <button
            type="button"
            onClick={onCancelar}
            className={`${BOTON_SUAVE} h-14 flex-1 text-lg`}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardar}
            disabled={!listo || guardando}
            className={`${BOTON_MARCA} h-14 flex-1 text-lg`}
          >
            {guardando ? "Guardando…" : esAlta ? "Crear" : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface CampoProps {
  etiqueta: string;
  valor: string;
  onCambio: (v: string) => void;
  // "tel" abre el teclado numérico en la tablet.
  tipo?: "text" | "tel";
  placeholder?: string;
}

function Campo({
  etiqueta,
  valor,
  onCambio,
  tipo = "text",
  placeholder,
}: CampoProps) {
  // Una fila del grupo: etiqueta siempre visible arriba y el campo abajo, con
  // borde propio. Al enfocarlo, el borde y el anillo pasan al oro de la marca.
  return (
    <label className="flex flex-col gap-1 border-t border-linea px-4 py-3 first:border-t-0">
      <span className="text-[15px] font-bold text-tinta">{etiqueta}</span>
      <input
        type={tipo}
        inputMode={tipo === "tel" ? "tel" : undefined}
        autoComplete={tipo === "tel" ? "off" : undefined}
        value={valor}
        placeholder={placeholder}
        onChange={(e) => onCambio(e.target.value)}
        className="h-12 w-full min-w-0 rounded-xl border border-linea bg-crema px-3.5 text-xl text-tinta outline-none placeholder:text-tinta-suave focus-visible:border-marca focus-visible:ring-2 focus-visible:ring-marca"
      />
    </label>
  );
}
