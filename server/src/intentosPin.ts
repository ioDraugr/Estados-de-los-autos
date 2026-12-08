// En Docker Desktop (Windows/Mac) todos los clientes pueden compartir la IP de
// la red interna de Docker, haciendo que el bloqueo afecte a todos a la vez.
export const MAX_FALLIDOS = 5;
export const MINUTOS_BLOQUEO = 5;
export const MINUTOS_OLVIDO = 60;

const MS_MINUTO = 60 * 1000;

interface Registro {
  fallidos: number;
  bloqueadoHasta: number | null;
  ultimoIntento: number;
}

export type EstadoIntentos =
  | { bloqueado: false }
  | { bloqueado: true; minutosRestantes: number };

export interface LimitadorPin {
  consultar(ip: string): EstadoIntentos;
  registrarFallo(ip: string): EstadoIntentos;
  registrarExito(ip: string): void;
  cantidad(): number;
}

export function crearLimitador(reloj: () => number = Date.now): LimitadorPin {
  const registros = new Map<string, Registro>();

  function limpiar(ahora: number): void {
    for (const [ip, registro] of registros) {
      const vencido =
        registro.bloqueadoHasta !== null && registro.bloqueadoHasta <= ahora;
      const olvidado =
        registro.bloqueadoHasta === null &&
        ahora - registro.ultimoIntento >= MINUTOS_OLVIDO * MS_MINUTO;
      if (vencido || olvidado) registros.delete(ip);
    }
  }

  function estado(ip: string, ahora: number): EstadoIntentos {
    const registro = registros.get(ip);
    if (!registro || registro.bloqueadoHasta === null) return { bloqueado: false };
    if (registro.bloqueadoHasta <= ahora) {
      registros.delete(ip);
      return { bloqueado: false };
    }
    return {
      bloqueado: true,
      minutosRestantes: Math.ceil((registro.bloqueadoHasta - ahora) / MS_MINUTO),
    };
  }

  return {
    consultar(ip) {
      return estado(ip, reloj());
    },
    registrarFallo(ip) {
      const ahora = reloj();
      limpiar(ahora);
      const actual = estado(ip, ahora);
      // Ya bloqueada: no se extiende el bloqueo.
      if (actual.bloqueado) return actual;
      const registro = registros.get(ip) ?? {
        fallidos: 0,
        bloqueadoHasta: null,
        ultimoIntento: ahora,
      };
      registro.fallidos += 1;
      registro.ultimoIntento = ahora;
      if (registro.fallidos >= MAX_FALLIDOS) {
        registro.bloqueadoHasta = ahora + MINUTOS_BLOQUEO * MS_MINUTO;
      }
      registros.set(ip, registro);
      return estado(ip, ahora);
    },
    registrarExito(ip) {
      registros.delete(ip);
    },
    cantidad() {
      return registros.size;
    },
  };
}
