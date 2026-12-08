export interface Enviador {
  nombre: string;
  listo?(): boolean;
  enviar(telefono: string, texto: string): Promise<void>;
}

// Señala al despachador que no reintente el envío (ej. número sin WhatsApp).
export class ErrorDefinitivo extends Error {}

export const enviadorLog: Enviador = {
  nombre: "log",
  async enviar(telefono, texto) {
    console.log(`[aviso] → ${telefono}: ${texto}`);
  },
};

export async function elegirEnviador(): Promise<Enviador> {
  const pedido = (process.env.AVISOS_ENVIO ?? "baileys").trim().toLowerCase();
  if (pedido === "baileys") {
    // Import perezoso para no cargar Baileys en modo "log".
    const { crearEnviadorBaileys } = await import("./whatsapp.js");
    return crearEnviadorBaileys();
  }
  // No hacer fallback a "log": marcaría avisos como enviados sin mandarlos.
  if (pedido !== "log") {
    throw new Error(
      `AVISOS_ENVIO="${pedido}" no existe. Opciones: log, baileys.`,
    );
  }
  return enviadorLog;
}
