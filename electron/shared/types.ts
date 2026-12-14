import type { TipoComprobanteVarios, TipoNcf, TipoNcfVenta } from "./ncf";

export type TipoCuenta = "ACTIVO" | "PASIVO" | "PATRIMONIO" | "INGRESOS" | "GASTOS" | "COSTOS";
export type Naturaleza = "DEUDORA" | "ACREEDORA";

export interface Cuenta {
  id: number;
  codigo: string;
  nombre: string;
  tipo: TipoCuenta;
  padre_id: number | null;
  naturaleza: Naturaleza;
  es_movimiento: number;
  activo: number;
}

export interface AsientoLineaInput {
  cuenta_id: number;
  debito: number;
  credito: number;
  descripcion?: string;
}

export interface Asiento {
  id: number;
  numero: number;
  fecha: string;
  concepto: string;
  origen: "MANUAL" | "FACTURA" | "COBRO" | "AJUSTE";
  referencia_id: number | null;
  creado_en: string;
}

export interface AsientoConLineas extends Asiento {
  lineas: (AsientoLineaInput & { id: number; cuenta_codigo: string; cuenta_nombre: string })[];
}

export interface Cliente {
  id: number;
  codigo: string;
  nombre: string;
  rnc_cedula: string | null;
  tipo: "FISICA" | "JURIDICA";
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  activo: number;
  creado_en: string;
}

export type CategoriaProducto = "GAS" | "OXIGENO" | "AGUA" | "OTRO";

export interface Producto {
  id: number;
  /** Borrado definitivamente: solo existe para el historial (no sale en listas). */
  borrado?: number;
  codigo: string;
  nombre: string;
  categoria: CategoriaProducto;
  unidad: string;
  precio_contenido: number;
  costo_contenido: number;
  maneja_envase: number;
  fianza_envase: number;
  itbis_rate: number;
  cuenta_ingreso_id: number | null;
  cuenta_costo_id: number | null;
  cuenta_inventario_id: number | null;
  existencia: number;
  activo: number;
  /** Grupo libre del producto (edicion colmado): Viveres, Bebidas, Lacteos... */
  grupo?: string | null;
  /** Codigo de barras (lo lee la pistola); el codigo del producto es el corto. */
  codigo_barras?: string | null;
  /** Otros precios (Gas Damian): JSON [{nombre, precio}] con el precio sin ITBIS. */
  precios_extra?: string | null;
  /** Dara Frituras: mercancia de la que sale (control de piezas). Sus ventas se suman a la pieza abierta. */
  mercancia_id?: number | null;
}

// Los codigos NCF salen de una sola lista (Norma General 06-2018 de la DGII).
export type { TipoComprobanteVarios, TipoNcf, TipoNcfVenta };

export interface NcfSecuencia {
  id: number;
  tipo: TipoNcf;
  prefijo: string;
  desde: number;
  hasta: number;
  actual: number;
  vencimiento: string | null;
  activo: number;
}

export type ModalidadLinea = "LLENO" | "INTERCAMBIO";

export interface FacturaLineaInput {
  producto_id: number;
  modalidad: ModalidadLinea;
  cantidad: number;
  precio_unitario: number;
  descuento: number;
  /** Gas Damian: el cliente se lleva el cilindro prestado (sin traer el suyo ni pagar fianza). */
  prestado?: boolean;
}

export interface FacturaLinea extends FacturaLineaInput {
  id: number;
  itbis: number;
  subtotal: number;
  producto_nombre?: string;
  /** Del producto: si es un cilindro (envase retornable) y su fianza. */
  maneja_envase?: number;
  fianza_envase?: number;
  /** Cuanto ya se devolvio de este renglon con notas de credito. */
  devuelto?: number;
}

export interface Factura {
  id: number;
  numero: number;
  ncf: string | null;
  cliente_id: number;
  fecha: string;
  condicion_pago: "CONTADO" | "CREDITO";
  metodo_pago: MetodoPago | null;
  subtotal: number;
  itbis: number;
  fianza_total: number;
  total: number;
  estado: "PENDIENTE" | "PAGADA" | "ANULADA";
  asiento_id: number | null;
  nota_credito_ncf: string | null;
  nota_debito_ncf: string | null;
  creado_por?: string | null;
  creado_en: string;
  cliente_nombre?: string;
  cobrado?: number;
}

export interface FacturaDetalle extends Factura {
  lineas: FacturaLinea[];
}

/** Plato del menu de un dia. */
export interface PlatoDia {
  fecha: string;
  producto_id: number;
  nombre: string;
  grupo: string | null;
  itbis_rate: number;
  /** Precio de ese dia, sin ITBIS. */
  precio: number;
  porciones: number;
  vendidas: number;
  quedan: number;
}

export interface ReportePlato {
  fecha: string;
  producto_id: number;
  nombre: string;
  porciones: number;
  vendidas: number;
  sobrantes: number;
  dinero: number;
}

/** Control de piezas (Dara Frituras): mercancia que se compra entera (una pierna de salami) y se vende por porciones. */
export interface Mercancia {
  id: number;
  nombre: string;
  /** Como se le dice a cada pieza: pierna, libra, paquete... */
  pieza: string;
  /** Cuanto se le quiere ganar a cada pieza, en %. */
  ganancia_pct: number;
  /** Si la ganancia de una pieza queda por debajo de este %, sale la alerta. */
  minima_pct: number;
  activo: number;
  creada_en: string;
}

export type ResultadoPieza = "OK" | "BAJO" | "ALERTA";

/** Una pieza comprada: cerrada (sin abrir), abierta (se le suman las ventas) o terminada. */
export interface Pieza {
  id: number;
  mercancia_id: number;
  mercancia_nombre: string;
  pieza: string;
  costo: number;
  ganancia_pct: number;
  minima_pct: number;
  comprada_en: string;
  abierta_en: string | null;
  terminada_en: string | null;
  terminada_por: string | null;
  estado: "CERRADA" | "ABIERTA" | "TERMINADA";
  /** Lo que se debia vender para ganar lo esperado (costo + ganancia). */
  esperado: number;
  /** Por debajo de esto sale la alerta. */
  minimo: number;
  /** Lo vendido de esta pieza (sin las ventas anuladas). */
  vendido: number;
  /** Porciones vendidas. */
  unidades: number;
  /** Ventas de esta pieza cobradas a un precio distinto al normal. */
  precios_cambiados: number;
  /** vendido - esperado: negativo es lo que falta. */
  diferencia: number;
  /** Ganancia real sobre el costo, en %. */
  ganancia_real_pct: number;
  resultado: ResultadoPieza;
}

export interface MercanciaResumen extends Mercancia {
  productos: { id: number; nombre: string }[];
  abierta: Pieza | null;
  cerradas: number;
  costo_cerradas: number;
  /** Lo vendido sin pieza registrada: se le suma a la proxima pieza que se compre. */
  sin_pieza: number;
}

export interface MercanciaInput {
  id?: number | null;
  nombre: string;
  pieza: string;
  ganancia_pct: number;
  minima_pct: number;
  producto_ids: number[];
  autor?: Autor;
}

export interface CompraPiezasInput {
  mercancia_id: number;
  cantidad: number;
  costo_total: number;
  ganancia_pct: number;
  autor?: Autor;
}

/** Cambio del menu del dia, de la auditoria. */
export interface CambioPlato {
  id: number;
  fecha: string;
  usuario_nombre: string;
  accion: string;
  detalle: string | null;
}

/** Linea vendida a un precio distinto al normal del producto. */
export interface PrecioCambiado {
  id: number;
  factura_id: number;
  ncf: string | null;
  numero: number;
  fecha: string;
  creado_por: string | null;
  producto_nombre: string;
  cantidad: number;
  /** Con ITBIS. */
  precio_normal: number;
  precio_vendido: number;
  /** Lo que se dejo de cobrar (negativo si se vendio mas caro). */
  diferencia: number;
}

/** Nota de credito (B04) o de debito (B03) de una factura. */
export interface NotaFactura {
  id: number;
  tipo: "CREDITO" | "DEBITO";
  ncf: string | null;
  factura_id: number;
  fecha: string;
  motivo: string | null;
  /** Antes de ITBIS. */
  monto: number;
  itbis: number;
  total: number;
  /** 1 si la nota salio al anular la factura completa. */
  anulacion: number;
  factura_ncf: string | null;
  factura_numero: number;
  cliente_nombre: string;
  rnc_cedula: string | null;
}

export type MetodoPago = "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";

export interface NuevaFacturaInput {
  cliente_id: number;
  fecha: string;
  condicion_pago: "CONTADO" | "CREDITO";
  metodo_pago?: MetodoPago;
  tipo_ncf: TipoNcfVenta;
  /** Negocio sin registrar: la venta no lleva NCF ni ITBIS. */
  sin_comprobante?: boolean;
  /** VERSION_CODIGOS_NCF de la pantalla que pide (sin ella, el tipo es un codigo de antes de la correccion). */
  codigos_ncf?: number;
  lineas: FacturaLineaInput[];
  /** Nombre del usuario que hizo la venta. */
  creado_por?: string;
  /** Jornada de caja abierta en la que se cobra la venta. */
  caja_sesion_id?: number | null;
  /** Nombre escrito en la caja para una venta a Consumidor Final (sale en la factura). */
  nombre_cliente?: string | null;
  /** Solo lo pone la nube segun la configuracion de la empresa (nunca la pantalla): la factura espera su e-NCF. */
  ncf_diferido?: boolean;
  ecf_modo?: "prueba" | "real";
}

// Comprobante electronico (e-CF) de una factura: lo que respondio el proveedor.
export type EstadoEcfDocumento = "PENDIENTE" | "ENVIANDO" | "INCIERTO" | "ACEPTADO" | "EN_PROCESO" | "RECHAZADO" | "PROFORMA" | "ERROR";
export interface EcfDocumento {
  id: number;
  factura_id: number;
  clase: "FACTURA" | "NOTA_CREDITO";
  tipo: string;
  modo: "prueba" | "real";
  estado: EstadoEcfDocumento;
  ncf: string | null;
  id_proveedor: number | null;
  track_id: string | null;
  qr_link: string | null;
  pdf_url: string | null;
  xml_path: string | null;
  codigo_seguridad: string | null;
  fecha_firma: string | null;
  mensaje: string | null;
  intentos: number;
  creado_en: string;
  actualizado_en: string;
}
export interface EcfEstado {
  modo: "apagado" | "prueba" | "real";
}



// Un rango de numeros electronicos (E) autorizado por la DGII, tal como lo tiene ef2.
export interface EcfRango {
  prefijo: string;
  nombre: string;
  desde: number;
  hasta: number;
  usados: number;
  disponibles: number;
  /** 0 a 100 */
  porcentajeUso: number;
  /** YYYY-MM-DD o null si no vence */
  vence: string | null;
  activo: boolean;
}

// Pantalla del administrador: modo actual y que falta para poder encenderla.
export interface EcfAjustes {
  modo: "apagado" | "prueba" | "real";
  falta: string[];
  listo: boolean;
}

// Panel de factura electronica de la caja.
export interface EcfPrueba {
  ok: boolean;
  mensaje: string;
  /** Numero de la proforma que dio ef2 (ej. PRO0000000010). */
  numero: string | null;
}
export interface EcfSinEmitir {
  factura_id: number;
  clase: "FACTURA" | "NOTA_CREDITO";
  factura_numero: number;
  factura_fecha: string;
  factura_total: number;
  estado: EstadoEcfDocumento;
  /** La caja puede reintentarla sola; si no, la resuelve el administrador. */
  reintentable: boolean;
}

export interface FiltrosHistorial {
  desde?: string;
  hasta?: string;
  /** Busca en NCF, numero, productos, notas y usuario. */
  busqueda?: string;
  producto_id?: number;
  /** EFECTIVO, TRANSFERENCIA... (ventas al contado) o CREDITO. */
  metodo?: string;
  estado?: "PENDIENTE" | "PAGADA" | "ANULADA";
  usuario?: string;
  /** Solo estas facturas (para ver/imprimir/exportar una seleccion). */
  ids?: number[];
  pagina?: number;
  porPagina?: number;
}

export interface FacturaHistorial extends FacturaDetalle {
  cobros: Cobro[];
}

export interface HistorialCliente {
  filas: FacturaHistorial[];
  total: number;
  sumaTotal: number;
  pagina: number;
  porPagina: number;
}

export interface ProductoComprado {
  producto_id: number;
  producto_nombre: string;
  cantidad: number;
  monto: number;
  veces: number;
  ultima_fecha: string;
}

export interface ResumenCliente {
  compras: number;
  anuladas: number;
  total_gastado: number;
  ticket_promedio: number;
  primera_compra: string | null;
  ultima_compra: string | null;
  saldo_pendiente: number;
  facturas_pendientes: number;
  productos: ProductoComprado[];
  usuarios: string[];
}

export interface Cobro {
  id: number;
  factura_id: number;
  fecha: string;
  monto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  asiento_id: number | null;
  nota: string | null;
  recibo_id?: number | null;
  recibo_numero?: number | null;
  banco_id?: number | null;
  banco_nombre?: string | null;
  referencia?: string | null;
}

export interface CompraLineaInput {
  producto_id: number;
  cantidad: number;
  costo_unitario: number;
  actualizarCosto?: boolean;
}

export interface CompraLinea extends CompraLineaInput {
  id: number;
  subtotal: number;
  producto_nombre?: string;
}

export interface NuevaCompraInput {
  fecha: string;
  /** Proveedor guardado. Si no viene, se busca o se crea por nombre. */
  proveedor_id?: number;
  proveedor?: string;
  /** NCF de la factura del proveedor (para el 606). */
  ncf?: string;
  condicion_pago: "CONTADO" | "CREDITO";
  lineas: CompraLineaInput[];
  /** Dara Frituras: piezas compradas (pierna de salami...), entran al Control de piezas. */
  piezas?: CompraPiezaLinea[];
  /** Quien registra la compra (lo pone la nube); hace falta si trae piezas. */
  autor?: Autor;
  /** Se pago con el efectivo de esta jornada de caja (solo de contado): sale del cuadre. */
  caja_sesion_id?: number | null;
}

export interface CompraPiezaLinea {
  mercancia_id: number;
  cantidad: number;
  /** Lo que costo cada pieza. */
  costo_unitario: number;
  ganancia_pct: number;
}

export interface Compra {
  id: number;
  numero: number;
  fecha: string;
  proveedor: string;
  proveedor_id?: number | null;
  ncf?: string | null;
  condicion_pago: "CONTADO" | "CREDITO";
  total: number;
  estado: "PENDIENTE" | "PAGADA";
  asiento_id: number | null;
  creado_en: string;
  pagado?: number;
}

export interface CompraDetalle extends Compra {
  lineas: CompraLinea[];
  /** Piezas que entraron con esta compra (Dara Frituras). */
  piezas?: { mercancia_nombre: string; pieza: string; cantidad: number; subtotal: number }[];
}

export interface Proveedor {
  id: number;
  nombre: string;
  telefono: string | null;
  direccion: string | null;
  rnc: string | null;
  contacto: string | null;
  notas: string | null;
  activo: number;
  creado_en: string;
}

export interface ProveedorConResumen extends Proveedor {
  compras: number;
  total_comprado: number;
  ultima_compra: string | null;
  por_pagar: number;
  productos: number;
}

/** Datos de la relacion producto <-> proveedor, con lo calculado del historial de compras. */
export interface RelacionProductoProveedor {
  producto_id: number;
  producto_nombre: string;
  producto_codigo: string;
  costo_promedio: number;
  proveedor_id: number;
  proveedor_nombre: string;
  proveedor_activo: number;
  codigo_proveedor: string | null;
  precio_referencia: number | null;
  ultimo_precio: number | null;
  ultima_fecha: string | null;
  cantidad_total: number;
  veces: number;
  precio_min: number | null;
  precio_max: number | null;
}

export interface PrecioHistorico {
  compra_id: number;
  compra_numero: number;
  fecha: string;
  proveedor_id: number | null;
  proveedor_nombre: string;
  producto_id: number;
  producto_nombre: string;
  cantidad: number;
  costo_unitario: number;
  subtotal: number;
}

export interface PagoCompra {
  id: number;
  compra_id: number;
  fecha: string;
  monto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  asiento_id: number | null;
}

export interface NuevoComprobanteVariosInput {
  tipo: TipoComprobanteVarios;
  fecha: string;
  concepto: string;
  contraparte?: string;
  monto: number;
  aplicaItbis: boolean;
  cuenta_id: number;
  metodo: "CAJA" | "BANCO";
  /** VERSION_CODIGOS_NCF de la pantalla que pide. */
  codigos_ncf?: number;
}

export interface ComprobanteVarios {
  id: number;
  tipo: TipoComprobanteVarios;
  ncf: string;
  fecha: string;
  concepto: string;
  contraparte: string | null;
  monto: number;
  itbis: number;
  total: number;
  cuenta_id: number;
  cuenta_nombre?: string;
  metodo: "CAJA" | "BANCO";
  asiento_id: number | null;
  creado_en: string;
}

export interface EnvaseSaldo {
  cliente_id: number;
  producto_id: number;
  producto_nombre: string;
  cantidad: number;
  fianza_total: number;
}

export interface CompanyConfig {
  id: 1;
  nombre_empresa: string;
  rnc: string | null;
  direccion: string | null;
  telefono: string | null;
  itbis_rate: number;
  /** Tipo de negocio: "gas" (gas, oxigeno y agua) o "colmado". */
  rubro?: Rubro;
  /** Mensaje al pie de la factura en hoja carta. */
  pie_factura?: string | null;
}

export type Rubro = "gas" | "colmado";

export interface ApiError {
  message: string;
}

export type RolUsuario = "ADMIN" | "CAJERO";

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: RolUsuario;
  activo: number;
}

export interface SesionUsuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: RolUsuario;
}

// ---------- Caja: aperturas, cierres y movimientos ----------

export type MetodoCaja = "EFECTIVO" | "TARJETA" | "TRANSFERENCIA" | "CHEQUE";

/** Quien hace la operacion. En la nube lo pone el servidor desde la sesion. */
export interface Autor {
  id?: number | null;
  nombre: string;
  rol?: "ADMIN" | "CAJERO";
}

export interface Caja {
  id: number;
  nombre: string;
  activa: number;
  creado_en: string;
  /** Jornada abierta ahora mismo, si hay. */
  sesion_abierta_id?: number | null;
  abierta_por_nombre?: string | null;
  abierta_en?: string | null;
}

export type MotivoMovimientoCaja = "FONDO_BANCO" | "APORTE" | "DEPOSITO_BANCO" | "GASTO" | "RETIRO_DUENO";

export interface MovimientoCaja {
  id: number;
  sesion_id: number;
  tipo: "ENTRADA" | "SALIDA";
  /** COMPRA: compra a un proveedor pagada con el efectivo de la caja (se registra en Compras). */
  motivo: MotivoMovimientoCaja | "COMPRA" | "NOMINA";
  concepto: string | null;
  monto: number;
  usuario_nombre: string;
  creado_en: string;
}

/** Totales de una jornada. Al cerrar se guarda tal cual y ya no cambia. */
export interface ResumenCaja {
  monto_inicial: number;
  ventas: {
    cantidad: number;
    total_general: number;
    subtotal: number;
    descuentos: number;
    itbis: number;
    fianzas: number;
    por_metodo: Record<MetodoCaja | "CREDITO", number>;
  };
  anuladas: { cantidad: number; total: number };
  /** Facturas de jornadas anteriores anuladas en esta, pagadas en efectivo: salio dinero de esta caja. */
  devoluciones_efectivo: number;
  cobros: Record<MetodoCaja, number> & { total: number };
  entradas: number;
  salidas: number;
  reembolsos_envases: number;
  /** Lineas vendidas a otro precio y lo que se dejo de cobrar (los cierres viejos no lo traen). */
  precios_cambiados?: { cantidad: number; rebaja: number };
  /** Lo vendido por categoria y lo que fue plato del dia (los cierres viejos no lo traen). */
  por_categoria?: { nombre: string; total: number }[];
  platos_dia?: number;
  efectivo_esperado: number;
}

export type ResultadoCierre = "CUADRE" | "SOBRANTE" | "FALTANTE";

export interface SesionCaja {
  id: number;
  caja_id: number;
  caja_nombre?: string;
  estado: "ABIERTA" | "CERRADA";
  abierta_en: string;
  abierta_por_id: number | null;
  abierta_por_nombre: string;
  monto_inicial: number;
  cerrada_en: string | null;
  cerrada_por_id: number | null;
  cerrada_por_nombre: string | null;
  efectivo_esperado: number | null;
  efectivo_contado: number | null;
  diferencia: number | null;
  observaciones: string | null;
  /** Resumen congelado al cerrar (o calculado en vivo si esta abierta). */
  resumen: ResumenCaja;
  /** Resultado considerando la ultima correccion administrativa, si la hubo. */
  resultado: ResultadoCierre | null;
  diferencia_final: number | null;
  efectivo_contado_final: number | null;
  correcciones: number;
}

export interface CorreccionCierre {
  id: number;
  sesion_id: number;
  usuario_nombre: string;
  motivo: string;
  efectivo_contado_anterior: number;
  efectivo_contado_nuevo: number;
  diferencia_nueva: number;
  creado_en: string;
}

export interface RegistroAuditoria {
  id: number;
  fecha: string;
  usuario_nombre: string;
  accion: string;
  entidad: string;
  entidad_id: number | null;
  detalle: string | null;
}

export interface DetalleCierre extends SesionCaja {
  facturas: { id: number; numero: number; ncf: string | null; cliente_nombre: string; condicion_pago: string; metodo_pago: string | null; total: number; estado: string; creado_en: string; creado_por: string | null }[];
  anuladas_detalle: { id: number; numero: number; ncf: string | null; total: number; metodo_pago: string | null; condicion_pago: string; de_otra_jornada: number }[];
  cobros_detalle: { id: number; factura_id: number; ncf: string | null; monto: number; metodo: string; fecha: string }[];
  movimientos: MovimientoCaja[];
  reembolsos: { id: number; cliente_nombre: string; producto_nombre: string; cantidad: number; monto_reembolsado: number; fecha: string }[];
  historial_correcciones: CorreccionCierre[];
  auditoria: RegistroAuditoria[];
}

export interface FiltrosCierres {
  desde?: string;
  hasta?: string;
  cajero?: string;
  caja_id?: number;
  estado?: "ABIERTA" | ResultadoCierre;
  metodo?: MetodoCaja | "CREDITO";
}

export interface ListaCierres {
  cierres: SesionCaja[];
  totales: {
    jornadas: number;
    ventas: number;
    efectivo: number;
    tarjeta: number;
    transferencia: number;
    cheque: number;
    credito: number;
    devoluciones: number;
    entradas: number;
    salidas: number;
    sobrantes: number;
    faltantes: number;
  };
  cajeros: string[];
}

// ---------- Recibos de cobro (varias facturas) ----------

export interface FacturaPendiente {
  id: number;
  numero: number;
  ncf: string | null;
  fecha: string;
  total: number;
  cobrado: number;
  saldo: number;
  dias: number;
}

export interface NuevoReciboInput {
  cliente_id: number;
  fecha: string;
  monto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  banco_id?: number | null;
  referencia?: string;
  nota?: string;
  /** A que facturas va el pago. Si no se indica, se paga de la mas vieja a la mas nueva. */
  aplicaciones?: { factura_id: number; monto: number }[];
  caja_sesion_id?: number | null;
  creado_por?: string;
}

export interface ReciboCobro {
  id: number;
  numero: number;
  cliente_id: number;
  cliente_nombre?: string;
  fecha: string;
  monto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  banco_id: number | null;
  banco_nombre?: string | null;
  referencia: string | null;
  nota: string | null;
  asiento_id: number | null;
  caja_sesion_id: number | null;
  creado_por: string | null;
  creado_en: string;
  facturas?: number;
}

export interface ReciboDetalle extends ReciboCobro {
  cliente_rnc?: string | null;
  aplicaciones: { factura_id: number; monto: number; numero: number; ncf: string | null; fecha: string; total: number; saldo_despues: number }[];
}

// ---------- Reportes ----------

export interface CxcCliente {
  cliente_id: number;
  cliente_nombre: string;
  telefono: string | null;
  facturas: number;
  total_adeudado: number;
  b0_30: number;
  b31_60: number;
  b61_90: number;
  b90: number;
  dias_max: number;
  ultima_factura: string;
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  resumen: {
    facturas: number;
    clientes: number;
    subtotal: number;
    descuentos: number;
    itbis: number;
    fianzas: number;
    total: number;
    contado: number;
    credito: number;
    efectivo: number;
    tarjeta: number;
    transferencia: number;
    cheque: number;
    promedio: number;
    costo: number;
    ganancia: number;
    anuladas: number;
    total_anulado: number;
  };
  porProducto: { producto_id: number; codigo: string; nombre: string; categoria: string; cantidad: number; venta: number; itbis: number; descuentos: number; costo: number; ganancia: number }[];
  porVendedor: { vendedor: string; facturas: number; subtotal: number; total: number; promedio: number }[];
  porCliente: { cliente_id: number; nombre: string; facturas: number; subtotal: number; total: number }[];
  porDia: { fecha: string; facturas: number; subtotal: number; itbis: number; total: number }[];
}

// Un comprobante electronico con valor fiscal (modo real y con su e-NCF): factura o nota de credito E34.
// Los montos son los que se mandaron a la DGII (los de la nota van en positivo; al sumar se restan).
export interface ComprobanteElectronico {
  id: number;
  factura_id: number;
  factura_numero: number;
  clase: "FACTURA" | "NOTA_CREDITO";
  tipo: string;
  ncf: string;
  /** En la nota de credito: el e-NCF de la factura que modifica. */
  ncf_modificado: string | null;
  fecha: string;
  cliente: string;
  rnc: string | null;
  condicion_pago: "CONTADO" | "CREDITO";
  subtotal: number;
  itbis: number;
  fianza: number;
  total: number;
  estado: "ACEPTADO" | "EN_PROCESO";
  anulada: boolean;
  /** En la factura: el e-NCF de su nota de credito, si ya salio. */
  nota_ncf: string | null;
  codigo_seguridad: string | null;
}

export interface ReporteComprobantesElectronicos {
  /** Fecha del primer comprobante electronico de la empresa (para pedir "Todas"). */
  primera: string | null;
  comprobantes: ComprobanteElectronico[];
}

// ---------- Gastos y cuentas por pagar ----------

// Tipos de bienes y servicios comprados del formato 606 de la DGII.
export const TIPOS_DGII_606: [string, string][] = [
  ["01", "Gastos de personal"],
  ["02", "Gastos por trabajos, suministros y servicios"],
  ["03", "Arrendamientos"],
  ["04", "Gastos de activos fijos"],
  ["05", "Gastos de representación"],
  ["06", "Otras deducciones admitidas"],
  ["07", "Gastos financieros"],
  ["08", "Gastos extraordinarios"],
  ["09", "Compras y gastos que forman parte del costo de venta"],
  ["10", "Adquisiciones de activos"],
  ["11", "Gastos de seguros"],
];
export const esTipoDgii = (codigo: unknown): codigo is string => TIPOS_DGII_606.some(([c]) => c === codigo);

export interface TipoGasto {
  id: number;
  nombre: string;
  cuenta_id: number;
  /** Codigo DGII (606) que se pone por defecto a los gastos de este tipo. */
  tipo_dgii?: string | null;
  cuenta_codigo?: string;
  cuenta_nombre?: string;
  activo: number;
  usos?: number;
}

export interface NuevoGastoInput {
  fecha: string;
  tipo_dgii?: string | null;
  vence?: string | null;
  proveedor_id?: number | null;
  /** Nombre del suplidor si no esta guardado (se crea solo). */
  suplidor?: string;
  rnc?: string;
  ncf?: string;
  tipo_gasto_id: number;
  concepto?: string;
  subtotal: number;
  itbis?: number;
  condicion_pago: "CONTADO" | "CREDITO";
  metodo?: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  banco_id?: number | null;
  referencia?: string;
  creado_por?: string;
}

export interface Gasto {
  id: number;
  numero: number;
  /** Tipo de bienes y servicios del 606 de la DGII (01 a 11). */
  tipo_dgii?: string | null;
  fecha: string;
  vence: string | null;
  proveedor_id: number | null;
  suplidor: string;
  rnc: string | null;
  ncf: string | null;
  tipo_gasto_id: number;
  tipo_nombre?: string;
  cuenta_codigo?: string;
  cuenta_nombre?: string;
  concepto: string | null;
  subtotal: number;
  itbis: number;
  total: number;
  condicion_pago: "CONTADO" | "CREDITO";
  estado: "PENDIENTE" | "PAGADA" | "ANULADA";
  asiento_id: number | null;
  creado_por: string | null;
  creado_en: string;
  pagado?: number;
  saldo?: number;
}

export interface PagoGasto {
  id: number;
  gasto_id: number;
  fecha: string;
  monto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "CHEQUE";
  banco_id: number | null;
  banco_nombre?: string | null;
  referencia: string | null;
  asiento_id: number | null;
}

export interface GastoDetalle extends Gasto {
  saldo: number;
  pagos: PagoGasto[];
}

export interface ResumenGastoTipo {
  tipo_gasto_id: number;
  nombre: string;
  cuenta_codigo: string;
  cantidad: number;
  subtotal: number;
  itbis: number;
  total: number;
  pendiente: number;
}

export interface CxpDocumento {
  origen: "COMPRA" | "GASTO";
  id: number;
  numero: number;
  fecha: string;
  vence: string | null;
  proveedor_id: number | null;
  suplidor: string;
  ncf: string | null;
  detalle: string;
  total: number;
  pagado: number;
  saldo: number;
  dias: number;
}

export interface CxpSuplidor {
  proveedor_id: number | null;
  suplidor: string;
  documentos: number;
  total_adeudado: number;
  b0_30: number;
  b31_60: number;
  b61_90: number;
  b90: number;
  dias_max: number;
}

// ---------- Bancos y conciliacion ----------

export interface Banco {
  id: number;
  nombre: string;
  numero_cuenta: string | null;
  cuenta_id: number;
  cuenta_codigo?: string;
  cuenta_nombre?: string;
  activo: number;
  saldo_libros?: number;
  sin_conciliar?: number;
  ultimo_estado?: string | null;
}

export interface LineaLibroBanco {
  id: number;
  asiento_id: number;
  asiento_numero: number;
  fecha: string;
  concepto: string;
  descripcion: string | null;
  monto: number;
  referencia: string | null;
  movimiento_id: number | null;
}

export interface MovimientoBancoInput {
  fecha: string;
  descripcion?: string;
  referencia?: string;
  monto: number;
}

export interface MovimientoBanco {
  id: number;
  banco_id: number;
  fecha: string;
  descripcion: string | null;
  referencia: string | null;
  monto: number;
  asiento_linea_id: number | null;
  asiento_numero?: number | null;
  asiento_concepto?: string | null;
  importado_en: string;
}

export interface DatosConciliacion {
  banco: Banco;
  desde: string;
  hasta: string;
  libros: LineaLibroBanco[];
  movimientos: MovimientoBanco[];
  resumen: { saldo_libros: number; conciliados: number; solo_banco: number; solo_banco_monto: number; solo_libros: number; solo_libros_monto: number };
}

export interface ResultadoImportacion {
  nuevos: number;
  repetidos: number;
  conciliados: number;
}

/** Lo que debe un cliente de una botella fiada (fiadas - devueltas). */
export interface SaldoBotellaFiada {
  cliente_id: number;
  cliente_nombre: string;
  cliente_telefono: string | null;
  producto_id: number;
  producto_nombre: string;
  fiadas: number;
  devueltas: number;
  pendientes: number;
  ultima_fecha: string;
}

export interface MovimientoBotellaFiada {
  id: number;
  cliente_id: number;
  cliente_nombre: string;
  producto_id: number;
  producto_nombre: string;
  tipo: "FIADO" | "DEVOLUCION";
  cantidad: number;
  fecha: string;
  nota: string | null;
  creado_por: string | null;
}

export interface BotellaFiadaInput {
  cliente_id: number;
  producto_id: number;
  cantidad: number;
  fecha?: string;
  nota?: string | null;
  creado_por?: string | null;
}

/** Categoria propia de los productos (pestana de la caja) y cuantos productos activos tiene. */
export interface CategoriaPropia {
  nombre: string;
  productos: number;
  /** Cuentas contables de la categoria (ventas, costo e inventario). */
  cuenta_ingreso?: string | null;
  cuenta_costo?: string | null;
  cuenta_inventario?: string | null;
}

// ---------- Nomina ----------
export type FrecuenciaPago = "SEMANAL" | "QUINCENAL" | "MENSUAL";

export interface Empleado {
  id: number;
  nombre: string;
  cedula: string | null;
  cargo: string | null;
  telefono: string | null;
  frecuencia: FrecuenciaPago;
  /** Lo que gana en cada pago (por semana, quincena o mes segun su frecuencia). */
  sueldo: number;
  fecha_ingreso: string | null;
  notas: string | null;
  activo: number;
  /** Cuantas veces se le ha pagado. */
  pagos?: number;
}

export interface EmpleadoInput {
  id?: number;
  nombre: string;
  cedula?: string | null;
  cargo?: string | null;
  telefono?: string | null;
  frecuencia: FrecuenciaPago;
  sueldo: number;
  fecha_ingreso?: string | null;
  notas?: string | null;
  activo?: number;
}

export interface NominaLineaInput {
  empleado_id: number;
  sueldo: number;
  /** Horas extras, bonos, propinas... */
  extras: number;
  /** Adelantos, faltas, prestamos... */
  descuentos: number;
  nota?: string;
}

export interface NuevaNominaInput {
  /** Dia que se paga. */
  fecha: string;
  /** Periodo que se paga. */
  desde: string;
  hasta: string;
  frecuencia: FrecuenciaPago;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "CHEQUE";
  banco_id?: number | null;
  referencia?: string;
  /** Si se paga con el dinero de una caja abierta, sale de su efectivo. */
  caja_sesion_id?: number | null;
  notas?: string;
  lineas: NominaLineaInput[];
  autor?: Autor;
}

export interface NominaLinea {
  id: number;
  nomina_id: number;
  empleado_id: number;
  empleado_nombre: string;
  cargo: string | null;
  sueldo: number;
  extras: number;
  descuentos: number;
  neto: number;
  nota: string | null;
}

export interface Nomina {
  id: number;
  numero: number;
  fecha: string;
  desde: string;
  hasta: string;
  frecuencia: FrecuenciaPago;
  total_sueldos: number;
  total_extras: number;
  total_descuentos: number;
  total_neto: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "CHEQUE";
  banco_id: number | null;
  banco_nombre?: string | null;
  referencia: string | null;
  caja_sesion_id: number | null;
  estado: "PAGADA" | "ANULADA";
  notas: string | null;
  asiento_id: number | null;
  creado_por: string | null;
  empleados?: number;
}

export interface NominaDetalle extends Nomina {
  lineas: NominaLinea[];
}
