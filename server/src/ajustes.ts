import { db } from "./db.js";
import { ErrorValidacion } from "./errores.js";

export type TipoAjuste = "entero" | "booleano" | "texto" | "lista";

export type GrupoAjuste = "showroom" | "cuidados" | "postventa";

interface AjusteBase {
  clave: string;
  grupo: GrupoAjuste;
  etiqueta: string;
  ayuda: string;
}

interface AjusteEntero extends AjusteBase {
  tipo: "entero";
  min: number;
  max: number;
  porDefecto: number;
}

interface AjusteBooleano extends AjusteBase {
  tipo: "booleano";
  porDefecto: boolean;
}

interface AjusteTexto extends AjusteBase {
  tipo: "texto";
  maxLargo: number;
  permiteVacio: boolean;
  formato?: "url";
  multilinea: boolean;
  porDefecto: string;
}

interface AjusteLista extends AjusteBase {
  tipo: "lista";
  maxCantidad: number;
  maxLargo: number;
  porDefecto: readonly string[];
}

export type DefinicionAjuste = AjusteEntero | AjusteBooleano | AjusteTexto | AjusteLista;
export type ValorAjuste = number | boolean | string | readonly string[];
export type AjusteConValor = DefinicionAjuste & { valor: ValorAjuste };

const MAX_LARGO_CUIDADOS = 800;

const AYUDA_MARCADORES =
  "Donde escribas {marca} y {modelo} va la marca y el modelo del auto; {link} se cambia por el link de reseñas. Nunca se manda la matrícula.";

export const AJUSTES = [
  {
    clave: "horas_visible_terminado",
    grupo: "showroom",
    etiqueta: "Horas que un auto terminado sigue en el showroom",
    ayuda:
      "Cuando todos sus trabajos están terminados, el auto se sigue mostrando esta cantidad de horas y después desaparece solo.",
    tipo: "entero",
    min: 1,
    max: 72,
    porDefecto: enteroDeEntorno("HORAS_VISIBLE_TERMINADO", 4, 1, 72),
  },
  {
    clave: "frases_bienvenida",
    grupo: "showroom",
    etiqueta: "Frases de la bienvenida",
    ayuda:
      "Van pasando de a una, debajo de \"Tocá para ver el estado\". Cortas, que se lean de lejos. Sin frases, no se muestra nada.",
    tipo: "lista",
    maxCantidad: 10,
    maxLargo: 80,
    porDefecto: [
      "Gracias por elegir Taller ML",
      "Preguntá por el vitrificado cerámico",
      "Polarizado con garantía escrita",
    ],
  },
  {
    clave: "cuidados_instalacion",
    grupo: "cuidados",
    etiqueta: "Cuidados de la instalación (aviso de listo)",
    ayuda:
      'Va al final del WhatsApp de "listo" si el auto tuvo instalación. Vacío = no se manda nada.',
    tipo: "texto",
    maxLargo: MAX_LARGO_CUIDADOS,
    permiteVacio: true,
    multilinea: true,
    porDefecto:
      "Antes de irte probá que todo funcione como esperabas. No desconectes la batería ni toques el cableado de lo que instalamos sin consultarnos. Si notás cualquier falla o tenés una duda, escribinos por acá.",
  },
  {
    clave: "cuidados_polarizado",
    grupo: "cuidados",
    etiqueta: "Cuidados del polarizado (aviso de listo)",
    ayuda:
      'Va al final del WhatsApp de "listo" si el auto tuvo polarizado. Vacío = no se manda nada.',
    tipo: "texto",
    maxLargo: MAX_LARGO_CUIDADOS,
    permiteVacio: true,
    multilinea: true,
    porDefecto:
      "No bajes las ventanillas durante 2 días para que la lámina se asiente bien. Es normal ver alguna burbuja o zona empañada los primeros días: desaparece sola a medida que se seca. Para limpiar los vidrios usá un paño suave con agua o un limpiador sin amoníaco.",
  },
  {
    clave: "cuidados_vitrificado",
    grupo: "cuidados",
    etiqueta: "Cuidados del vitrificado (aviso de listo)",
    ayuda:
      'Va al final del WhatsApp de "listo" si el auto tuvo vitrificado. Vacío = no se manda nada.',
    tipo: "texto",
    maxLargo: MAX_LARGO_CUIDADOS,
    permiteVacio: true,
    multilinea: true,
    porDefecto:
      "Durante los primeros 7 días no lo laves y, si podés, evitá dejarlo bajo la lluvia. Después lavalo a mano con shampoo neutro y paño de microfibra; evitá los lavaderos con cepillos y los productos con cera o abrasivos. Si le cae caca de pájaro o resina, sacala cuanto antes con agua.",
  },
  {
    clave: "postventa_resena_activa",
    grupo: "postventa",
    etiqueta: "Pedir reseña después del retiro",
    ayuda:
      "Unos días después de que el cliente retira el auto, le llega un WhatsApp pidiéndole una reseña. Solo a los clientes que aceptaron recibir mensajes.",
    tipo: "booleano",
    porDefecto: true,
  },
  {
    clave: "postventa_resena_dias",
    grupo: "postventa",
    etiqueta: "Días después del retiro para pedir la reseña",
    ayuda: "Cuenta desde que se retira el auto. Un cambio vale para los próximos retiros.",
    tipo: "entero",
    min: 1,
    max: 60,
    porDefecto: 3,
  },
  {
    clave: "postventa_resena_link",
    grupo: "postventa",
    etiqueta: "Link para dejar la reseña",
    ayuda:
      "El link de reseñas de Google del taller (empieza con https://). Mientras esté vacío, el pedido de reseña no se manda.",
    tipo: "texto",
    maxLargo: 300,
    permiteVacio: true,
    formato: "url",
    multilinea: false,
    porDefecto: "",
  },
  {
    clave: "postventa_resena_texto",
    grupo: "postventa",
    etiqueta: "Mensaje para pedir la reseña",
    ayuda: AYUDA_MARCADORES,
    tipo: "texto",
    maxLargo: 600,
    permiteVacio: false,
    multilinea: true,
    porDefecto:
      "¡Hola! Gracias por confiar en ML Center con tu {marca} {modelo}. Si te gustó el trabajo, nos ayudás mucho dejándonos una reseña acá: {link}",
  },
  {
    clave: "postventa_mantenimiento_activo",
    grupo: "postventa",
    etiqueta: "Recordar el mantenimiento del vitrificado",
    ayuda:
      "Meses después del retiro, a los autos que tuvieron vitrificado les llega un WhatsApp para coordinar el mantenimiento. Solo a los clientes que aceptaron recibir mensajes.",
    tipo: "booleano",
    porDefecto: true,
  },
  {
    clave: "postventa_mantenimiento_meses",
    grupo: "postventa",
    etiqueta: "Meses después del retiro para recordar el mantenimiento",
    ayuda: "Cuenta desde que se retira el auto. Un cambio vale para los próximos retiros.",
    tipo: "entero",
    min: 1,
    max: 36,
    porDefecto: 6,
  },
  {
    clave: "postventa_mantenimiento_texto",
    grupo: "postventa",
    etiqueta: "Mensaje para recordar el mantenimiento",
    ayuda: AYUDA_MARCADORES,
    tipo: "texto",
    maxLargo: 600,
    permiteVacio: false,
    multilinea: true,
    porDefecto:
      "¡Hola! Ya pasaron unos meses desde el vitrificado de tu {marca} {modelo}. Es un buen momento para hacerle el mantenimiento y que siga protegido. Escribinos por acá y coordinamos un día.",
  },
  {
    clave: "postventa_hora_desde",
    grupo: "postventa",
    etiqueta: "Mandar mensajes desde las (hora)",
    ayuda:
      "Los mensajes de post-venta solo salen dentro de este horario (hora de la PC servidor). Si vencen fuera de hora, esperan.",
    tipo: "entero",
    min: 0,
    max: 23,
    porDefecto: 10,
  },
  {
    clave: "postventa_hora_hasta",
    grupo: "postventa",
    etiqueta: "Mandar mensajes hasta las (hora)",
    ayuda: "Hasta esta hora, sin incluirla: con 19, el último sale antes de las 19:00.",
    tipo: "entero",
    min: 1,
    max: 24,
    porDefecto: 19,
  },
  {
    clave: "postventa_domingos",
    grupo: "postventa",
    etiqueta: "Mandar también los domingos",
    ayuda: "Apagado, lo que vence un domingo sale el lunes, dentro del horario.",
    tipo: "booleano",
    porDefecto: false,
  },
  {
    clave: "postventa_espaciado_min",
    grupo: "postventa",
    etiqueta: "Minutos entre un mensaje de post-venta y el siguiente",
    ayuda:
      "Para no mandar muchos de golpe (WhatsApp lo puede tomar como spam). Los avisos del taller (entró, arrancamos, listo) no esperan.",
    tipo: "entero",
    min: 0,
    max: 120,
    porDefecto: 3,
  },
] as const satisfies readonly DefinicionAjuste[];

export type ClaveAjuste = (typeof AJUSTES)[number]["clave"];

interface ValorPorTipo {
  entero: number;
  booleano: boolean;
  texto: string;
  lista: readonly string[];
}
export type ValorDe<C extends ClaveAjuste> =
  ValorPorTipo[Extract<(typeof AJUSTES)[number], { clave: C }>["tipo"]];

export function leerAjuste<C extends ClaveAjuste>(clave: C): ValorDe<C> {
  const definicion = buscar(clave);
  if (!definicion) throw new Error(`Ajuste desconocido: ${clave}`);
  const fila = db
    .prepare("SELECT valor FROM config WHERE clave = ?")
    .get(clave) as { valor: string } | undefined;
  const valor = fila === undefined ? undefined : desdeTexto(definicion, fila.valor);
  return (valor ?? definicion.porDefecto) as ValorDe<C>;
}

export function listarAjustes(): AjusteConValor[] {
  return AJUSTES.map((definicion) => ({
    ...definicion,
    valor: leerAjuste(definicion.clave),
  }));
}

export function guardarAjustes(cambios: unknown): void {
  if (typeof cambios !== "object" || cambios === null || Array.isArray(cambios)) {
    throw new ErrorValidacion("Los ajustes tienen que venir como { clave: valor }.");
  }
  const entradas = Object.entries(cambios);
  if (entradas.length === 0) {
    throw new ErrorValidacion("No se mandó ningún ajuste para guardar.");
  }

  const validados = entradas.map(([clave, valor]) => {
    const definicion = buscar(clave);
    if (!definicion) throw new ErrorValidacion(`Ajuste desconocido: ${clave}.`);
    return { clave, valor: validar(definicion, valor) };
  });
  validarHorario(validados);

  const guardar = db.prepare(
    "INSERT INTO config (clave, valor) VALUES (?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor",
  );
  db.transaction(() => {
    for (const { clave, valor } of validados) guardar.run(clave, aTexto(valor));
  })();
}

function buscar(clave: string): DefinicionAjuste | undefined {
  return AJUSTES.find((definicion) => definicion.clave === clave);
}

function validar(definicion: DefinicionAjuste, valor: unknown): ValorAjuste {
  const { etiqueta } = definicion;
  switch (definicion.tipo) {
    case "entero":
      if (typeof valor !== "number" || !Number.isInteger(valor)) {
        throw new ErrorValidacion(`"${etiqueta}" tiene que ser un número entero.`);
      }
      if (valor < definicion.min || valor > definicion.max) {
        throw new ErrorValidacion(
          `"${etiqueta}" tiene que estar entre ${definicion.min} y ${definicion.max}.`,
        );
      }
      return valor;
    case "booleano":
      if (typeof valor !== "boolean") {
        throw new ErrorValidacion(`"${etiqueta}" tiene que ser sí o no.`);
      }
      return valor;
    case "texto": {
      if (typeof valor !== "string") {
        throw new ErrorValidacion(`"${etiqueta}" tiene que ser un texto.`);
      }
      const texto = valor.trim();
      if (!texto && !definicion.permiteVacio) {
        throw new ErrorValidacion(`"${etiqueta}" no puede quedar vacío.`);
      }
      if (texto.length > definicion.maxLargo) {
        throw new ErrorValidacion(
          `"${etiqueta}" puede tener hasta ${definicion.maxLargo} caracteres (tiene ${texto.length}).`,
        );
      }
      if (texto && definicion.formato === "url" && !esLink(texto)) {
        throw new ErrorValidacion(
          `"${etiqueta}" tiene que ser un link que empiece con https:// (o http://).`,
        );
      }
      return texto;
    }
    case "lista": {
      if (!Array.isArray(valor) || valor.some((frase) => typeof frase !== "string")) {
        throw new ErrorValidacion(`"${etiqueta}" tiene que ser una lista de textos.`);
      }
      const frases = (valor as string[])
        .map((frase) => frase.replace(/\s+/g, " ").trim())
        .filter((frase) => frase !== "");
      if (frases.length > definicion.maxCantidad) {
        throw new ErrorValidacion(
          `"${etiqueta}" puede tener hasta ${definicion.maxCantidad} frases (tiene ${frases.length}).`,
        );
      }
      const larga = frases.find((frase) => frase.length > definicion.maxLargo);
      if (larga !== undefined) {
        throw new ErrorValidacion(
          `Cada frase de "${etiqueta}" puede tener hasta ${definicion.maxLargo} caracteres ("${larga.slice(0, 30)}…" tiene ${larga.length}).`,
        );
      }
      return frases;
    }
  }
}

function validarHorario(validados: { clave: string; valor: ValorAjuste }[]): void {
  const nuevo = (clave: ClaveAjuste) => validados.find((v) => v.clave === clave)?.valor;
  const desdeNuevo = nuevo("postventa_hora_desde");
  const hastaNuevo = nuevo("postventa_hora_hasta");
  if (desdeNuevo === undefined && hastaNuevo === undefined) return;
  const desde = Number(desdeNuevo ?? leerAjuste("postventa_hora_desde"));
  const hasta = Number(hastaNuevo ?? leerAjuste("postventa_hora_hasta"));
  if (desde >= hasta) {
    throw new ErrorValidacion(
      `El horario de los mensajes no cierra: "desde" (${desde} h) tiene que ser antes que "hasta" (${hasta} h).`,
    );
  }
}

function aTexto(valor: ValorAjuste): string {
  if (typeof valor === "boolean") return valor ? "1" : "0";
  if (Array.isArray(valor)) return valor.join("\n");
  return String(valor);
}

function desdeTexto(definicion: DefinicionAjuste, crudo: string): ValorAjuste | undefined {
  try {
    switch (definicion.tipo) {
      case "entero":
        return crudo.trim() === "" ? undefined : validar(definicion, Number(crudo));
      case "booleano":
        return crudo === "1" ? true : crudo === "0" ? false : undefined;
      case "texto":
        return validar(definicion, crudo);
      case "lista":
        return validar(definicion, crudo.split("\n"));
    }
  } catch {
    return undefined;
  }
}

export function frasesBienvenida(): { frases: string[] } {
  return { frases: [...leerAjuste("frases_bienvenida")] };
}

function esLink(texto: string): boolean {
  try {
    const url = new URL(texto);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname !== "";
  } catch {
    return false;
  }
}

function enteroDeEntorno(nombre: string, porDefecto: number, min: number, max: number): number {
  const crudo = process.env[nombre];
  if (crudo === undefined || crudo.trim() === "") return porDefecto;
  const valor = Number(crudo);
  if (!Number.isInteger(valor) || valor < min || valor > max) {
    console.warn(
      `${nombre}="${crudo}" no es válido (entero de ${min} a ${max}); se usa ${porDefecto}.`,
    );
    return porDefecto;
  }
  return valor;
}
