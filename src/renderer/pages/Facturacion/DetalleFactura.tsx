import { sinImpuestos, soloVentas } from "../../lib/variant";
import { imprimirFacturaCarta } from "../../lib/facturaCarta";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { api, mensajeDeError } from "../../lib/api";
import type { AsientoConLineas, Banco, Cobro, CompanyConfig, FacturaDetalle } from "../../lib/types";
import { useAuth } from "../../lib/auth";
import PanelEcf from "./PanelEcf";
import { esVariantCaja } from "../../lib/variant";
import { imprimirReciboFactura } from "../../lib/ticket";
import { imprimirFacturaGasDamian } from "../../lib/reciboGasDamian";
import { useCaja } from "../../lib/caja";
import { formatDate, formatMoney, todayIso } from "../../lib/format";
import { Badge, Button, Card, Input, Modal, PageHeader, Select, Table } from "../../components/ui";

const METODO_PAGO_LABELS: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
  TARJETA: "Tarjeta",
  CHEQUE: "Cheque",
};

export default function DetalleFactura() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { sesion, usaCaja } = useCaja();
  const verContabilidad = !esVariantCaja && usuario?.rol === "ADMIN";
  const [asientos, setAsientos] = useState<AsientoConLineas[]>([]);
  const [imprimiendo, setImprimiendo] = useState(false);
  const location = useLocation();
  const [avisoImpresion, setAvisoImpresion] = useState<{ ok: boolean; texto: string } | null>((location.state as any)?.avisoImpresion ?? null);
  const [formatoImpresion, setFormatoImpresion] = useState<"TICKET" | "CARTA">("TICKET");
  const [factura, setFactura] = useState<FacturaDetalle | null>(null);
  const [cobros, setCobros] = useState<Cobro[]>([]);
  const [empresa, setEmpresa] = useState<CompanyConfig | null>(null);
  const [openCobro, setOpenCobro] = useState(false);
  const [openAnular, setOpenAnular] = useState(false);
  const [openDevolver, setOpenDevolver] = useState(false);
  const [devolver, setDevolver] = useState<Record<number, number>>({});
  const [motivoDevolucion, setMotivoDevolucion] = useState("");
  const [confirmaDevolucion, setConfirmaDevolucion] = useState(false);
  const [errorDevolucion, setErrorDevolucion] = useState("");
  const [monto, setMonto] = useState(0);
  const [metodo, setMetodo] = useState<Cobro["metodo"]>("EFECTIVO");
  const [bancos, setBancos] = useState<Banco[]>([]);
  const [bancoId, setBancoId] = useState<number | "">("");
  const [referencia, setReferencia] = useState("");
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function cargar() {
    if (!id) return;
    const f = (await api.facturas.obtener(Number(id))) as FacturaDetalle;
    setFactura(f);
    const c = await api.cobros.listarPorFactura(Number(id));
    setCobros(c as Cobro[]);
    if (verContabilidad) setAsientos(await api.asientos.deFactura(Number(id)));
  }

  useEffect(() => {
    cargar();
  }, [id]);

  useEffect(() => {
    api.impresion.obtenerConfig().then((c) => setFormatoImpresion(c.formato)).catch(() => {});
    api.config.obtener().then(setEmpresa as any);
  }, []);

  if (!factura) return <p className="text-sm text-slate-400">Cargando...</p>;

  const cobrado = cobros.reduce((s, c) => s + c.monto, 0);
  const saldo = factura.total - cobrado;

  async function imprimir() {
    if (!soloVentas && formatoImpresion === "CARTA") return window.print();
    setImprimiendo(true);
    setAvisoImpresion(null);
    // Gas Damian: su recibo en la termica (o la hoja carta, segun la impresora configurada).
    setAvisoImpresion(await (soloVentas ? imprimirFacturaGasDamian(factura!.id) : imprimirReciboFactura(factura!.id)));
    setImprimiendo(false);
  }

  function abrirCobro() {
    setMonto(Math.round(saldo * 100) / 100);
    setMetodo("EFECTIVO");
    setReferencia("");
    setError("");
    setOpenCobro(true);
    api.bancos.listar().then((b) => {
      const activos = b.filter((x) => x.activo);
      setBancos(activos);
      setBancoId(activos[0]?.id ?? "");
    });
  }

  async function confirmarCobro(e: React.FormEvent) {
    e.preventDefault();
    if (!factura) return;
    setGuardando(true);
    setError("");
    try {
      if (usaCaja && metodo === "EFECTIVO" && !sesion) throw new Error("La caja esta cerrada: para cobrar en efectivo abre la caja en Cierre de Caja.");
      await api.cobros.crear({
        factura_id: factura.id,
        fecha: todayIso(),
        monto,
        metodo,
        caja_sesion_id: sesion?.id ?? null,
        banco_id: metodo === "EFECTIVO" ? null : bancoId || null,
        referencia,
      });
      setOpenCobro(false);
      await cargar();
    } catch (err: any) {
      setError(err?.message ?? "No se pudo registrar el cobro");
    } finally {
      setGuardando(false);
    }
  }

  function abrirDevolver() {
    setDevolver({});
    setMotivoDevolucion("");
    setConfirmaDevolucion(false);
    setErrorDevolucion("");
    setOpenDevolver(true);
  }

  // Nota de credito por devolucion: lo que queda por devolver de cada producto y lo que se devuelve en dinero (con ITBIS)
  const quedaPorDevolver = (l: FacturaDetalle["lineas"][number]) => Math.max(0, l.cantidad - (l.devuelto ?? 0));
  const esElectronica = !!factura?.ncf?.startsWith("E");
  const hayDevueltos = (factura?.lineas ?? []).some((l) => (l.devuelto ?? 0) > 0);
  const puedeNotaCredito =
    !!factura &&
    factura.estado !== "ANULADA" &&
    usuario?.rol === "ADMIN" &&
    esElectronica &&
    !factura.nota_credito_ncf &&
    !hayDevueltos;
  const totalDevolucion = (factura?.lineas ?? []).reduce((s, l) => s + ((l.subtotal + l.itbis) / l.cantidad) * (devolver[l.id] ?? 0), 0);

  async function confirmarDevolucion(e: React.FormEvent) {
    e.preventDefault();
    if (!factura) return;
    if (totalDevolucion <= 0) return setErrorDevolucion("Escribe cuantos productos devolvio");
    if (!confirmaDevolucion) return setConfirmaDevolucion(true);
    setGuardando(true);
    setErrorDevolucion("");
    try {
      await api.facturas.devolver({
        factura_id: factura.id,
        lineas: Object.entries(devolver).map(([linea_id, cantidad]) => ({ linea_id: Number(linea_id), cantidad })),
        motivo: motivoDevolucion,
        caja_sesion_id: sesion?.id ?? null,
      });
      setOpenDevolver(false);
      await cargar();
    } catch (err: any) {
      setConfirmaDevolucion(false);
      setErrorDevolucion(mensajeDeError(err, "No se pudo hacer la devolucion"));
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarAnular(e: React.FormEvent) {
    e.preventDefault();
    if (!factura) return;
    setGuardando(true);
    try {
      await api.facturas.anular(factura.id, motivo || "Sin motivo especificado", sesion?.id ?? null);
      setOpenAnular(false);
      await cargar();
    } catch (err: any) {
      setError(err?.message ?? "No se pudo anular la factura");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={`Factura ${factura.ncf ?? factura.numero}`}
        subtitle={`${formatDate(factura.fecha)} · ${factura.cliente_nombre} · ${factura.condicion_pago === "CONTADO" ? `Contado (${METODO_PAGO_LABELS[factura.metodo_pago ?? "EFECTIVO"]})` : "Credito"}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button variant="secondary" onClick={imprimir} disabled={imprimiendo}>
              {imprimiendo ? "Imprimiendo..." : soloVentas ? "Imprimir factura" : formatoImpresion === "TICKET" ? "Imprimir recibo" : "Imprimir"}
            </Button>
            {formatoImpresion === "TICKET" && (
              <Button variant="ghost" onClick={() => (soloVentas ? imprimirFacturaCarta(factura.id) : window.print())} title="Imprimir en hoja carta con el dialogo de Windows">
                Hoja carta
              </Button>
            )}
            {factura.estado === "PENDIENTE" && factura.condicion_pago === "CREDITO" && <Button onClick={abrirCobro}>Registrar cobro</Button>}
            {puedeNotaCredito && (
              <Button variant="secondary" onClick={abrirDevolver}>
                Nota de Credito
              </Button>
            )}
            {factura.estado !== "ANULADA" && !hayDevueltos && (
              <Button variant="danger" onClick={() => setOpenAnular(true)}>
                Anular
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate("/facturas")}>
              Volver
            </Button>
          </div>
        }
      />

      {avisoImpresion && (
        <p className={`mb-3 rounded-lg px-3 py-2 text-sm print:hidden ${avisoImpresion.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {avisoImpresion.texto}
          {!avisoImpresion.ok && " Puedes revisar la impresora en Configuracion → Impresora de facturas."}
        </p>
      )}

      <PanelEcf facturaId={factura.id} esAdmin={usuario?.rol === "ADMIN"} anulada={factura.estado === "ANULADA"} version={`${factura.estado}-${factura.total}`} onCambio={cargar} />

      <div className="mb-5 flex items-center gap-3 print:hidden">
        <Badge tone={factura.estado === "PAGADA" ? "green" : factura.estado === "ANULADA" ? "red" : "amber"}>{factura.estado}</Badge>
        {factura.nota_credito_ncf && (
          <span className="text-sm text-slate-500">
            Nota de Credito: <span className="font-mono">{factura.nota_credito_ncf}</span>
          </span>
        )}
        {factura.nota_debito_ncf && (
          <span className="text-sm text-slate-500">
            Nota de Debito: <span className="font-mono">{factura.nota_debito_ncf}</span>
          </span>
        )}
      </div>

      <div className="mb-6 hidden print:flex print:items-start print:justify-between print:border-b print:border-slate-300 print:pb-4">
        <div>
          <p className="text-lg font-bold text-slate-900">{empresa?.nombre_empresa}</p>
          {empresa?.rnc && <p className="text-sm text-slate-600">RNC: {empresa.rnc}</p>}
          {empresa?.direccion && <p className="text-sm text-slate-600">{empresa.direccion}</p>}
          {empresa?.telefono && <p className="text-sm text-slate-600">Tel: {empresa.telefono}</p>}
        </div>
        <div className="text-right">
          {factura.ncf && <p className="font-mono text-sm text-slate-600">NCF: {factura.ncf}</p>}
          <p className="text-sm text-slate-600">Factura No. {factura.numero}</p>
          <p className="text-sm text-slate-600">Fecha: {formatDate(factura.fecha)}</p>
          <p className="text-sm text-slate-600">Cliente: {factura.cliente_nombre}</p>
          <p className="text-sm text-slate-600">{factura.condicion_pago === "CONTADO" ? "Contado" : "Credito"}</p>
        </div>
      </div>

      <Table columns={["Producto", "Modalidad", "Cantidad", ...(hayDevueltos ? ["Devuelto"] : []), "Precio", "Descuento", ...(sinImpuestos ? [] : ["ITBIS"]), "Subtotal"]}>
        {factura.lineas.map((l) => (
          <tr key={l.id}>
            <td className="px-4 py-2.5 font-medium text-slate-800">{l.producto_nombre}</td>
            <td className="px-4 py-2.5">{l.modalidad === "LLENO" ? "Lleno" : "Intercambio"}</td>
            <td className="px-4 py-2.5">{l.cantidad}</td>
            {hayDevueltos && <td className="px-4 py-2.5 text-red-600">{l.devuelto ? l.devuelto : ""}</td>}
            <td className="px-4 py-2.5">{formatMoney(l.precio_unitario)}</td>
            <td className="px-4 py-2.5">{formatMoney(l.descuento)}</td>
            {!sinImpuestos && <td className="px-4 py-2.5">{formatMoney(l.itbis)}</td>}
            <td className="px-4 py-2.5">{formatMoney(l.subtotal)}</td>
          </tr>
        ))}
      </Table>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-1 p-5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatMoney(factura.subtotal)}</span>
          </div>
          {!sinImpuestos && (
            <div className="flex justify-between text-slate-600">
              <span>ITBIS</span>
              <span>{formatMoney(factura.itbis)}</span>
            </div>
          )}
          {factura.fianza_total > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Fianza por envases</span>
              <span>{formatMoney(factura.fianza_total)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
            <span>Total</span>
            <span>{formatMoney(factura.total)}</span>
          </div>
          {factura.condicion_pago === "CREDITO" && (
            <>
              <div className="flex justify-between text-emerald-600">
                <span>Cobrado</span>
                <span>{formatMoney(cobrado)}</span>
              </div>
              <div className="flex justify-between font-medium text-amber-600">
                <span>Saldo pendiente</span>
                <span>{formatMoney(saldo)}</span>
              </div>
            </>
          )}
        </Card>

        {factura.condicion_pago === "CREDITO" && (
          <Card className="p-5">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Cobros registrados</h2>
            {cobros.length === 0 ? (
              <p className="text-sm text-slate-400">Sin cobros registrados</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {cobros.map((c) => (
                  <li key={c.id} className="flex justify-between py-1.5">
                    <span>
                      {formatDate(c.fecha)} · {c.metodo}
                      {c.recibo_numero ? <span className="text-xs text-slate-400"> · Recibo #{c.recibo_numero}</span> : null}
                      {c.referencia ? <span className="text-xs text-slate-400"> · Ref. {c.referencia}</span> : null}
                    </span>
                    <span className="font-medium">{formatMoney(c.monto)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>

      {verContabilidad && asientos.length > 0 && (
        <Card className="mt-5 p-5 print:hidden">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-700">Registro contable de esta factura</h2>
              <p className="text-xs text-slate-400">
                Asi se reflejo en el Catalogo de Cuentas. El sistema lo hace solo: los debitos siempre suman igual que los creditos.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate("/contabilidad/cuentas")}>
              Ver Catalogo de Cuentas
            </Button>
          </div>
          <div className="space-y-4">
            {asientos.map((a) => (
              <div key={a.id}>
                <p className="mb-1 text-xs text-slate-500">
                  <span className="font-mono">Asiento #{a.numero}</span> · {formatDate(a.fecha)} · {a.concepto}
                </p>
                <Table columns={["Cuenta", "Debito", "Credito"]}>
                  {a.lineas.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2 text-slate-700">
                        <span className="mr-2 font-mono text-xs text-slate-400">{l.cuenta_codigo}</span>
                        {l.cuenta_nombre}
                      </td>
                      <td className="px-4 py-2 tabular-nums">{l.debito ? formatMoney(l.debito) : ""}</td>
                      <td className="px-4 py-2 tabular-nums">{l.credito ? formatMoney(l.credito) : ""}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 text-xs font-semibold text-slate-600">
                    <td className="px-4 py-2">Total</td>
                    <td className="px-4 py-2 tabular-nums">{formatMoney(a.lineas.reduce((x, l) => x + l.debito, 0))}</td>
                    <td className="px-4 py-2 tabular-nums">{formatMoney(a.lineas.reduce((x, l) => x + l.credito, 0))}</td>
                  </tr>
                </Table>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal open={openCobro} onClose={() => setOpenCobro(false)} title="Registrar cobro">
        <form onSubmit={confirmarCobro} className="space-y-3">
          <Input label="Monto" type="number" step="0.01" max={saldo} value={monto} onChange={(e) => setMonto(Number(e.target.value))} />
          <Select label="Metodo de pago" value={metodo} onChange={(e) => setMetodo(e.target.value as any)}>
            <option value="EFECTIVO">Efectivo</option>
            <option value="TRANSFERENCIA">Transferencia</option>
            <option value="TARJETA">Tarjeta</option>
            <option value="CHEQUE">Cheque</option>
          </Select>
          {metodo !== "EFECTIVO" && (
            <div className="grid grid-cols-2 gap-3">
              <Select label="Entro al banco" value={bancoId} onChange={(e) => setBancoId(Number(e.target.value))}>
                {bancos.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nombre}
                  </option>
                ))}
              </Select>
              <Input label={metodo === "CHEQUE" ? "Numero de cheque" : "Referencia"} value={referencia} onChange={(e) => setReferencia(e.target.value)} placeholder="Para cuadrar con el banco" />
            </div>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenCobro(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Registrar"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={openDevolver} onClose={() => setOpenDevolver(false)} title="Nota de credito E34 por devolucion">
        <form onSubmit={confirmarDevolucion} className="space-y-3">
          <p className="text-sm text-slate-600">
            Escribe cuantos devolvio de cada producto. Vuelven al inventario, la venta baja por ese monto y la nota queda ligada a la factura{" "}
            <span className="font-mono">{factura.ncf ?? `#${factura.numero}`}</span>
            {" "}(sale como nota de credito electronica E34).
          </p>
          <div className="space-y-2">
            {factura.lineas.map((l) => {
              const queda = quedaPorDevolver(l);
              const unitario = (l.subtotal + l.itbis) / l.cantidad;
              return (
                <div key={l.id} className="flex items-center justify-between gap-3">
                  <span className={`text-sm ${queda > 0 ? "text-slate-700" : "text-slate-400"}`}>
                    {l.producto_nombre}{" "}
                    <span className="text-slate-400">
                      ({queda > 0 ? `puede devolver hasta ${queda}` : "ya devuelto"}
                      {l.devuelto ? `, ya devolvio ${l.devuelto}` : ""} · {formatMoney(unitario)} c/u)
                    </span>
                  </span>
                  <div className="flex w-28 items-center gap-1">
                    <Input
                      type="number"
                      step="any"
                      min={0}
                      max={queda}
                      disabled={queda <= 0}
                      value={devolver[l.id] ?? ""}
                      placeholder="0"
                      onChange={(e) => {
                        setConfirmaDevolucion(false);
                        setDevolver({ ...devolver, [l.id]: Math.min(queda, Math.max(0, Number(e.target.value))) });
                      }}
                    />
                    {queda > 0 && (
                      <button
                        type="button"
                        className="text-xs text-blue-600 hover:underline"
                        onClick={() => {
                          setConfirmaDevolucion(false);
                          setDevolver({ ...devolver, [l.id]: queda });
                        }}
                      >
                        Todo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Input label="Motivo de la devolucion" value={motivoDevolucion} onChange={(e) => setMotivoDevolucion(e.target.value)} placeholder="Ej. Cilindro con fuga" required />
          <p className="text-base font-semibold text-slate-900">
            {factura.condicion_pago === "CREDITO" ? "Se le rebaja de la deuda" : "Se le devuelve"}: {formatMoney(totalDevolucion)}
          </p>
          <p className="text-xs text-slate-500">
            Se hace una sola nota de credito por factura, y despues ya no se puede anular. No devuelve la fianza del cilindro.
          </p>
          {errorDevolucion && <p className="text-sm text-red-600">{errorDevolucion}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenDevolver(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={guardando}>
              {guardando ? "Guardando..." : confirmaDevolucion ? "¿Seguro? Pulsa otra vez" : "Hacer nota de credito"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={openAnular} onClose={() => setOpenAnular(false)} title="Anular factura">
        <form onSubmit={confirmarAnular} className="space-y-3">
          <p className="text-sm text-slate-600">Esta accion revierte el asiento contable, repone el inventario y el saldo de envases. No se puede deshacer.</p>
          <Input label="Motivo de anulacion" value={motivo} onChange={(e) => setMotivo(e.target.value)} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenAnular(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={guardando}>
              {guardando ? "Anulando..." : "Confirmar anulacion"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
