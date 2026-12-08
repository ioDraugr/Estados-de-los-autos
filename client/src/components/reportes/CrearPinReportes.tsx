import { useState } from "react";
import { crearPinReportes, login, type ResultadoLogin } from "../../api";
import { guardarPinReportes } from "../../sesion";
import { BOTON_SUAVE } from "../../tema";
import { PinLogin } from "../PinLogin";

const PIN_VALIDO = /^\d{4,8}$/;

interface Props {
  onCreado: () => void;
  onVolverAEmpezar: () => void;
}

function rechazo(mensaje: string): ResultadoLogin {
  return { ok: false, bloqueado: false, mensaje };
}

function noGuardar() {}

export function CrearPinReportes({ onCreado, onVolverAEmpezar }: Props) {
  const [paso, setPaso] = useState<"admin" | "nuevo" | "repetir">("admin");
  const [pinAdmin, setPinAdmin] = useState("");
  const [nuevo, setNuevo] = useState("");

  const volver = (
    <button
      type="button"
      onClick={onVolverAEmpezar}
      className={`${BOTON_SUAVE} h-12 px-6 text-lg`}
    >
      Volver a empezar
    </button>
  );

  // Cada paso con su key: el teclado arranca vacío y sin avisos del anterior.
  if (paso === "admin") {
    return (
      <PinLogin
        key="admin"
        titulo="Crear PIN de reportes"
        ayuda="Todavía no hay PIN de reportes. Para crearlo, primero ingresá el PIN de administración."
        verificar={login}
        guardar={noGuardar}
        onIngresar={(pin) => {
          setPinAdmin(pin);
          setPaso("nuevo");
        }}
      />
    );
  }

  if (paso === "nuevo") {
    return (
      <PinLogin
        key="nuevo"
        titulo="Elegí el PIN de reportes"
        ayuda="De 4 a 8 números, distinto del PIN de administración."
        verificar={async (pin) => {
          if (!PIN_VALIDO.test(pin)) {
            return rechazo("El PIN tiene que tener de 4 a 8 números.");
          }
          if (pin === pinAdmin) {
            return rechazo("No puede ser igual al PIN de administración.");
          }
          return { ok: true };
        }}
        guardar={noGuardar}
        onIngresar={(pin) => {
          setNuevo(pin);
          setPaso("repetir");
        }}
        pie={volver}
      />
    );
  }

  return (
    <PinLogin
      key="repetir"
      titulo="Repetí el PIN de reportes"
      ayuda="Para confirmar que lo escribiste bien."
      verificar={async (pin) => {
        if (pin !== nuevo) {
          return rechazo("No coincide con el PIN que elegiste. Probá de nuevo.");
        }
        return crearPinReportes(pinAdmin, nuevo);
      }}
      guardar={guardarPinReportes}
      onIngresar={onCreado}
      pie={volver}
    />
  );
}
