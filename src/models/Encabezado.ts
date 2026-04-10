export interface Encabezado {
  id: string;
  idCliente: string;
  fecha: string;
  subTotal: number;
  total: number;
  descuentoTotal: number;
  estado: "Pagado" | "Pendiente";
}