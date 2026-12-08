export type TipoServicio = "instalacion" | "polarizado" | "vitrificado";

export type EstadoServicio = "esperando" | "en_proceso" | "terminado";

export interface Servicio {
  id: number;
  vehiculo_id: number;
  tipo: TipoServicio;
  estado: EstadoServicio;
}

export interface Vehiculo {
  id: number;
  marca: string;
  modelo: string;
  color: string;
  matricula: string;
  fecha_ingreso: string;
  // Celular del cliente ("+5989XXXXXXX") o null si no se cargó. Opcional porque
  // la API solo lo manda con un PIN válido: NUNCA llega a /display (privacidad).
  telefono?: string | null;
  // Si el cliente aceptó los mensajes de post-venta (reseña, mantenimiento).
  // Igual que el teléfono: solo viene con un PIN válido.
  acepta_whatsapp?: boolean;
  servicios: Servicio[];
}

interface AjusteBase {
  clave: string;
  grupo: string;
  etiqueta: string;
  ayuda: string;
}

export interface AjusteEntero extends AjusteBase {
  tipo: "entero";
  min: number;
  max: number;
  porDefecto: number;
  valor: number;
}

export interface AjusteBooleano extends AjusteBase {
  tipo: "booleano";
  porDefecto: boolean;
  valor: boolean;
}

export interface AjusteTexto extends AjusteBase {
  tipo: "texto";
  maxLargo: number;
  permiteVacio: boolean;
  formato?: "url";
  multilinea: boolean;
  porDefecto: string;
  valor: string;
}

export interface AjusteLista extends AjusteBase {
  tipo: "lista";
  maxCantidad: number;
  maxLargo: number;
  porDefecto: string[];
  valor: string[];
}

export type Ajuste = AjusteEntero | AjusteBooleano | AjusteTexto | AjusteLista;

export interface InfoBackup {
  archivo: string;
  fecha: string;
  bytes: number;
}

export interface EstadoBackups {
  carpeta: string;
  ultimo: InfoBackup | null;
  ultimoError: { fecha: string; mensaje: string } | null;
  cantidad: number;
  maximo: number;
}

export interface DatosConfig {
  ajustes: Ajuste[];
  backups: EstadoBackups;
}

export type PeriodoReporte = "semana" | "mes";

export interface BarraAutos {
  etiqueta: string;
  desde: string;
  hasta: string;
  cantidad: number;
}

export interface AutoLento {
  id: number;
  marca: string;
  modelo: string;
  color: string;
  ultimosDigitos: string;
  minutos: number;
  tipos: TipoServicio[];
}

export interface Reporte {
  periodo: PeriodoReporte;
  desde: string;
  hasta: string;
  etiqueta: string;
  fechaAnterior: string;
  fechaSiguiente: string;
  autosAtendidos: { total: number; serie: BarraAutos[] };
  serviciosPorTipo: { tipo: TipoServicio; cantidad: number }[];
  tiempoPromedioPorTipo: {
    tipo: TipoServicio;
    minutosPromedio: number | null;
    muestras: number;
  }[];
  autosQueMasTardaron: AutoLento[];
}
