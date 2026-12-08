import {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  makeWASocket,
  useMultiFileAuthState,
  type proto,
  type WASocket,
} from "baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";
import { mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { ErrorDefinitivo, type Enviador } from "./enviadores.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Credenciales de sesión de WhatsApp (en .gitignore); borrar esta carpeta desvincula el dispositivo.
const CARPETA_SESION = process.env.WHATSAPP_SESION_DIR?.trim()
  ? resolve(process.env.WHATSAPP_SESION_DIR)
  : join(__dirname, "..", "data", "whatsapp-sesion");

// Pausa mínima entre envíos para reducir riesgo de bloqueo por spam en WhatsApp.
const PAUSA_ENTRE_MENSAJES_MS = 3_000;

const RECONEXION_MIN_MS = 5_000;
const RECONEXION_MAX_MS = 5 * 60_000;
const RECONEXION_TRAS_VINCULAR_MS = 1_000;

const MAX_ENVIADOS_RECORDADOS = 50;

const logger = pino({ level: "silent" });

export function crearEnviadorBaileys(): Enviador {
  let socket: WASocket | null = null;
  let conectado = false;
  let cortesSeguidos = 0;
  let ultimoEnvio = 0;
  let mostroQr = false;
  // Baileys consulta getMessage si el destinatario pide reintentar el descifrado.
  const enviados = new Map<string, proto.IMessage>();

  async function conectar(): Promise<void> {
    mostroQr = false;
    // 0o700: la carpeta de las credenciales solo la lee el usuario del server.
    await mkdir(CARPETA_SESION, { recursive: true, mode: 0o700 });
    const { state, saveCreds } = await useMultiFileAuthState(CARPETA_SESION);
    const { version } = await fetchLatestBaileysVersion();

    const nuevo = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      logger,
      // No aparecer "en línea": así el celular sigue recibiendo sus notificaciones.
      markOnlineOnConnect: false,
      shouldSyncHistoryMessage: () => false,
      getMessage: async (clave) => (clave.id ? enviados.get(clave.id) : undefined),
    });
    socket = nuevo;

    nuevo.ev.on("creds.update", saveCreds);

    nuevo.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
      // Eventos de una conexión vieja (ya reemplazada) no cuentan.
      if (socket !== nuevo) return;

      if (qr) {
        mostroQr = true;
        mostrarQr(qr);
      }

      if (connection === "open") {
        conectado = true;
        cortesSeguidos = 0;
        console.log("[whatsapp] WhatsApp conectado: los avisos salen por WhatsApp.");
      }

      if (connection === "close") {
        conectado = false;
        alCerrarse(codigoDeCierre(lastDisconnect?.error), lastDisconnect?.error);
      }
    });
  }

  function alCerrarse(codigo: number | undefined, error: unknown): void {
    if (codigo === DisconnectReason.loggedOut) {
      console.error(
        "[whatsapp] WhatsApp cerró la sesión (se desvinculó el dispositivo desde el celular). " +
          "Se borra la sesión guardada y aparece un QR nuevo: escanealo para volver a vincular. " +
          "Mientras tanto, los avisos esperan.",
      );
      rm(CARPETA_SESION, { recursive: true, force: true })
        .catch((falla) =>
          console.error(`[whatsapp] No se pudo borrar la sesión (${CARPETA_SESION}):`, falla),
        )
        .finally(() => programarConexion(RECONEXION_MIN_MS));
      return;
    }

    if (codigo === DisconnectReason.connectionReplaced) {
      console.error(
        "[whatsapp] Otra conexión con la misma sesión tomó el control (¿hay otro server corriendo con AVISOS_ENVIO=baileys?). " +
          "Este server deja de mandar avisos; cerrá el otro y reiniciá este. Los avisos esperan.",
      );
      return;
    }

    if (codigo === DisconnectReason.restartRequired) {
      programarConexion(RECONEXION_TRAS_VINCULAR_MS);
      return;
    }

    cortesSeguidos += 1;
    const espera = Math.min(RECONEXION_MIN_MS * 2 ** (cortesSeguidos - 1), RECONEXION_MAX_MS);
    const segundos = Math.round(espera / 1000);
    console.warn(
      mostroQr
        ? `[whatsapp] Nadie escaneó el QR a tiempo. En ${segundos} s aparece uno nuevo; mientras tanto los avisos esperan.`
        : `[whatsapp] Se cortó la conexión con WhatsApp (${describir(codigo, error)}). ` +
            `Se reintenta en ${segundos} s; mientras tanto los avisos esperan.`,
    );
    programarConexion(espera);
  }

  function programarConexion(esperaMs: number): void {
    setTimeout(() => {
      conectar().catch((falla) => {
        console.error("[whatsapp] No se pudo iniciar la conexión con WhatsApp:", falla);
        alCerrarse(undefined, falla);
      });
    }, esperaMs);
  }

  programarConexion(0);

  return {
    nombre: "baileys",

    listo: () => conectado,

    async enviar(telefono, texto) {
      if (!socket || !conectado) throw new Error("WhatsApp no está conectado");
      const actual = socket;

      // Se espera antes (no después) para marcar el aviso como "enviado" apenas sale.
      const falta = ultimoEnvio + PAUSA_ENTRE_MENSAJES_MS - Date.now();
      if (falta > 0) await esperar(falta);

      const jid = `${telefono.replace(/\D/g, "")}@s.whatsapp.net`;
      const consulta = await actual.onWhatsApp(jid);
      if (!consulta) throw new Error("WhatsApp no respondió si el número tiene cuenta");
      const cuenta = consulta.find((c) => c.exists);
      if (!cuenta) throw new ErrorDefinitivo(`el ${telefono} no tiene WhatsApp`);

      const mensaje = await actual.sendMessage(cuenta.jid, { text: texto });
      ultimoEnvio = Date.now();
      console.log(`[whatsapp] Aviso enviado a ${telefono}.`);

      if (mensaje?.key.id && mensaje.message) {
        enviados.set(mensaje.key.id, mensaje.message);
        if (enviados.size > MAX_ENVIADOS_RECORDADOS) {
          enviados.delete(enviados.keys().next().value!);
        }
      }
    },
  };
}

function mostrarQr(qr: string): void {
  console.log(
    "\n[whatsapp] Falta vincular el celular. Abrí WhatsApp en tu celular → " +
      "Dispositivos vinculados → Vincular un dispositivo y escaneá este código:\n",
  );
  qrcode.generate(qr, { small: true });
  console.log(
    "[whatsapp] El código se renueva cada unos segundos: si no llegás, escaneá el último que aparezca.\n",
  );
}

// Baileys cierra con errores de @hapi/boom: el motivo va en output.statusCode.
function codigoDeCierre(error: unknown): number | undefined {
  return (error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;
}

function describir(codigo: number | undefined, error: unknown): string {
  const mensaje = error instanceof Error ? error.message : "sin detalle";
  return codigo === undefined ? mensaje : `${mensaje}, código ${codigo}`;
}

function esperar(ms: number): Promise<void> {
  return new Promise((listo) => setTimeout(listo, ms));
}
