import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { formatDate, formatMoney } from "../../lib/format";
import { descargarCsv, imprimirTabla } from "../../lib/exportar";
import { tituloEcf } from "../../lib/ecfRecibo";
import type { ComprobanteElectronico, ReporteComprobantesElectronicos } from "../../lib/types";
import { Badge, EmptyRow, PageHeader, StatCard, Table } from "../../components/ui";
import { BotonesExportar, Pestanas, RangoFechas, rangoDe } from "../../components/reportes";

type Vista = "DETALLE" | "TIPO";
const TIPOS = ["E31", "E32", "E45", "E34"];
const CAMPO = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

// sin tildes y en minusculas, para que "credito" encuentre "Crédito"
const limpiar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
// la nota de credito resta
const signo = (c: ComprobanteElectronico) => (c.clase === "NOTA_CREDITO" ? -1 : 1);
const sumar = (lista: ComprobanteElectronico[], campo: "subtotal" | "itbis" | "fianza" | "total") => r2(lista.reduce((s, c) => s + signo(c) * c[campo], 0));

function estadoDe(c: ComprobanteElectronico): { texto: string; tono: "green" | "amber" | "red" } {
  if (c.clase === "FACTURA" && c.anulada) return c.nota_ncf ? { texto: "Anulada con nota de crédito", tono: "red" } : { texto: "Anulada, falta la nota de crédito", tono: "amber" };
  return c.estado === "ACEPTADO" ? { texto: "Aceptada", tono: "green" } : { texto: "En proceso en la DGII", tono: "amber" };
}

// Todas las facturas electronicas con valor fiscal (y sus notas de credito): para la declaracion y la contadora.
export default function ReporteElectronicas() {
  const [rango, setRango] = useState(rangoDe("MES"));
  const [datos, setDatos] = useState<ReporteComprobantesElectronicos | null>(null);
  const [vista, setVista] = useState<Vista>("DETALLE");
  const [tipo, setTipo] = useState("");
  const [texto, setTexto] = useState("");
  const [empresa, setEmpresa] = useState("");

  useEffect(() => {
    api.config.obtener().then((c: any) => setEmpresa([c?.nombre_empresa, c?.rnc && `RNC ${c.rnc}`].filter(Boolean).join(" · ")));
  }, []);
  useEffect(() => {
    let vigente = true;
    setDatos(null);
    api.reportes
      .comprobantesElectronicos(rango.desde, rango.hasta)
      .then((d) => vigente && setDatos(d))
      .catch(() => {}); // el aviso de conexion ya lo muestra
    return () => {
      vigente = false;
    };
  }, [rango.desde, rango.hasta]);

  const lista = useMemo(() => {
    const palabras = limpiar(texto.trim()).split(/\s+/);
    return (datos?.comprobantes ?? []).filter((c) => {
      if (tipo && c.tipo !== tipo) return false;
      const pajar = limpiar([c.ncf, c.ncf_modificado, c.factura_numero, c.cliente, c.rnc, c.rnc?.replace(/\D/g, "")].filter(Boolean).join(" "));
      return palabras.every((p) => pajar.includes(p));
    });
  }, [datos, tipo, texto]);

  const facturas = lista.filter((c) => c.clase === "FACTURA");
  const notas = lista.filter((c) => c.clase === "NOTA_CREDITO");
  const sinNota = facturas.filter((c) => c.anulada && !c.nota_ncf);
  const hayFianza = lista.some((c) => c.fianza > 0);
  const porTipo = TIPOS.map((t) => ({ tipo: t, lista: lista.filter((c) => c.tipo === t) })).filter((x) => x.lista.length > 0);
  const totales = { subtotal: sumar(lista, "subtotal"), itbis: sumar(lista, "itbis"), fianza: sumar(lista, "fianza"), total: sumar(lista, "total") };

  const periodo = `Del ${formatDate(rango.desde)} al ${formatDate(rango.hasta)}`;
  const filtro = [tipo && `${tipo} - ${tituloEcf(tipo)}`, texto.trim() && `Búsqueda: ${texto.trim()}`].filter(Boolean).join(" · ");
  const archivo = `facturas-electronicas${vista === "TIPO" ? "-por-tipo" : ""}${tipo ? `-${tipo}` : ""}-${rango.desde}-a-${rango.hasta}.csv`;
  const fianza = <T,>(x: T): T[] => (hayFianza ? [x] : []);

  function excel() {
    if (vista === "TIPO") {
      return descargarCsv(
        archivo,
        ["Tipo", "Comprobante", "Cantidad", "Subtotal", "ITBIS", ...fianza("Fianza de envases"), "Total"],
        [
          ...porTipo.map((x) => [x.tipo, tituloEcf(x.tipo), x.lista.length, sumar(x.lista, "subtotal"), sumar(x.lista, "itbis"), ...fianza(sumar(x.lista, "fianza")), sumar(x.lista, "total")]),
          ["", "TOTAL", lista.length, totales.subtotal, totales.itbis, ...fianza(totales.fianza), totales.total],
        ]
      );
    }
    descargarCsv(
      archivo,
      ["Fecha", "e-NCF", "Tipo", "e-NCF que modifica", "Factura", "Cliente", "RNC / Cedula", "Condicion", "Subtotal", "ITBIS", ...fianza("Fianza de envases"), "Total", "Estado", "Codigo de seguridad"],
      [
        ...lista.map((c) => [
          c.fecha,
          c.ncf,
          tituloEcf(c.ncf),
          c.ncf_modificado,
          c.factura_numero,
          c.cliente,
          c.rnc,
          c.condicion_pago === "CONTADO" ? "Contado" : "Credito",
          signo(c) * c.subtotal,
          signo(c) * c.itbis,
          ...fianza(signo(c) * c.fianza),
          signo(c) * c.total,
          estadoDe(c).texto,
          c.codigo_seguridad,
        ]),
        ["TOTAL", "", "", "", "", "", "", "", totales.subtotal, totales.itbis, ...fianza(totales.fianza), totales.total, "", ""],
      ]
    );
  }

  function imprimir() {
    const comun = {
      empresa,
      subtitulo: [periodo, filtro].filter(Boolean).join(" · "),
      resumen: [
        ["Facturas", String(facturas.length)],
        ["Notas de crédito", String(notas.length)],
        ["ITBIS", formatMoney(totales.itbis)],
        ["Total neto", formatMoney(totales.total)],
      ] as [string, string][],
    };
    if (vista === "TIPO") {
      return imprimirTabla({
        ...comun,
        titulo: "Facturas electrónicas por tipo",
        encabezados: ["Comprobante", "Cantidad", "Subtotal", "ITBIS", ...fianza("Fianza"), "Total"],
        derecha: hayFianza ? [1, 2, 3, 4, 5] : [1, 2, 3, 4],
        filas: porTipo.map((x) => [
          `${x.tipo} - ${tituloEcf(x.tipo)}`,
          x.lista.length,
          formatMoney(sumar(x.lista, "subtotal")),
          formatMoney(sumar(x.lista, "itbis")),
          ...fianza(formatMoney(sumar(x.lista, "fianza"))),
          formatMoney(sumar(x.lista, "total")),
        ]),
        pie: ["TOTAL", lista.length, formatMoney(totales.subtotal), formatMoney(totales.itbis), ...fianza(formatMoney(totales.fianza)), formatMoney(totales.total)],
      });
    }
    imprimirTabla({
      ...comun,
      titulo: "Facturas electrónicas con valor fiscal",
      encabezados: ["Fecha", "e-NCF", "Factura", "Cliente", "RNC / Cédula", "Subtotal", "ITBIS", ...fianza("Fianza"), "Total", "Estado"],
      derecha: hayFianza ? [5, 6, 7, 8] : [5, 6, 7],
      filas: lista.map((c) => [
        c.fecha.split("-").reverse().join("/"),
        c.ncf_modificado ? `${c.ncf} (modifica ${c.ncf_modificado})` : c.ncf,
        c.factura_numero,
        c.cliente,
        (c.rnc ?? "").replace(/-/g, "\u2011"), // guion que no se parte en dos lineas
        formatMoney(signo(c) * c.subtotal),
        formatMoney(signo(c) * c.itbis),
        ...fianza(formatMoney(signo(c) * c.fianza)),
        formatMoney(signo(c) * c.total),
        estadoDe(c).texto,
      ]),
      pie: ["TOTAL", "", "", "", "", formatMoney(totales.subtotal), formatMoney(totales.itbis), ...fianza(formatMoney(totales.fianza)), formatMoney(totales.total), ""],
    });
  }

  const num = "whitespace-nowrap px-3 py-2 text-right";
  return (
    <div>
      <PageHeader
        title="Facturas electrónicas"
        subtitle="Comprobantes con valor fiscal enviados a la DGII (sin las pruebas, las rechazadas ni las que no salieron)"
        actions={<BotonesExportar onExcel={excel} onImprimir={imprimir} deshabilitado={lista.length === 0} />}
      />

      <div className="mb-4">
        <RangoFechas desde={rango.desde} hasta={rango.hasta} onChange={setRango} primera={datos?.primera} />
      </div>
      <div className="mb-5 flex flex-wrap gap-3">
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={CAMPO} aria-label="Tipo de comprobante" data-nav-ignorar>
          <option value="">Todos los comprobantes</option>
          {TIPOS.map((t) => (
            <option key={t} value={t}>
              {t} - {tituloEcf(t)}
            </option>
          ))}
        </select>
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por cliente, RNC, e-NCF o número de factura…"
          className={`${CAMPO} min-w-[260px] flex-1`}
          data-nav-ignorar
        />
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Facturas" value={String(facturas.length)} hint={formatMoney(sumar(facturas, "total"))} />
        <StatCard label="Notas de crédito" value={String(notas.length)} hint={formatMoney(sumar(notas, "total"))} tone={notas.length ? "red" : "slate"} />
        <StatCard label="ITBIS" value={formatMoney(totales.itbis)} hint="Menos el de las notas" tone="amber" />
        <StatCard label="Total neto" value={formatMoney(totales.total)} hint="Facturas menos notas" tone="green" />
      </div>

      {sinNota.length > 0 && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {sinNota.length === 1 ? "Una factura anulada todavía no tiene" : `${sinNota.length} facturas anuladas todavía no tienen`} nota de crédito:
          </b>{" "}
          para la DGII siguen valiendo, por eso se suman aquí. Entra a la factura para enviar su nota.
        </p>
      )}

      <Pestanas<Vista>
        opciones={[
          ["DETALLE", "Una por una"],
          ["TIPO", "Por tipo de comprobante"],
        ]}
        valor={vista}
        onChange={setVista}
      />

      {!datos && <p className="text-sm text-slate-400">Cargando...</p>}

      {datos && vista === "DETALLE" && (
        <Table columns={["Fecha", "e-NCF", "Cliente", "Subtotal", "ITBIS", ...fianza("Fianza"), "Total", "Estado"]}>
          {lista.length === 0 && <EmptyRow colSpan={hayFianza ? 8 : 7} label="No hay facturas electrónicas en este periodo" />}
          {lista.map((c) => {
            const e = estadoDe(c);
            return (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-2">{formatDate(c.fecha)}</td>
                <td className="px-3 py-2">
                  <Link to={`/facturas/${c.factura_id}`} className="font-mono text-xs text-brand-600 hover:underline">
                    {c.ncf}
                  </Link>
                  <p className="text-xs text-slate-400">{c.ncf_modificado ? `Nota de crédito a ${c.ncf_modificado}` : `Factura ${c.factura_numero}`}</p>
                </td>
                <td className="px-3 py-2">
                  <span className="font-medium text-slate-800">{c.cliente}</span>
                  {c.rnc && <p className="text-xs text-slate-400">{c.rnc}</p>}
                </td>
                <td className={num}>{formatMoney(signo(c) * c.subtotal)}</td>
                <td className={`${num} text-slate-500`}>{formatMoney(signo(c) * c.itbis)}</td>
                {hayFianza && <td className={`${num} text-slate-500`}>{formatMoney(signo(c) * c.fianza)}</td>}
                <td className={`${num} font-semibold ${signo(c) < 0 ? "text-red-600" : ""}`}>{formatMoney(signo(c) * c.total)}</td>
                <td className="px-3 py-2">
                  <Badge tone={e.tono}>{e.texto}</Badge>
                </td>
              </tr>
            );
          })}
          {lista.length > 0 && (
            <tr className="bg-slate-50 font-semibold">
              <td className="px-3 py-2" colSpan={3}>
                Total
              </td>
              <td className={num}>{formatMoney(totales.subtotal)}</td>
              <td className={num}>{formatMoney(totales.itbis)}</td>
              {hayFianza && <td className={num}>{formatMoney(totales.fianza)}</td>}
              <td className={num}>{formatMoney(totales.total)}</td>
              <td />
            </tr>
          )}
        </Table>
      )}

      {datos && vista === "TIPO" && (
        <Table columns={["Comprobante", "Cantidad", "Subtotal", "ITBIS", ...fianza("Fianza"), "Total"]}>
          {porTipo.length === 0 && <EmptyRow colSpan={hayFianza ? 6 : 5} label="No hay facturas electrónicas en este periodo" />}
          {porTipo.map((x) => (
            <tr key={x.tipo}>
              <td className="px-3 py-2.5">
                <span className="font-mono text-xs text-slate-400">{x.tipo}</span> <span className="font-medium text-slate-800">{tituloEcf(x.tipo)}</span>
              </td>
              <td className={num}>{x.lista.length}</td>
              <td className={num}>{formatMoney(sumar(x.lista, "subtotal"))}</td>
              <td className={`${num} text-slate-500`}>{formatMoney(sumar(x.lista, "itbis"))}</td>
              {hayFianza && <td className={`${num} text-slate-500`}>{formatMoney(sumar(x.lista, "fianza"))}</td>}
              <td className={`${num} font-semibold ${x.tipo === "E34" ? "text-red-600" : ""}`}>{formatMoney(sumar(x.lista, "total"))}</td>
            </tr>
          ))}
          {porTipo.length > 0 && (
            <tr className="bg-slate-50 font-semibold">
              <td className="px-3 py-2.5">Total</td>
              <td className={num}>{lista.length}</td>
              <td className={num}>{formatMoney(totales.subtotal)}</td>
              <td className={num}>{formatMoney(totales.itbis)}</td>
              {hayFianza && <td className={num}>{formatMoney(totales.fianza)}</td>}
              <td className={num}>{formatMoney(totales.total)}</td>
            </tr>
          )}
        </Table>
      )}
    </div>
  );
}
