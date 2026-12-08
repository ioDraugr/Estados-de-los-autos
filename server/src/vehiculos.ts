import { leerAjuste } from "./ajustes.js";
import { cancelarAvisos, programarIngreso } from "./avisos.js";
import { db } from "./db.js";
import { ErrorValidacion } from "./errores.js";
import { registrarEvento } from "./historial.js";
import { programarPostventa } from "./postventa.js";
import { TIPOS_SERVICIO } from "./servicios.js";
import { normalizarTelefono } from "./telefono.js";
import type { Servicio, TipoServicio, Vehiculo } from "./tipos.js";

type FilaVehiculo = Omit<Vehiculo, "servicios" | "acepta_whatsapp"> & {
  acepta_whatsapp: number;
};
type FilaServicio = Servicio & { actualizado_en: string };

interface DatosVehiculo {
  marca: string;
  modelo: string;
  color: string;
  matricula: string;
  telefono?: unknown;
  acepta_whatsapp?: unknown;
}

interface DatosLimpios {
  marca: string;
  modelo: string;
  color: string;
  matricula: string;
  telefono: string | null;
  acepta_whatsapp: 0 | 1 | undefined;
}

interface OpcionesListado {
  // Datos privados: solo se incluyen cuando el pedido trae un PIN válido (/admin, /taller).
  incluirTelefono?: boolean;
}

function cargarVehiculos(condicionExtra = ""): {
  vehiculos: FilaVehiculo[];
  porVehiculo: Map<number, FilaServicio[]>;
} {
  const vehiculos = db
    .prepare(
      `SELECT id, marca, modelo, color, matricula, fecha_ingreso, telefono, acepta_whatsapp
       FROM vehiculos
       WHERE retirado_en IS NULL ${condicionExtra}
       ORDER BY fecha_ingreso ASC, id ASC`,
    )
    .all() as FilaVehiculo[];

  const servicios = db
    .prepare(
      `SELECT id, vehiculo_id, tipo, estado, actualizado_en
       FROM servicios
       WHERE eliminado_en IS NULL
       ORDER BY id ASC`,
    )
    .all() as FilaServicio[];

  const porVehiculo = new Map<number, FilaServicio[]>();
  for (const servicio of servicios) {
    const lista = porVehiculo.get(servicio.vehiculo_id) ?? [];
    lista.push(servicio);
    porVehiculo.set(servicio.vehiculo_id, lista);
  }

  return { vehiculos, porVehiculo };
}

function anidar(
  v: FilaVehiculo,
  servicios: FilaServicio[],
  { incluirTelefono = false }: OpcionesListado,
): Vehiculo {
  const { telefono, acepta_whatsapp, ...datos } = v;
  return {
    ...datos,
    ...(incluirTelefono
      ? { telefono: telefono ?? null, acepta_whatsapp: acepta_whatsapp === 1 }
      : {}),
    servicios: servicios.map(
      ({ actualizado_en: _omitido, ...servicio }) => servicio,
    ),
  };
}

export function listarVehiculosVisibles(
  opciones: OpcionesListado = {},
): Vehiculo[] {
  const { vehiculos, porVehiculo } = cargarVehiculos();
  const horas = leerAjuste("horas_visible_terminado");
  const limite = Date.now() - horas * 60 * 60 * 1000;

  return vehiculos
    .filter((v) => !estaVencido(porVehiculo.get(v.id) ?? [], limite))
    .map((v) => anidar(v, porVehiculo.get(v.id) ?? [], opciones));
}

export function listarTodos(opciones: OpcionesListado = {}): Vehiculo[] {
  const { vehiculos, porVehiculo } = cargarVehiculos();
  return vehiculos.map((v) => anidar(v, porVehiculo.get(v.id) ?? [], opciones));
}

export function crearVehiculo(datos: DatosVehiculo, servicios: TipoServicio[]): number {
  const limpio = validarDatos(datos);
  const tipos = validarServicios(servicios);

  const insertarVehiculo = db.prepare(`
    INSERT INTO vehiculos
      (marca, modelo, color, matricula, telefono, acepta_whatsapp, fecha_ingreso)
    VALUES (@marca, @modelo, @color, @matricula, @telefono, @acepta, datetime('now'))
  `);
  const insertarServicio = db.prepare(`
    INSERT INTO servicios (vehiculo_id, tipo, estado)
    VALUES (?, ?, 'esperando')
  `);

  const crear = db.transaction((): number => {
    const { lastInsertRowid } = insertarVehiculo.run({
      ...limpio,
      acepta: limpio.acepta_whatsapp ?? 0,
    });
    const id = Number(lastInsertRowid);
    registrarEvento({ vehiculoId: id, evento: "ingreso" });
    for (const tipo of tipos) {
      const servicio = insertarServicio.run(id, tipo);
      registrarEvento({
        vehiculoId: id,
        evento: "servicio_agregado",
        servicioId: Number(servicio.lastInsertRowid),
        tipoServicio: tipo,
        estadoNuevo: "esperando",
      });
    }
    programarIngreso(id);
    return id;
  });

  return crear();
}

export function editarVehiculo(id: number, datos: DatosVehiculo): boolean {
  const limpio = validarDatos(datos);
  const tocaTelefono = datos?.telefono !== undefined;
  const tocaAcepta = limpio.acepta_whatsapp !== undefined;
  const { changes } = db
    .prepare(
      `UPDATE vehiculos
       SET marca = @marca, modelo = @modelo, color = @color, matricula = @matricula
           ${tocaTelefono ? ", telefono = @telefono" : ""}
           ${tocaAcepta ? ", acepta_whatsapp = @acepta" : ""}
       WHERE id = @id AND retirado_en IS NULL`,
    )
    .run({ ...limpio, acepta: limpio.acepta_whatsapp ?? 0, id });
  return changes > 0;
}

export function retirarVehiculo(id: number): boolean {
  const retirar = db.transaction((): boolean => {
    const { changes } = db
      .prepare(
        "UPDATE vehiculos SET retirado_en = datetime('now') WHERE id = ? AND retirado_en IS NULL",
      )
      .run(id);
    if (changes === 0) return false;
    registrarEvento({ vehiculoId: id, evento: "retiro" });
    cancelarAvisos(id);
    programarPostventa(id);
    return true;
  });
  return retirar();
}

function validarDatos(datos: DatosVehiculo): DatosLimpios {
  const limpio = {
    marca: (datos?.marca ?? "").trim(),
    modelo: (datos?.modelo ?? "").trim(),
    color: (datos?.color ?? "").trim(),
    matricula: (datos?.matricula ?? "").trim(),
  };
  if (!limpio.marca || !limpio.modelo || !limpio.color || !limpio.matricula) {
    throw new ErrorValidacion("Faltan datos del auto (marca, modelo, color, matrícula).");
  }
  return {
    ...limpio,
    telefono: normalizarTelefono(datos?.telefono),
    acepta_whatsapp: validarAcepta(datos?.acepta_whatsapp),
  };
}

function validarAcepta(valor: unknown): 0 | 1 | undefined {
  if (valor === undefined) return undefined;
  if (typeof valor !== "boolean") {
    throw new ErrorValidacion("\"Acepta recibir mensajes por WhatsApp\" tiene que ser sí o no.");
  }
  return valor ? 1 : 0;
}

function validarServicios(servicios: TipoServicio[]): TipoServicio[] {
  if (!Array.isArray(servicios) || servicios.length === 0) {
    throw new ErrorValidacion("Elegí al menos un servicio.");
  }
  const unicos = [...new Set(servicios)];
  if (unicos.length !== servicios.length) {
    throw new ErrorValidacion("Hay servicios repetidos.");
  }
  if (!unicos.every((t) => TIPOS_SERVICIO.includes(t))) {
    throw new ErrorValidacion("Tipo de servicio inválido.");
  }
  return unicos;
}

function estaVencido(servicios: FilaServicio[], limite: number): boolean {
  if (servicios.length === 0) return false;
  if (!servicios.every((s) => s.estado === "terminado")) return false;

  const ultimoCambio = Math.max(
    ...servicios.map((s) => fechaSqliteAMs(s.actualizado_en)),
  );
  return ultimoCambio < limite;
}

function fechaSqliteAMs(valor: string): number {
  const ms = Date.parse(valor.replace(" ", "T") + "Z");
  // Si el dato viniera raro, preferimos mostrar el auto antes que esconderlo.
  return Number.isNaN(ms) ? Date.now() : ms;
}
