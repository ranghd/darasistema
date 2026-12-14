import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { isPreviewMode } from "../lib/api";
import { adminVentas, cajaConInventario, EDICION, esColmado, esFritura, esVariantCaja, manejaEnvases, operaCaja, permiteFiar, sinImpuestos, soloVentas, usaEcf, usaNomina } from "../lib/variant";
import { useAuth } from "../lib/auth";
import ConnectionBanner from "./ConnectionBanner";
import Logo from "./Logo";
import PaletaComandos from "./PaletaComandos";
import AyudaAtajos from "./AyudaAtajos";
import { escribiendoEnCampo, hayModalAbierto } from "../lib/atajos";

const NAV_COMPLETO = [
  {
    section: "General",
    items: [{ to: "/", label: "Panel Principal", end: true }],
  },
  {
    section: "Facturacion",
    items: [
      { to: "/facturas/nueva", label: "Nueva Factura" },
      { to: "/facturas", label: "Facturas", end: true },
      ...(usaEcf ? [{ to: "/factura-electronica", label: "Factura electrónica" }] : []),
      { to: "/notas", label: "Notas de credito y debito" },
      { to: "/cuentas-por-cobrar", label: "Cuentas por Cobrar" },
    ],
  },
  {
    section: "Caja",
    items: [{ to: "/cierres-caja", label: "Cierres de Caja" }],
  },
  {
    section: "Clientes",
    items: [{ to: "/clientes", label: "Clientes" }],
  },
  {
    section: "Inventario",
    items: [
      { to: "/productos", label: "Productos" },
      { to: "/compras", label: "Compras" },
      { to: "/proveedores", label: "Proveedores" },
      { to: "/envases", label: "Control de Envases" },
    ],
  },
  {
    section: "Gastos y bancos",
    items: [
      { to: "/gastos", label: "Gastos (facturas de suplidores)" },
      { to: "/cuentas-por-pagar", label: "Cuentas por Pagar" },
      ...(usaNomina ? [{ to: "/nomina", label: "Nomina (pagar empleados)" }] : []),
      { to: "/bancos", label: "Bancos y conciliacion" },
    ],
  },
  {
    section: "Contabilidad",
    items: [
      { to: "/contabilidad/cuentas", label: "Catalogo de Cuentas" },
      { to: "/contabilidad/asientos", label: "Asientos / Libro Diario" },
      { to: "/contabilidad/libro-mayor", label: "Libro Mayor" },
      { to: "/contabilidad/balance-comprobacion", label: "Balance de Comprobacion" },
      { to: "/comprobantes", label: "Otros Comprobantes" },
    ],
  },
  {
    section: "Reportes",
    items: [
      { to: "/reportes/ventas", label: "Reporte de Ventas" },
      ...(usaEcf ? [{ to: "/reportes/facturas-electronicas", label: "Facturas electrónicas" }] : []),
      { to: "/reportes/resultados", label: "Estado de Resultados" },
      { to: "/reportes/balance-general", label: "Balance General" },
      { to: "/reportes/itbis", label: "Reporte de ITBIS" },
    ],
  },
  {
    section: "Sistema",
    items: [{ to: "/configuracion", label: "Configuracion" }],
  },
];

const NAV_CAJA = [
  { section: "General", items: [{ to: "/", label: "Panel Principal", end: true }] },
  {
    section: "Venta Rapida",
    items: [
      { to: "/caja", label: "Punto de venta" },
      ...(operaCaja ? [{ to: "/cierre-caja", label: "Cierre de Caja" }] : []),
    ],
  },
  {
    section: "Facturacion",
    items: [
      { to: "/facturas/nueva", label: "Nueva Factura" },
      { to: "/facturas", label: "Facturas", end: true },
      { to: "/cuentas-por-cobrar", label: "Cuentas por Cobrar" },
    ],
  },
  { section: "Clientes", items: [{ to: "/clientes", label: "Clientes" }] },
  {
    section: "Inventario",
    items: [
      { to: "/productos", label: "Productos" },
      { to: "/envases", label: "Control de Envases" },
    ],
  },
  { section: "Sistema", items: [{ to: "/configuracion", label: "Configuracion" }] },
];

// Caja de Gas Damian: vender, cerrar la caja, los cilindros prestados y el inventario.
const NAV_CAJA_GAS_DAMIAN = [
  {
    section: "Ventas",
    items: [
      { to: "/caja", label: "Punto de venta" },
      ...(esFritura ? [{ to: "/piezas", label: "Control de piezas" }] : []),
      ...(permiteFiar ? [{ to: "/fiados", label: "Fiados" }] : []),
      { to: "/gastos-caja", label: "Gastos de caja" },
      { to: "/cierre-caja", label: "Cierre de Caja" },
      ...(usaEcf ? [{ to: "/facturas", label: "Facturas", end: true }, { to: "/notas", label: "Notas de credito y debito" }, { to: "/factura-electronica", label: "Factura electrónica" }] : []),
      { to: "/botellas-fiadas", label: "Cilindros prestados" },
    ],
  },
  ...(cajaConInventario
    ? [
        {
          section: "Inventario",
          items: [
            { to: "/productos", label: "Productos" },
            { to: "/categorias", label: "Categorias" },
            { to: "/compras", label: "Compras" },
            { to: "/proveedores", label: "Proveedores" },
          ],
        },
      ]
    : []),
  { section: "Sistema", items: [{ to: "/configuracion", label: "Configuracion" }] },
];

// Darasistema Colmado: un solo programa, con la caja primero.
const NAV_COLMADO = [
  { section: "General", items: [{ to: "/", label: "Panel Principal", end: true }] },
  {
    section: "Venta Rapida",
    items: [
      { to: "/caja", label: "Punto de venta" },
      { to: "/cierre-caja", label: "Cierre de Caja" },
      { to: "/facturas/nueva", label: "Nueva Factura" },
      { to: "/facturas", label: "Facturas", end: true },
      { to: "/notas", label: "Notas de credito y debito" },
    ],
  },
  {
    section: "Fiao y clientes",
    items: [
      { to: "/cuentas-por-cobrar", label: "Cuentas por Cobrar (fiao)" },
      { to: "/clientes", label: "Clientes" },
    ],
  },
  {
    section: "Inventario",
    items: [
      { to: "/productos", label: "Productos" },
      { to: "/compras", label: "Compras" },
      { to: "/proveedores", label: "Proveedores" },
    ],
  },
  {
    section: "Gastos y bancos",
    items: [
      { to: "/gastos", label: "Gastos (facturas de suplidores)" },
      { to: "/cuentas-por-pagar", label: "Cuentas por Pagar" },
      { to: "/bancos", label: "Bancos y conciliacion" },
    ],
  },
  {
    section: "Reportes",
    items: [
      { to: "/reportes/ventas", label: "Reporte de Ventas" },
      { to: "/cierres-caja", label: "Cierres de Caja" },
      { to: "/reportes/resultados", label: "Estado de Resultados" },
      { to: "/reportes/itbis", label: "Reporte de ITBIS" },
    ],
  },
  {
    section: "Contabilidad",
    items: [
      { to: "/contabilidad/cuentas", label: "Catalogo de Cuentas" },
      { to: "/contabilidad/asientos", label: "Asientos / Libro Diario" },
      { to: "/contabilidad/libro-mayor", label: "Libro Mayor" },
      { to: "/contabilidad/balance-comprobacion", label: "Balance de Comprobacion" },
      { to: "/reportes/balance-general", label: "Balance General" },
      { to: "/comprobantes", label: "Otros Comprobantes" },
    ],
  },
  { section: "Sistema", items: [{ to: "/configuracion", label: "Configuracion" }] },
];

export default function Layout() {
  const { usuario, logout } = useAuth();

  const mostrarCaja = esVariantCaja || usuario?.rol === "CAJERO";
  const nav = (soloVentas && !adminVentas ? NAV_CAJA_GAS_DAMIAN : mostrarCaja ? NAV_CAJA : esColmado ? NAV_COLMADO : NAV_COMPLETO)
    // Configuracion: el administrador siempre; en la caja (Gas Damian) tambien el cajero, que solo ve la impresora y las secuencias E
    .filter((g) => g.section !== "Sistema" || usuario?.rol === "ADMIN" || esVariantCaja)
    .map((g) => ({ ...g, items: g.items.filter((i) => manejaEnvases || (i.to !== "/envases" && i.to !== "/botellas-fiadas")) }))
    // Sin registrar no hay NCF: las ventas se hacen en la caja
    .map((g) => ({ ...g, items: g.items.filter((i) => !sinImpuestos || !["/facturas/nueva", "/reportes/itbis", "/notas"].includes(i.to)) }))
    // Gas Damian Admin: el menu de Darasistema con los cilindros prestados
    .map((g) => (adminVentas && manejaEnvases && g.section === "Clientes" ? { ...g, items: [...g.items, { to: "/botellas-fiadas", label: "Cilindros prestados" }] } : g))
    // Dara Frituras Admin: lo que la caja vendio por debajo o por encima del precio
    .map((g) =>
      esFritura && adminVentas && g.section === "Reportes"
        ? { ...g, items: [...g.items, { to: "/reportes/precios-cambiados", label: "Precios cambiados" }] }
        : g
    )
    .map((g) => (esFritura && adminVentas && !mostrarCaja && g.section === "Inventario" ? { ...g, items: [{ to: "/piezas", label: "Control de piezas" }, ...g.items] } : g))
    // Gas Damian Admin: las categorias de la caja, debajo de Productos
    .map((g) =>
      adminVentas && !mostrarCaja && g.section === "Inventario"
        ? { ...g, items: g.items.flatMap((i) => (i.to === "/productos" ? [i, { to: "/categorias", label: "Categorias" }] : [i])) }
        : g
    );
  const [paleta, setPaleta] = useState(false);
  const [ayuda, setAyuda] = useState(false);

  // Atajos de todo el sistema.
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAyuda(false);
        setPaleta(true);
      } else if (e.key === "F1" || (e.key === "?" && !escribiendoEnCampo(e) && !hayModalAbierto())) {
        e.preventDefault();
        setPaleta(false);
        setAyuda(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !e.defaultPrevented) {
        // Ctrl+Enter guarda el formulario en el que se esta escribiendo.
        const form = (document.activeElement as HTMLElement | null)?.closest("form");
        if (form) {
          e.preventDefault();
          form.requestSubmit();
        }
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100">
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-slate-200 print:hidden">
        <div className="flex items-center gap-2 px-5 py-5">
          <Logo size={36} className="rounded-[8px] ring-1 ring-white/15" />
          <div>
            <p className="text-sm font-semibold text-white">{EDICION.nombre}</p>
            <p className="text-[11px] text-slate-400">{EDICION.lema}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          {nav.map((group) => (
            <div key={group.section}>
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{group.section}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={(item as any).end}
                    className={({ isActive }) =>
                      `block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                        isActive ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setPaleta(true)}
          className="mx-3 mb-2 flex items-center justify-between rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <span>Buscar...</span>
          <kbd className="rounded border border-slate-700 px-1 font-mono text-[10px]">Ctrl K</kbd>
        </button>
        <button type="button" onClick={() => setAyuda(true)} className="mx-3 mb-3 text-left text-[11px] text-slate-500 hover:text-slate-300">
          F1 · ver atajos de teclado
        </button>
        {isPreviewMode && (
          <div className="mx-3 mb-3 rounded-lg bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-300">
            Vista previa web: datos de ejemplo, sin guardar.
          </div>
        )}
        {usuario && (
          <div className="border-t border-slate-800 px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{usuario.nombre}</p>
                <p className="text-[11px] text-slate-400">{usuario.rol === "ADMIN" ? "Administrador" : "Cajero"}</p>
              </div>
              <button
                onClick={logout}
                title="Cerrar sesion"
                className="rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                Salir
              </button>
            </div>
          </div>
        )}
      </aside>
      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <ConnectionBanner />
        <div className="mx-auto w-full max-w-6xl px-8 py-7">
          <Outlet />
        </div>
      </main>
      <PaletaComandos abierta={paleta} onCerrar={() => setPaleta(false)} pantallas={nav.flatMap((g) => g.items)} />
      <AyudaAtajos abierta={ayuda} onCerrar={() => setAyuda(false)} />
    </div>
  );
}
