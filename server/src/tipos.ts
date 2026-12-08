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
  // Opcionales por privacidad: solo se incluyen con PIN válido, nunca en /display.
  telefono?: string | null;
  acepta_whatsapp?: boolean;
  servicios: Servicio[];
}
