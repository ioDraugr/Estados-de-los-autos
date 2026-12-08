import { evaluarAvisos } from "./avisos.js";
import { db } from "./db.js";
import { ErrorValidacion } from "./errores.js";
import { registrarEvento } from "./historial.js";
import type { EstadoServicio, TipoServicio } from "./tipos.js";

export const TIPOS_SERVICIO: TipoServicio[] = [
  "instalacion",
  "polarizado",
  "vitrificado",
];

export const ESTADOS_SERVICIO: EstadoServicio[] = [
  "esperando",
  "en_proceso",
  "terminado",
];

interface FilaActiva {
  vehiculo_id: number;
  tipo: TipoServicio;
  estado: EstadoServicio;
}

export function cambiarEstado(id: number, estado: EstadoServicio): boolean {
  if (!ESTADOS_SERVICIO.includes(estado)) {
    throw new ErrorValidacion("Estado inválido.");
  }
  const cambiar = db.transaction((): boolean => {
    const servicio = db
      .prepare(
        "SELECT vehiculo_id, tipo, estado FROM servicios WHERE id = ? AND eliminado_en IS NULL",
      )
      .get(id) as FilaActiva | undefined;
    if (!servicio) return false;

    db.prepare(
      `UPDATE servicios
       SET estado = ?, actualizado_en = datetime('now')
       WHERE id = ?`,
    ).run(estado, id);
    if (servicio.estado !== estado) {
      registrarEvento({
        vehiculoId: servicio.vehiculo_id,
        evento: "cambio_estado",
        servicioId: id,
        tipoServicio: servicio.tipo,
        estadoAnterior: servicio.estado,
        estadoNuevo: estado,
      });
    }
    evaluarAvisos(servicio.vehiculo_id);
    return true;
  });
  return cambiar();
}

export function agregarServicio(vehiculoId: number, tipo: TipoServicio): void {
  if (!TIPOS_SERVICIO.includes(tipo)) {
    throw new ErrorValidacion("Tipo de servicio inválido.");
  }

  const auto = db
    .prepare("SELECT id FROM vehiculos WHERE id = ? AND retirado_en IS NULL")
    .get(vehiculoId);
  if (!auto) {
    throw new ErrorValidacion("El auto no existe.");
  }

  const yaTiene = db
    .prepare(
      `SELECT 1 FROM servicios
       WHERE vehiculo_id = ? AND tipo = ? AND eliminado_en IS NULL`,
    )
    .get(vehiculoId, tipo);
  if (yaTiene) {
    throw new ErrorValidacion("El auto ya tiene ese servicio.");
  }

  db.transaction(() => {
    const { lastInsertRowid } = db
      .prepare(
        "INSERT INTO servicios (vehiculo_id, tipo, estado) VALUES (?, ?, 'esperando')",
      )
      .run(vehiculoId, tipo);
    registrarEvento({
      vehiculoId,
      evento: "servicio_agregado",
      servicioId: Number(lastInsertRowid),
      tipoServicio: tipo,
      estadoNuevo: "esperando",
    });
    evaluarAvisos(vehiculoId);
  })();
}

export function quitarServicio(id: number): boolean {
  const servicio = db
    .prepare(
      "SELECT vehiculo_id, tipo, estado FROM servicios WHERE id = ? AND eliminado_en IS NULL",
    )
    .get(id) as FilaActiva | undefined;
  if (!servicio) return false;

  const { activos } = db
    .prepare(
      `SELECT COUNT(*) AS activos FROM servicios
       WHERE vehiculo_id = ? AND eliminado_en IS NULL`,
    )
    .get(servicio.vehiculo_id) as { activos: number };
  if (activos <= 1) {
    throw new ErrorValidacion(
      "Un auto no puede quedar sin servicios; si terminó, retiralo.",
    );
  }

  db.transaction(() => {
    db.prepare(
      "UPDATE servicios SET eliminado_en = datetime('now') WHERE id = ?",
    ).run(id);
    registrarEvento({
      vehiculoId: servicio.vehiculo_id,
      evento: "servicio_quitado",
      servicioId: id,
      tipoServicio: servicio.tipo,
      estadoAnterior: servicio.estado,
    });
    evaluarAvisos(servicio.vehiculo_id);
  })();
  return true;
}
