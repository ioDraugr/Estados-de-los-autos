import { ErrorValidacion } from "./errores.js";

// Solo celulares uruguayos (9 + 7 dígitos, con o sin 0/+598/00598); los fijos no tienen WhatsApp.
const CELULAR_UY = /^(?:(?:\+|00)?598|0)?(9\d{7})$/;

const SEPARADORES = /[\s\-.()]/g;

export function normalizarTelefono(valor: unknown): string | null {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== "string") throw errorTelefono();

  const recortado = valor.trim();
  if (!recortado) return null;

  const coincidencia = recortado.replace(SEPARADORES, "").match(CELULAR_UY);
  if (!coincidencia) throw errorTelefono();
  return `+598${coincidencia[1]}`;
}

function errorTelefono(): ErrorValidacion {
  return new ErrorValidacion(
    "Teléfono inválido: usá un celular uruguayo, por ejemplo 099 123 456.",
  );
}
