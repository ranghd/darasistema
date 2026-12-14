// Adaptador de SOLO LECTURA (con escritura simulada en memoria) usado unicamente
// cuando la app corre como pagina web normal (sin Electron), para poder revisar
// visualmente las pantallas en el navegador integrado durante el desarrollo.
// La app real siempre usa window.api expuesto por electron/preload.ts.
import type { ComprobanteElectronico, ReporteComprobantesElectronicos, EcfAjustes, EcfDocumento, EcfEstado, EcfPrueba, EcfRango, EcfSinEmitir, Empleado, EmpleadoInput, Nomina, NominaDetalle, NuevaNominaInput, BotellaFiadaInput, CategoriaPropia, CambioPlato, CompraPiezasInput, Mercancia, MercanciaInput, MercanciaResumen, MovimientoBotellaFiada, NotaFactura, Pieza, PlatoDia, PrecioCambiado, ReportePlato, SaldoBotellaFiada,
  AsientoConLineas,
  Autor,
  Caja,
  DetalleCierre,
  FiltrosCierres,
  ListaCierres,
  MotivoMovimientoCaja,
  MovimientoCaja,
  SesionCaja,
  ConfigImpresion,
  EstadoImpresora,
  ImpresoraInfo,
  ResultadoImpresion,
  Compra,
  Banco,
  Cliente,
  Cobro,
  CxcCliente,
  CxpDocumento,
  CxpSuplidor,
  DatosConciliacion,
  FacturaPendiente,
  Gasto,
  GastoDetalle,
  MovimientoBancoInput,
  NuevoGastoInput,
  NuevoReciboInput,
  ReciboCobro,
  ReciboDetalle,
  ReporteVentas,
  ResultadoImportacion,
  ResumenGastoTipo,
  TipoGasto,
  Cuenta,
  Factura,
  FacturaDetalle,
  FiltrosHistorial,
  HistorialCliente,
  MovimientoMayor,
  NcfSecuencia,
  PrecioHistorico,
  Proveedor,
  ProveedorConResumen,
  RelacionProductoProveedor,
  Producto,
  ResumenCliente,
  SaldoCuenta,
  Usuario,
} from "./types";

const cuentas: Cuenta[] = [
  { id: 1, codigo: "1", nombre: "ACTIVO", tipo: "ACTIVO", padre_id: null, naturaleza: "DEUDORA", es_movimiento: 0, activo: 1 },
  { id: 3, codigo: "1.1.01", nombre: "Caja General", tipo: "ACTIVO", padre_id: 1, naturaleza: "DEUDORA", es_movimiento: 1, activo: 1 },
  { id: 4, codigo: "1.1.02", nombre: "Banco", tipo: "ACTIVO", padre_id: 1, naturaleza: "DEUDORA", es_movimiento: 1, activo: 1 },
  { id: 5, codigo: "1.1.03", nombre: "Cuentas por Cobrar Clientes", tipo: "ACTIVO", padre_id: 1, naturaleza: "DEUDORA", es_movimiento: 1, activo: 1 },
  { id: 9, codigo: "2", nombre: "PASIVO", tipo: "PASIVO", padre_id: null, naturaleza: "ACREEDORA", es_movimiento: 0, activo: 1 },
  { id: 12, codigo: "2.1.02", nombre: "ITBIS por Pagar", tipo: "PASIVO", padre_id: 9, naturaleza: "ACREEDORA", es_movimiento: 1, activo: 1 },
  { id: 14, codigo: "3", nombre: "PATRIMONIO", tipo: "PATRIMONIO", padre_id: null, naturaleza: "ACREEDORA", es_movimiento: 0, activo: 1 },
  { id: 17, codigo: "4", nombre: "INGRESOS", tipo: "INGRESOS", padre_id: null, naturaleza: "ACREEDORA", es_movimiento: 0, activo: 1 },
  { id: 18, codigo: "4.1.01", nombre: "Ingresos por Venta de Gas", tipo: "INGRESOS", padre_id: 17, naturaleza: "ACREEDORA", es_movimiento: 1, activo: 1 },
  { id: 21, codigo: "5", nombre: "COSTOS", tipo: "COSTOS", padre_id: null, naturaleza: "DEUDORA", es_movimiento: 0, activo: 1 },
  { id: 25, codigo: "6", nombre: "GASTOS", tipo: "GASTOS", padre_id: null, naturaleza: "DEUDORA", es_movimiento: 0, activo: 1 },
];

const clientes: Cliente[] = [
  { id: 1, codigo: "CLI-0001", nombre: "Colmado Dona Maria (vista previa)", rnc_cedula: "001-1234567-8", tipo: "FISICA", telefono: "809-555-1201", email: null, direccion: "Villa Mella", activo: 1, creado_en: new Date().toISOString() },
  { id: 2, codigo: "CLI-0002", nombre: "Clinica San Rafael SRL", rnc_cedula: "1-01-98765-2", tipo: "JURIDICA", telefono: "809-555-1340", email: "compras@sanrafael.do", direccion: "Santo Domingo", activo: 1, creado_en: new Date().toISOString() },
];

const productos: Producto[] = [
  { id: 1, codigo: "GAS-25", nombre: "Cilindro de Gas Propano 25 lb", categoria: "GAS", unidad: "CILINDRO", precio_contenido: 650, costo_contenido: 420, maneja_envase: 1, fianza_envase: 1500, itbis_rate: 0.18, cuenta_ingreso_id: 18, cuenta_costo_id: 21, cuenta_inventario_id: 3, existencia: 40, activo: 1 },
  { id: 5, codigo: "AGUA-5G", nombre: "Botellon de Agua Purificada 5 Gal", categoria: "AGUA", unidad: "BOTELLON", precio_contenido: 90, costo_contenido: 35, maneja_envase: 1, fianza_envase: 350, itbis_rate: 0.18, cuenta_ingreso_id: 18, cuenta_costo_id: 21, cuenta_inventario_id: 3, existencia: 120, activo: 1 },
];

const facturas: Factura[] = [
  { id: 1, numero: 1, ncf: "B0100000001", cliente_id: 1, fecha: new Date().toISOString().slice(0, 10), condicion_pago: "CONTADO", metodo_pago: "EFECTIVO", subtotal: 650, itbis: 117, fianza_total: 1500, total: 2267, estado: "PAGADA", asiento_id: 1, nota_credito_ncf: null, nota_debito_ncf: null, creado_en: new Date().toISOString(), cliente_nombre: clientes[0].nombre, cobrado: 0 },
];

const ncfSecuencias: NcfSecuencia[] = [
  { id: 1, tipo: "B01", prefijo: "B01", desde: 1, hasta: 500, actual: 2, vencimiento: "2026-12-31", activo: 1 },
  { id: 2, tipo: "B02", prefijo: "B02", desde: 1, hasta: 2000, actual: 1, vencimiento: "2026-12-31", activo: 1 },
];

// Comprobantes electronicos de ejemplo: [dias atras, tipo, cliente, RNC, total con ITBIS, e-NCF que modifica]. Negocios inventados.
const comprobantesElectronicos: ComprobanteElectronico[] = (
  [
    [0, "E32", "Consumidor Final", null, 1300],
    [1, "E31", "Clinica Ejemplo SRL", "1-01-00000-1", 23600],
    [2, "E34", "Taller El Ejemplo", "1-01-00000-2", 2600, "E310000000014"],
    [3, "E32", "Consumidor Final", null, 2400],
    [4, "E45", "Hospital Municipal de Ejemplo", "4-01-00000-3", 35400],
    [5, "E31", "Taller El Ejemplo", "1-01-00000-2", 6500],
    [6, "E32", "Consumidor Final", null, 650],
    [8, "E31", "Constructora Modelo SRL", "1-01-00000-4", 47200],
    [10, "E32", "Consumidor Final", null, 1300],
    [12, "E31", "Clinica Ejemplo SRL", "1-01-00000-1", 11800],
    [20, "E32", "Consumidor Final", null, 3900],
    [24, "E31", "Constructora Modelo SRL", "1-01-00000-4", 18880],
  ] as [number, string, string, string | null, number, string?][]
).map(([dias, tipo, cliente, rnc, total, modifica], i, todos) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  const subtotal = Math.round((total / 1.18) * 100) / 100;
  // los numeros van subiendo con la fecha, cada tipo con los suyos
  const numero = todos.slice(i).filter((x) => x[1] === tipo).length + (tipo === "E31" ? 10 : 0);
  return {
    id: i + 1, factura_id: 1, factura_numero: modifica ? 57 : 62 - i, clase: modifica ? "NOTA_CREDITO" : "FACTURA", tipo, ncf: `${tipo}${String(numero).padStart(10, "0")}`, ncf_modificado: modifica ?? null,
    fecha: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, cliente, rnc, condicion_pago: rnc ? "CREDITO" : "CONTADO",
    subtotal, itbis: Math.round((total - subtotal) * 100) / 100, fianza: 0, total, estado: i === 0 ? "EN_PROCESO" : "ACEPTADO", anulada: false, nota_ncf: null, codigo_seguridad: "EJEMPL",
  };
});

function warn() {
  // eslint-disable-next-line no-console
  console.warn("[mockApi] Vista previa en navegador: los datos son de ejemplo y no se guardan.");
}

export const mockApi = {
  cuentas: {
    listar: async () => cuentas,
    crear: async (data: any) => { warn(); return { id: Date.now(), ...data }; },
    actualizar: async (_id: number, data: any) => { warn(); return data; },
    saldos: async (..._args: any[]): Promise<SaldoCuenta[]> => [],
  },
  asientos: {
    listar: async (..._args: any[]) => [],
    crear: async (..._args: any[]) => { warn(); return 1; },
    libroMayor: async (..._args: any[]): Promise<MovimientoMayor[]> => [],
    deFactura: async (..._args: any[]): Promise<AsientoConLineas[]> => [],
    balanceComprobacion: async (..._args: any[]) =>
      cuentas
        .filter((c) => c.es_movimiento)
        .map((c) => ({ id: c.id, codigo: c.codigo, nombre: c.nombre, tipo: c.tipo, naturaleza: c.naturaleza, total_debito: 1000, total_credito: 1000 })),
  },
  clientes: {
    listar: async (..._args: any[]) => clientes,
    historial: async (_id: number, _filtros?: FiltrosHistorial): Promise<HistorialCliente> => ({ filas: [], total: 0, sumaTotal: 0, pagina: 1, porPagina: 25 }),
    resumen: async (_id: number): Promise<ResumenCliente> => ({ compras: 0, anuladas: 0, total_gastado: 0, ticket_promedio: 0, primera_compra: null, ultima_compra: null, saldo_pendiente: 0, facturas_pendientes: 0, productos: [], usuarios: [] }),
    obtener: async (id: number, ..._rest: any[]) => clientes.find((c) => c.id === id),
    estadoCuenta: async (..._args: any[]) => ({ facturas, envases: [] }),
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ...data }; },
    actualizar: async (_id: number, data: any, ..._rest: any[]) => { warn(); return data; },
    eliminar: async (_id: number): Promise<{ borrado: boolean }> => { warn(); return { borrado: false }; },
  },
  productos: {
    listar: async (..._args: any[]) => productos,
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ...data }; },
    actualizar: async (_id: number, data: any, ..._rest: any[]) => { warn(); return data; },
    eliminar: async (_id: number, _data?: any): Promise<{ borrado: boolean }> => { warn(); return { borrado: false }; },
  },
  facturas: {
    listar: async (..._args: any[]) => facturas,
    obtener: async (id: number, ..._rest: any[]) => ({ ...facturas.find((f) => f.id === id)!, lineas: [] } as FacturaDetalle),
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), numero: 99, ncf: "B0100000099", ...data }; },
    anular: async (id: number, _motivo?: string, _cajaSesionId?: number | null, ..._rest: any[]) => facturas.find((f) => f.id === id),
    agregarNotaDebito: async (data: any, ..._rest: any[]) => { warn(); return { ...facturas.find((f) => f.id === data.factura_id), nota_debito_ncf: "B0300000001" }; },
    agregarNotaCredito: async (data: any, ..._rest: any[]) => { warn(); return { ...facturas.find((f) => f.id === data.factura_id), nota_credito_ncf: "B0400000001" }; },
    devolver: async (_data: { factura_id: number; lineas: { linea_id: number; cantidad: number }[]; motivo: string; caja_sesion_id?: number | null }): Promise<any> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  comprobantes: {
    listar: async (..._args: any[]) => [],
    registrar: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ncf: `${data.tipo}00000001`, ...data }; },
  },
  platos: {
    listar: async (_fecha: string): Promise<PlatoDia[]> => [],
    guardar: async (_data: any): Promise<PlatoDia | null> => { warn(); return null; },
    quitar: async (_data: any): Promise<boolean> => { warn(); return true; },
    copiar: async (_data: any): Promise<number> => { warn(); return 0; },
    reporte: async (_desde: string, _hasta: string): Promise<ReportePlato[]> => [],
    cambios: async (_desde: string, _hasta: string): Promise<CambioPlato[]> => [],
  },
  piezas: {
    resumen: async (): Promise<MercanciaResumen[]> => [],
    historial: async (_desde: string, _hasta: string): Promise<Pieza[]> => [],
    comprar: async (_data: CompraPiezasInput): Promise<boolean> => { warn(); return true; },
    terminar: async (_data: { pieza_id: number; autor?: unknown }): Promise<Pieza | null> => { warn(); return null; },
    quitar: async (_data: { mercancia_id: number; autor?: unknown }): Promise<boolean> => { warn(); return true; },
  },
  empleados: {
    listar: async (): Promise<Empleado[]> => [],
    guardar: async (_data: EmpleadoInput): Promise<Empleado> => { warn(); throw new Error("No disponible en vista previa"); },
    eliminar: async (_id: number): Promise<{ borrado: boolean }> => { warn(); return { borrado: true }; },
  },
  nomina: {
    listar: async (_filtros?: { desde?: string; hasta?: string; empleado_id?: number }): Promise<Nomina[]> => [],
    obtener: async (_id: number): Promise<NominaDetalle | undefined> => undefined,
    ultimosPagos: async (): Promise<{ empleado_id: number; hasta: string; fecha: string }[]> => [],
    pagar: async (_data: NuevaNominaInput): Promise<NominaDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
    anular: async (_data: { id: number; motivo: string; autor?: unknown }): Promise<NominaDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  ecf: {
    estado: async (): Promise<EcfEstado> => ({ modo: "apagado" }),
    obtener: async (_facturaId: number): Promise<EcfDocumento | null> => null,
    emitir: async (_facturaId: number): Promise<EcfDocumento> => { warn(); throw new Error("No disponible en vista previa"); },
    consultar: async (_facturaId: number): Promise<EcfDocumento | null> => null,
    reenviar: async (_facturaId: number, _clase?: string): Promise<EcfDocumento> => { warn(); throw new Error("No disponible en vista previa"); },
    registrarManual: async (_data: { factura_id: number; ncf: string }): Promise<EcfDocumento> => { warn(); throw new Error("No disponible en vista previa"); },
    obtenerNota: async (_facturaId: number): Promise<EcfDocumento | null> => null,
    emitirNota: async (_facturaId: number): Promise<EcfDocumento | null> => null,
    enviarNota: async (_facturaId: number): Promise<EcfDocumento> => { warn(); throw new Error("No disponible en vista previa"); },
    pendientes: async (): Promise<(EcfDocumento & { factura_numero: number; factura_fecha: string; factura_total: number })[]> => [],
    rangos: async (): Promise<EcfRango[]> => [
      { prefijo: "E31", nombre: "Factura de Credito Fiscal Electronica", desde: 1, hasta: 150, usados: 12, disponibles: 138, porcentajeUso: 8, vence: "2027-12-31", activo: true },
      { prefijo: "E32", nombre: "Factura de Consumo Electronica", desde: 1, hasta: 50000, usados: 0, disponibles: 50000, porcentajeUso: 0, vence: null, activo: true },
    ],
    ajustes: async (): Promise<EcfAjustes> => ({ modo: "apagado", falta: [], listo: true }),
    cambiarModo: async (_data: { modo: string; autor?: unknown }): Promise<EcfAjustes> => { warn(); return { modo: "apagado", falta: [], listo: true }; },
    probar: async (): Promise<EcfPrueba> => ({ ok: false, mensaje: "No disponible en vista previa", numero: null }),
    sinEmitir: async (): Promise<EcfSinEmitir[]> => [],
    reintentarTodas: async (): Promise<{ intentadas: number; salieron: number; siguenSinSalir: number }> => ({ intentadas: 0, salieron: 0, siguenSinSalir: 0 }),
  },
  mercancias: {
    guardar: async (_data: MercanciaInput): Promise<Mercancia | null> => { warn(); return null; },
    quitar: async (_data: { id: number; autor?: unknown }): Promise<boolean> => { warn(); return true; },
  },
  notas: {
    listar: async (_desde?: string, _hasta?: string): Promise<NotaFactura[]> => [],
  },
  cobros: {
    listarPorFactura: async (..._args: any[]): Promise<Cobro[]> => [],
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ...data }; },
  },
  recibos: {
    pendientes: async (_clienteId: number): Promise<FacturaPendiente[]> => [],
    crear: async (_data: NuevoReciboInput): Promise<ReciboDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
    listar: async (_filtros?: { cliente_id?: number; desde?: string; hasta?: string }): Promise<ReciboCobro[]> => [],
    obtener: async (_id: number): Promise<ReciboDetalle | undefined> => undefined,
  },
  tiposGasto: {
    listar: async (): Promise<TipoGasto[]> => [],
    crear: async (_data: { nombre: string; cuenta_id?: number | null }): Promise<TipoGasto> => { warn(); throw new Error("No disponible en vista previa"); },
    actualizar: async (_id: number, _data: { nombre?: string; activo?: number; tipo_dgii?: string }): Promise<TipoGasto> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  gastos: {
    listar: async (_filtros?: { desde?: string; hasta?: string; tipo_gasto_id?: number; proveedor_id?: number; estado?: string }): Promise<Gasto[]> => [],
    obtener: async (_id: number): Promise<GastoDetalle | undefined> => undefined,
    cambiarTipoDgii: async (_id: number, _codigo: string): Promise<GastoDetalle | undefined> => undefined,
    crear: async (_data: NuevoGastoInput): Promise<GastoDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
    anular: async (_id: number, _motivo: string): Promise<GastoDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
    pagar: async (_data: { gasto_id: number; fecha: string; monto: number; metodo: string; banco_id?: number | null; referencia?: string }): Promise<GastoDetalle> => { warn(); throw new Error("No disponible en vista previa"); },
    resumenPorTipo: async (_desde?: string, _hasta?: string): Promise<ResumenGastoTipo[]> => [],
  },
  cxp: {
    porSuplidor: async (): Promise<CxpSuplidor[]> => [],
    documentos: async (): Promise<CxpDocumento[]> => [],
  },
  bancos: {
    listar: async (): Promise<Banco[]> => [{ id: 1, nombre: "Banco principal", numero_cuenta: null, cuenta_id: 4, activo: 1, saldo_libros: 0, sin_conciliar: 0 }],
    crear: async (_data: { nombre: string; numero_cuenta?: string }): Promise<Banco> => { warn(); throw new Error("No disponible en vista previa"); },
    actualizar: async (_id: number, _data: { nombre?: string; numero_cuenta?: string; activo?: number }): Promise<Banco> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  conciliacion: {
    datos: async (_bancoId: number, _desde?: string, _hasta?: string): Promise<DatosConciliacion> => { throw new Error("No disponible en vista previa"); },
    importar: async (_bancoId: number, _filas: MovimientoBancoInput[]): Promise<ResultadoImportacion> => { warn(); return { nuevos: 0, repetidos: 0, conciliados: 0 }; },
    auto: async (_bancoId: number): Promise<number> => 0,
    enlazar: async (_movimientoId: number, _lineaId: number): Promise<boolean> => true,
    desenlazar: async (_movimientoId: number): Promise<boolean> => true,
    eliminar: async (_movimientoId: number): Promise<boolean> => true,
    registrar: async (_data: { movimiento_id: number; cuenta_id: number; concepto?: string }): Promise<boolean> => true,
  },
  compras: {
    listar: async (_proveedorId?: number): Promise<Compra[]> => [],
    obtener: async (..._args: any[]) => undefined,
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), numero: 1, estado: "PENDIENTE", ...data }; },
  },
  proveedores: {
    listar: async (): Promise<ProveedorConResumen[]> => [],
    obtener: async (_id: number): Promise<Proveedor | undefined> => undefined,
    crear: async (data: any): Promise<Proveedor> => { warn(); return { id: Date.now(), telefono: null, direccion: null, rnc: null, contacto: null, notas: null, activo: 1, creado_en: "", ...data }; },
    actualizar: async (_id: number, data: any): Promise<Proveedor> => { warn(); return data; },
    relaciones: async (): Promise<RelacionProductoProveedor[]> => [],
    productos: async (_proveedorId: number): Promise<RelacionProductoProveedor[]> => [],
    deProducto: async (_productoId: number): Promise<RelacionProductoProveedor[]> => [],
    historialPrecios: async (_filtro: { producto_id?: number; proveedor_id?: number }): Promise<PrecioHistorico[]> => [],
    vincular: async (data: any): Promise<RelacionProductoProveedor | undefined> => { warn(); return data; },
    desvincular: async (_productoId: number, _proveedorId: number): Promise<boolean> => { warn(); return true; },
  },
  pagosCompra: {
    listarPorCompra: async (..._args: any[]) => [],
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ...data }; },
  },
  envases: {
    saldos: async (..._args: any[]) => [
      { cliente_id: 1, cliente_nombre: clientes[0].nombre, producto_id: 1, producto_nombre: productos[0].nombre, cantidad: 3, fianza_total: 4500 },
    ],
    movimientos: async (..._args: any[]) => [],
    devolucion: async (..._args: any[]) => { warn(); return true; },
  },
  categorias: {
    listar: async (): Promise<CategoriaPropia[]> => [],
    crear: async (_nombre: string): Promise<boolean> => { warn(); return true; },
    renombrar: async (_anterior: string, _nuevo: string): Promise<boolean> => { warn(); return true; },
    borrar: async (_nombre: string): Promise<boolean> => { warn(); return true; },
  },
  fiados: {
    saldos: async (): Promise<SaldoBotellaFiada[]> => [],
    movimientos: async (_clienteId?: number | null): Promise<MovimientoBotellaFiada[]> => [],
    fiar: async (_data: BotellaFiadaInput): Promise<number> => { warn(); throw new Error("No disponible en vista previa"); },
    devolver: async (_data: BotellaFiadaInput): Promise<number> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  reportes: {
    preciosCambiados: async (_desde?: string, _hasta?: string): Promise<PrecioCambiado[]> => [],
    estadoResultados: async (..._args: any[]) => ({ ingresos: 185000, costos: 98000, utilidadBruta: 87000, gastos: 32000, utilidadNeta: 55000, detalle: [] }),
    balanceGeneral: async (..._args: any[]) => ({ activo: [], pasivo: [], patrimonio: [], utilidadDelPeriodo: 55000, totalActivo: 420000, totalPasivo: 95000, totalPatrimonio: 325000 }),
    itbis: async (..._args: any[]) => ({ resumen: { cantidad_facturas: 12, subtotal: 185000, itbis: 33300, total: 218300 }, facturas: [] }),
    cuentasPorCobrar: async (..._args: any[]) => [],
    cxcPorCliente: async (): Promise<CxcCliente[]> => [],
    ventas: async (_desde?: string, _hasta?: string): Promise<ReporteVentas> => ({
      desde: "", hasta: "", porProducto: [], porVendedor: [], porCliente: [], porDia: [],
      resumen: { facturas: 0, clientes: 0, subtotal: 0, descuentos: 0, itbis: 0, fianzas: 0, total: 0, contado: 0, credito: 0, efectivo: 0, tarjeta: 0, transferencia: 0, cheque: 0, promedio: 0, costo: 0, ganancia: 0, anuladas: 0, total_anulado: 0 },
    }),
    comprobantesElectronicos: async (desde = "", hasta = "9999"): Promise<ReporteComprobantesElectronicos> => ({
      primera: comprobantesElectronicos[comprobantesElectronicos.length - 1].fecha,
      comprobantes: comprobantesElectronicos.filter((c) => c.fecha >= desde && c.fecha <= hasta),
    }),
    dashboard: async (..._args: any[]) => ({ ventasMes: 218300, porCobrar: 45000, facturasHoy: 3, envasesCirculando: 18, productosBajoStock: [] }),
  },
  config: {
    obtener: async (..._args: any[]) => ({ id: 1 as const, nombre_empresa: "Darasistema SRL (vista previa)", rnc: "1-30-12345-6", direccion: "Santo Domingo", telefono: "809-555-0100", itbis_rate: 0.18 }),
    actualizar: async (data: any, ..._rest: any[]) => { warn(); return data; },
  },
  auth: {
    logout: async () => {},
    login: async (usuario: string, password: string, _empresa?: string, _recordar?: boolean) => {
      if ((usuario === "admin" && password === "admin") || (usuario === "dara" && password === "123")) {
        return { id: 1, usuario, nombre: usuario === "dara" ? "Darasistema" : "Administrador", rol: "ADMIN" as const };
      }
      if (usuario === "venta" && password === "123") return { id: 2, usuario: "venta", nombre: "Caja / Venta", rol: "CAJERO" as const };
      throw new Error("Usuario o contrasena incorrectos");
    },
    recordar: async (_sesion: any) => {},
    sesionRecordada: async (): Promise<any> => null,
  },
  usuarios: {
    listar: async (): Promise<Usuario[]> => [
      { id: 1, usuario: "admin", nombre: "Administrador", rol: "ADMIN", activo: 1 },
      { id: 2, usuario: "dara", nombre: "Darasistema", rol: "ADMIN", activo: 1 },
      { id: 3, usuario: "venta", nombre: "Caja / Venta", rol: "CAJERO", activo: 1 },
    ],
    crear: async (data: any): Promise<Usuario> => { warn(); return { id: Date.now(), usuario: data.usuario, nombre: data.nombre, rol: data.rol, activo: 1 }; },
    actualizar: async (id: number, data: any): Promise<Usuario> => { warn(); return { id, usuario: "x", nombre: data.nombre, rol: data.rol, activo: data.activo ?? 1 }; },
    eliminar: async (_id: number, _data?: any): Promise<boolean> => { warn(); return true; },
  },
  ncf: {
    listar: async (..._args: any[]) => ncfSecuencias,
    crear: async (data: any, ..._rest: any[]) => { warn(); return { id: Date.now(), ...data }; },
    actualizar: async (_id: number, data: any, ..._rest: any[]) => { warn(); return data; },
  },
  app: {
    version: async (..._args: any[]) => "0.0.0-preview",
    reiniciar: async (..._args: any[]) => { warn(); },
  },
  red: {
    obtenerConfig: async (..._args: any[]) => ({ modo: "SERVIDOR" as "SERVIDOR" | "CAJA_REMOTA" | "NUBE", puerto: 4500, servidorUrl: undefined as string | undefined, nubeUrl: "https://darasistema.ranghd732.workers.dev", ips: ["192.168.1.50"] }),
    guardarConfig: async (data: any, ..._rest: any[]) => { warn(); return data; },
    probarConexion: async (..._args: any[]) => { warn(); return { ok: true }; },
  },
  cajas: {
    listar: async (): Promise<Caja[]> => [{ id: 1, nombre: "Caja principal", activa: 1, creado_en: "" }],
    crear: async (data: { nombre: string; autor?: Autor }): Promise<Caja> => { warn(); return { id: Date.now(), nombre: data.nombre, activa: 1, creado_en: "" }; },
    actualizar: async (id: number, data: { nombre?: string; activa?: number; autor?: Autor }): Promise<Caja> => { warn(); return { id, nombre: data.nombre ?? "", activa: data.activa ?? 1, creado_en: "" }; },
  },
  caja: {
    motivos: async (): Promise<{ codigo: MotivoMovimientoCaja; tipo: "ENTRADA" | "SALIDA"; nombre: string; soloAdmin: boolean }[]> => [],
    sesionActual: async (_cajaId: number): Promise<SesionCaja | null> => null,
    abrir: async (_data: { caja_id: number; monto_inicial: number; autor?: Autor }): Promise<SesionCaja> => { warn(); throw new Error("No disponible en vista previa"); },
    resumen: async (_sesionId: number): Promise<SesionCaja> => { throw new Error("No disponible en vista previa"); },
    movimiento: async (_data: { sesion_id: number; motivo: MotivoMovimientoCaja; monto: number; concepto?: string; autor?: Autor }): Promise<MovimientoCaja> => { warn(); throw new Error("No disponible en vista previa"); },
    movimientos: async (_sesionId: number): Promise<MovimientoCaja[]> => [],
    cerrar: async (_data: { sesion_id: number; efectivo_contado: number; observaciones?: string; autor?: Autor }): Promise<SesionCaja> => { warn(); throw new Error("No disponible en vista previa"); },
    misCierres: async (_data: { autor?: Autor; limite?: number }): Promise<SesionCaja[]> => [],
    detalle: async (_sesionId: number, _data: { autor?: Autor }): Promise<DetalleCierre> => { throw new Error("No disponible en vista previa"); },
  },
  cierres: {
    listar: async (_filtros?: FiltrosCierres): Promise<ListaCierres> => ({ cierres: [], cajeros: [], totales: { jornadas: 0, ventas: 0, efectivo: 0, tarjeta: 0, transferencia: 0, cheque: 0, credito: 0, devoluciones: 0, entradas: 0, salidas: 0, sobrantes: 0, faltantes: 0 } }),
    obtener: async (_sesionId: number): Promise<DetalleCierre> => { throw new Error("No disponible en vista previa"); },
    corregir: async (_data: { sesion_id: number; efectivo_contado: number; motivo: string; autor?: Autor }): Promise<SesionCaja> => { warn(); throw new Error("No disponible en vista previa"); },
  },
  impresion: {
    obtenerConfig: async (): Promise<ConfigImpresion> => ({ impresora: "", anchoMm: 80, formato: "TICKET", imprimirAlCobrar: false }),
    guardarConfig: async (data: Partial<ConfigImpresion>): Promise<ConfigImpresion> => { warn(); return { impresora: "", anchoMm: 80, formato: "TICKET", imprimirAlCobrar: false, ...data }; },
    listar: async (): Promise<ImpresoraInfo[]> => [{ nombre: "Microsoft Print to PDF", descripcion: "Microsoft Print to PDF", predeterminada: true }],
    // En el navegador no hay impresion directa: se abre la vista de impresion normal.
    imprimirTicket: async (_html: string): Promise<ResultadoImpresion> => { window.print(); return { impresora: "Vista previa", entregado: false }; },
    estado: async (): Promise<EstadoImpresora> => ({ verificado: false, existe: true, nombre: "Vista previa", desconectada: false, problema: null, trabajosPendientes: 0, mensaje: null }),
    limpiarCola: async (): Promise<boolean> => true,
  },
  updater: {
    // En vista previa no hay auto-update real: nunca se dispara el callback.
    onEstado: (_cb: (estado: any) => void) => () => {},
    estadoActual: async (): Promise<any> => ({ estado: "no-disponible" }),
  },
};
