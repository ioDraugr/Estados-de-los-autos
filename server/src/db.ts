import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { MODO_DEMO, exigirBaseDemo } from "./demo.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const rutaDb = process.env.DB_PATH
  ? resolve(process.env.DB_PATH)
  : join(__dirname, "..", "data", "taller.db");
// Debe correr antes de crear carpetas o abrir la base para no tocar la real en modo demo.
exigirBaseDemo(MODO_DEMO, process.env.DB_PATH, rutaDb);
mkdirSync(dirname(rutaDb), { recursive: true });

export const db = new Database(rutaDb);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS vehiculos (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    marca         TEXT NOT NULL,
    modelo        TEXT NOT NULL,
    color         TEXT NOT NULL,
    matricula     TEXT NOT NULL,
    fecha_ingreso TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS servicios (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    vehiculo_id    INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
    tipo           TEXT NOT NULL CHECK (tipo IN ('instalacion','polarizado','vitrificado')),
    estado         TEXT NOT NULL DEFAULT 'esperando'
                   CHECK (estado IN ('esperando','en_proceso','terminado')),
    actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS config (
    clave TEXT PRIMARY KEY,
    valor TEXT NOT NULL
  );

  ${tablaAvisos("avisos")}

  CREATE INDEX IF NOT EXISTS avisos_por_vencer ON avisos (estado, enviar_en);

  CREATE TABLE IF NOT EXISTS historial (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    vehiculo_id     INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
    servicio_id     INTEGER REFERENCES servicios(id) ON DELETE CASCADE,
    tipo_servicio   TEXT CHECK (tipo_servicio IN ('instalacion','polarizado','vitrificado')),
    evento          TEXT NOT NULL
                    CHECK (evento IN ('ingreso','cambio_estado','retiro',
                                      'servicio_agregado','servicio_quitado')),
    estado_anterior TEXT CHECK (estado_anterior IN ('esperando','en_proceso','terminado')),
    estado_nuevo    TEXT CHECK (estado_nuevo IN ('esperando','en_proceso','terminado')),
    fecha           TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS historial_por_fecha ON historial (fecha);
  CREATE INDEX IF NOT EXISTS historial_por_vehiculo ON historial (vehiculo_id);
`);

agregarColumnaSiFalta("vehiculos", "retirado_en", "TEXT");
agregarColumnaSiFalta("servicios", "eliminado_en", "TEXT");
agregarColumnaSiFalta("vehiculos", "telefono", "TEXT");
agregarColumnaSiFalta("vehiculos", "acepta_whatsapp", "INTEGER NOT NULL DEFAULT 0");
ampliarTiposDeAvisos();

sembrarPinSiFalta();

function tablaAvisos(nombre: string): string {
  return `CREATE TABLE IF NOT EXISTS ${nombre} (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    vehiculo_id  INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
    tipo         TEXT NOT NULL
                 CHECK (tipo IN ('ingreso','en_proceso','listo','resena','mantenimiento')),
    estado       TEXT NOT NULL DEFAULT 'pendiente'
                 CHECK (estado IN ('pendiente','enviado','cancelado','sin_telefono','fallido')),
    enviar_en    TEXT NOT NULL,
    intentos     INTEGER NOT NULL DEFAULT 0,
    ultimo_error TEXT,
    creado_en    TEXT NOT NULL DEFAULT (datetime('now')),
    enviado_en   TEXT,
    UNIQUE (vehiculo_id, tipo)
  );`;
}

// SQLite no permite modificar un CHECK con ALTER TABLE: recrea la tabla en una
// transacción. foreign_keys se apaga fuera porque SQLite ignora el pragma dentro.
function ampliarTiposDeAvisos(): void {
  const fila = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'avisos'")
    .get() as { sql: string } | undefined;
  if (!fila || fila.sql.includes("'resena'")) return;

  const columnas =
    "id, vehiculo_id, tipo, estado, enviar_en, intentos, ultimo_error, creado_en, enviado_en";
  db.pragma("foreign_keys = OFF");
  try {
    db.transaction(() => {
      // Preserva el contador AUTOINCREMENT para no reutilizar ids previos.
      const contador = db
        .prepare("SELECT seq FROM sqlite_sequence WHERE name = 'avisos'")
        .get() as { seq: number } | undefined;
      db.exec(`
        DROP TABLE IF EXISTS avisos_nueva;
        ${tablaAvisos("avisos_nueva")}
        INSERT INTO avisos_nueva (${columnas}) SELECT ${columnas} FROM avisos;
        DROP TABLE avisos;
        ALTER TABLE avisos_nueva RENAME TO avisos;
        CREATE INDEX IF NOT EXISTS avisos_por_vencer ON avisos (estado, enviar_en);
      `);
      if (contador) {
        // Sin filas copiadas, la tabla nueva todavía no tiene contador.
        db.prepare(
          `INSERT INTO sqlite_sequence (name, seq) SELECT 'avisos', 0
           WHERE NOT EXISTS (SELECT 1 FROM sqlite_sequence WHERE name = 'avisos')`,
        ).run();
        db.prepare("UPDATE sqlite_sequence SET seq = MAX(seq, ?) WHERE name = 'avisos'").run(
          contador.seq,
        );
      }
      const rotas = db.pragma("foreign_key_check(avisos)") as unknown[];
      if (rotas.length > 0) {
        throw new Error(`La migración de avisos dejó ${rotas.length} filas sin su auto.`);
      }
    })();
  } finally {
    db.pragma("foreign_keys = ON");
  }
  console.log("Base: la tabla de avisos ahora acepta los de post-venta (reseña y mantenimiento).");
}

function agregarColumnaSiFalta(tabla: string, columna: string, tipo: string): void {
  const columnas = db.prepare(`PRAGMA table_info(${tabla})`).all() as {
    name: string;
  }[];
  if (!columnas.some((c) => c.name === columna)) {
    db.exec(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${tipo}`);
  }
}

function sembrarPinSiFalta(): void {
  const pinInicial = process.env.ADMIN_PIN ?? "1234";
  db.prepare("INSERT OR IGNORE INTO config (clave, valor) VALUES ('pin', ?)").run(
    pinInicial,
  );
}
