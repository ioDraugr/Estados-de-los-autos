import { db } from "./db.js";
import type { EstadoServicio, TipoServicio } from "./tipos.js";

export type EventoHistorial =
  | "ingreso"
  | "cambio_estado"
  | "retiro"
  | "servicio_agregado"
  | "servicio_quitado";

export interface DatosEvento {
  vehiculoId: number;
  evento: EventoHistorial;
  servicioId?: number;
  tipoServicio?: TipoServicio;
  estadoAnterior?: EstadoServicio;
  estadoNuevo?: EstadoServicio;
}

// No abre transacción propia: se llama dentro de la del cambio para mantener atomicidad.
export function registrarEvento(datos: DatosEvento): void {
  db.prepare(
    `INSERT INTO historial
       (vehiculo_id, servicio_id, tipo_servicio, evento, estado_anterior, estado_nuevo)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(
    datos.vehiculoId,
    datos.servicioId ?? null,
    datos.tipoServicio ?? null,
    datos.evento,
    datos.estadoAnterior ?? null,
    datos.estadoNuevo ?? null,
  );
}
