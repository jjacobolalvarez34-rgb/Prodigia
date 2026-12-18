"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  RANGOS_CON_MARCO,
  FUENTE_NOMBRE_CLASS,
  ANIMACION_NOMBRE_CLASS,
  FONDO_PERFIL_ESTILO,
  MARCOS_MUNDO,
  MARCOS_NEON,
  type FuenteNombre,
  type AnimacionNombre,
  type FondoPerfil,
} from "@/types/database";
import { IconCandado, IconEscudo } from "@/components/icons";
import Boton from "@/components/Boton";
import GlareHover from "@/components/reactbits/GlareHover";
import BorderGlow from "@/components/reactbits/BorderGlow";
import { obtenerDescuentoDelDia, precioConDescuento } from "@/lib/descuentoDiario";
import { COSTOS, type ItemComprable } from "@/lib/tienda/costos";
import { reproducirTono } from "@/lib/sonido";
import PortadaBazar, { CabeceraPuesto } from "@/components/tienda/PortadaBazar";
import { EstrellaEnBazar } from "@/components/temas/minieventos/EstrellaFugaz";
import { puestoDe, type PuestoId } from "@/lib/tienda/bazar";
import { precioEnCometas } from "@/lib/recompensas/catalogo";
import IconoTrazo from "@/components/IconoTrazo";
import type { NombreTrazo } from "@/lib/iconosTrazo";

// Fase 7: reusa la paleta de rangos de Rankeds (RANGOS_ELO) en vez de
// inventar colores nuevos — 6 marcos, uno por rango real.
const MARCOS_COMPRABLES = RANGOS_CON_MARCO.map((r) => ({
  marco: r.slug,
  item: `marco_${r.slug}` as ItemComprable,
  colorHex: r.colorHex,
}));

// Pedido 2026-09-22: 3 marcos "neón" animados (mismo mecanismo que
// MARCOS_COMPRABLES — solo Chispas, sin requisito de nivel_mundo — ver
// el comentario largo de MARCOS_NEON en src/types/database.ts). Se
// muestran en la MISMA sección "Herrero de marcos" ("la sección de
// bordes"), no en una vidriera aparte.
const MARCOS_NEON_COMPRABLES = MARCOS_NEON.map((m) => ({
  marco: m.slug,
  item: `marco_${m.slug}` as ItemComprable,
  colorHex: m.colorHex,
}));

// Grupo B, Fase 1: 6 marcos temáticos, uno por mundo — a diferencia de
// MARCOS_COMPRABLES (arriba), exigen además haber alcanzado
// nivel_mundo >= 40 en ese mundo (validado server-side en
// comprar_item_tienda), no solo Chispas.
const NIVEL_MUNDO_REQUERIDO_MARCO = 40;
const MARCOS_MUNDO_COMPRABLES = Object.entries(MARCOS_MUNDO).map(([mundo, { imagen }]) => ({
  mundo,
  item: `marco_${mundo}` as ItemComprable,
  imagen,
}));

type Contexto = "utilidad" | "fuente" | "marco" | "marco-mundo" | "animacion" | "fondo" | "fondo-galeria" | "color-nombre" | "apuesta";

interface Props {
  puntosIniciales: number;
  escudosIniciales: number;
  congelamientosIniciales: number;
  boostIniciales: number;
  hielosIniciales: number;
  tiemposExtraIniciales: number;
  fuenteActual: string;
  fuentesDesbloqueadas: string[];
  marcoActual: string;
  marcosDesbloqueados: string[];
  animacionActual: string;
  animacionesDesbloqueadas: string[];
  fondoActual: string;
  fondosDesbloqueados: string[];
  fondoPerfilUrlActual: string | null;
  fondosGaleria: { slug: string; nombre: string; url: string; costo: number }[];
  fondosGaleriaDesbloqueados: string[];
  colorNombreDesbloqueadoInicial: boolean;
  nivelesMundo: Record<string, number>;
  fechaHoy: string;
  esPro: boolean;
  ocultarTrastienda: boolean;
  // Lo decide el servidor en cada visita (lib/pagos/flags.ts).
  pagosHabilitados: boolean;
  // Saldo, canje y compra de Cometas (0279); lo arma la página.
  seccionCometas?: ReactNode;
  cometasIniciales?: number;
}

export default function TiendaClient({
  puntosIniciales,
  escudosIniciales,
  congelamientosIniciales,
  boostIniciales,
  hielosIniciales,
  tiemposExtraIniciales,
  fuenteActual,
  fuentesDesbloqueadas,
  marcoActual,
  marcosDesbloqueados,
  animacionActual,
  animacionesDesbloqueadas,
  fondoActual,
  fondosDesbloqueados,
  fondoPerfilUrlActual,
  fondosGaleria,
  fondosGaleriaDesbloqueados,
  colorNombreDesbloqueadoInicial,
  nivelesMundo,
  fechaHoy,
  esPro,
  ocultarTrastienda,
  seccionCometas,
  cometasIniciales = 0,
}: Props) {
  const t = useTranslations("Tienda");
  // Tienda (solo lo que todavía no tienes) o Inventario (todo lo tuyo, para usarlo);
  // va en la URL (?modo=inventario) para que TiendaAmpliada siga el mismo modo.
  const router = useRouter();
  const parametros = useSearchParams();
  const inventario = parametros.get("modo") === "inventario";
  // Tienda A + C (2026-10-14): sin puesto, la portada (lo del día y la calle); con
  // puesto, solo sus estantes. En el Inventario se ve todo, como antes.
  const puesto = puestoDe(parametros.get("puesto"))?.id ?? null;
  const portada = !inventario && !puesto;
  const ver = (id: PuestoId) => inventario || puesto === id;
  const cambiarModo = (inv: boolean) => router.replace({ pathname: "/tienda", query: inv ? { modo: "inventario" } : {} }, { scroll: false });
  const tMundos = useTranslations("Mundos.nombres");
  const tRangos = useTranslations("Rankeds.rangos");
  const tMarcosNeon = useTranslations("Tienda.marcosNeon");
  const NOMBRES_ITEM: Record<ItemComprable, string> = {
    escudo: t("items.escudo"),
    congelamiento: t("items.congelamiento"),
    boost: t("items.boost"),
    fuente_mono: t("items.fuenteMono"),
    fuente_serif: t("items.fuenteSerif"),
    fuente_manuscrita: t("items.fuenteManuscrita"),
    fuente_impacto: t("items.fuenteImpacto"),
    fuente_script: t("items.fuenteScript"),
    fuente_futurista: t("items.fuenteFuturista"),
    marco_bronce: t("items.marcoBronce"),
    marco_plata: t("items.marcoPlata"),
    marco_oro: t("items.marcoOro"),
    marco_platino: t("items.marcoPlatino"),
    marco_diamante: t("items.marcoDiamante"),
    marco_prodigio: t("items.marcoProdigio"),
    marco_neon_violeta: t("marcosNeon.neon_violeta"),
    marco_neon_cian: t("marcosNeon.neon_cian"),
    marco_neon_magenta: t("marcosNeon.neon_magenta"),
    marco_numeria: t("items.marcoNumeria"),
    marco_enigmia: t("items.marcoEnigmia"),
    marco_geografia: t("items.marcoGeografia"),
    marco_quimia: t("items.marcoQuimia"),
    marco_anatomia: t("items.marcoAnatomia"),
    marco_melodia: t("items.marcoMelodia"),
    marco_trigonometria: t("items.marcoTrigonometria"),
    marco_historia: t("items.marcoHistoria"),
    marco_calculia: t("items.marcoCalculia"),
    marco_circuitia: t("items.marcoCircuitia"),
    marco_estadistica: t("items.marcoEstadistica"),
    marco_naipia: t("items.marcoNaipia"),
    marco_codia: t("items.marcoCodia"),
    marco_dinamia: t("items.marcoDinamia"),
    marco_vitalia: t("items.marcoVitalia"),
    paquete_marcos_mundo: t("items.paqueteMarcosMundo"),
    animacion_ondulante: t("items.animacionOndulante"),
    animacion_brillo: t("items.animacionBrillo"),
    animacion_arcoiris: t("items.animacionArcoiris"),
    animacion_neon: t("items.animacionNeon"),
    fondo_oceano: t("items.fondoOceano"),
    fondo_bosque: t("items.fondoBosque"),
    fondo_aurora: t("items.fondoAurora"),
    fondo_dorado: t("items.fondoDorado"),
    fondo_nebulosa: t("items.fondoNebulosa"),
    fondo_personalizado: t("items.fondoPersonalizado"),
    color_nombre_personalizado: t("items.colorNombrePersonalizado"),
    animacion_prisma: t("items.animacionPrisma"),
    fondo_prodigio: t("items.fondoProdigio"),
    fuente_urbana: t("items.fuenteUrbana"),
    fuente_elegante: t("items.fuenteElegante"),
    animacion_glitch: t("items.animacionGlitch"),
    animacion_glitch_intenso: t("items.animacionGlitchIntenso"),
    animacion_deconstruccion: t("items.animacionDeconstruccion"),
    animacion_shuffle: t("items.animacionShuffle"),
    animacion_decrypted: t("items.animacionDecrypted"),
    hielo: t("items.hielo"),
    tiempo_extra: t("items.tiempoExtra"),
  };
  const FUENTES_COMPRABLES: { fuente: FuenteNombre; item: ItemComprable; nombre: string }[] = [
    { fuente: "mono", item: "fuente_mono", nombre: t("fuentes.mono") },
    { fuente: "serif", item: "fuente_serif", nombre: t("fuentes.serif") },
    { fuente: "manuscrita", item: "fuente_manuscrita", nombre: t("fuentes.manuscrita") },
    { fuente: "impacto", item: "fuente_impacto", nombre: t("fuentes.impacto") },
    { fuente: "script", item: "fuente_script", nombre: t("fuentes.script") },
    { fuente: "futurista", item: "fuente_futurista", nombre: t("fuentes.futurista") },
    { fuente: "urbana", item: "fuente_urbana", nombre: t("fuentes.urbana") },
    { fuente: "elegante", item: "fuente_elegante", nombre: t("fuentes.elegante") },
  ];
  const ANIMACIONES_COMPRABLES: { animacion: AnimacionNombre; item: ItemComprable; nombre: string; requierePro?: boolean }[] = [
    { animacion: "ondulante", item: "animacion_ondulante", nombre: t("animaciones.ondulante") },
    { animacion: "brillo", item: "animacion_brillo", nombre: t("animaciones.brillo") },
    { animacion: "arcoiris", item: "animacion_arcoiris", nombre: t("animaciones.arcoiris") },
    { animacion: "neon", item: "animacion_neon", nombre: t("animaciones.neon") },
    { animacion: "glitch", item: "animacion_glitch", nombre: t("animaciones.glitch") },
    { animacion: "glitch_intenso", item: "animacion_glitch_intenso", nombre: t("animaciones.glitchIntenso") },
    { animacion: "deconstruccion", item: "animacion_deconstruccion", nombre: t("animaciones.deconstruccion") },
    { animacion: "shuffle", item: "animacion_shuffle", nombre: t("animaciones.shuffle") },
    { animacion: "decrypted", item: "animacion_decrypted", nombre: t("animaciones.decrypted") },
    { animacion: "prisma", item: "animacion_prisma", nombre: t("animaciones.prisma"), requierePro: true },
  ];
  const FONDOS_COMPRABLES: { fondo: FondoPerfil; item: ItemComprable; nombre: string; requierePro?: boolean }[] = [
    { fondo: "oceano", item: "fondo_oceano", nombre: t("fondos.oceano") },
    { fondo: "bosque", item: "fondo_bosque", nombre: t("fondos.bosque") },
    { fondo: "aurora", item: "fondo_aurora", nombre: t("fondos.aurora") },
    { fondo: "dorado", item: "fondo_dorado", nombre: t("fondos.dorado") },
    { fondo: "nebulosa", item: "fondo_nebulosa", nombre: t("fondos.nebulosa") },
    { fondo: "personalizado", item: "fondo_personalizado", nombre: t("fondos.personalizado") },
    { fondo: "prodigio", item: "fondo_prodigio", nombre: t("fondos.prodigio"), requierePro: true },
  ];
  const [puntos, setPuntos] = useState(puntosIniciales);
  // Compras de la tienda ampliada (TiendaAmpliada.tsx) también mueven el saldo de acá.
  useEffect(() => {
    const alComprar = (ev: Event) => {
      const total = (ev as CustomEvent<number>).detail;
      if (typeof total === "number") setPuntos(total);
    };
    window.addEventListener("prodigia:chispas", alComprar);
    return () => window.removeEventListener("prodigia:chispas", alComprar);
  }, []);
  // Lo legendario (marco Prodigio, neón, fuente Manuscrita) se compra con Cometas (0280).
  const [cometas, setCometas] = useState(cometasIniciales);
  useEffect(() => {
    const alCambiar = (ev: Event) => {
      const n = (ev as CustomEvent<number>).detail;
      if (typeof n === "number") setCometas(n);
    };
    window.addEventListener("prodigia:cometas", alCambiar);
    return () => window.removeEventListener("prodigia:cometas", alCambiar);
  }, []);
  // ¿Alcanza para comprarlo? Con Cometas si es legendario, si no con Chispas.
  const alcanzaPara = (item: ItemComprable, costo: number) => {
    const pc = precioEnCometas(item);
    return pc != null ? cometas >= pc : puntos >= costo;
  };
  const etiquetaPrecio = (nombre: string, item: ItemComprable, costo: number) => {
    const pc = precioEnCometas(item);
    return pc != null ? t("nombreCometas", { nombre, costo: pc }) : t("nombreChispas", { nombre, costo });
  };
  const [escudos, setEscudos] = useState(escudosIniciales);
  const [congelamientos, setCongelamientos] = useState(congelamientosIniciales);
  const [boost, setBoost] = useState(boostIniciales);
  const [hielos, setHielos] = useState(hielosIniciales);
  const [tiemposExtra, setTiemposExtra] = useState(tiemposExtraIniciales);
  const [fuentesDesbl, setFuentesDesbl] = useState(fuentesDesbloqueadas);
  const [fuenteElegida, setFuenteElegida] = useState(fuenteActual);
  const [marcosDesbl, setMarcosDesbl] = useState(marcosDesbloqueados);
  const [marcoElegido, setMarcoElegido] = useState(marcoActual);
  const [animacionesDesbl, setAnimacionesDesbl] = useState(animacionesDesbloqueadas);
  const [animacionElegida, setAnimacionElegida] = useState(animacionActual);
  const [fondosDesbl, setFondosDesbl] = useState(fondosDesbloqueados);
  const [fondoElegido, setFondoElegido] = useState(fondoActual);
  const [fondoPerfilUrl, setFondoPerfilUrl] = useState(fondoPerfilUrlActual);
  const [fondosGaleriaDesbl, setFondosGaleriaDesbl] = useState(fondosGaleriaDesbloqueados);
  const [colorNombreDesbl, setColorNombreDesbl] = useState(colorNombreDesbloqueadoInicial);
  const [confirmandoGaleria, setConfirmandoGaleria] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<ItemComprable | null>(null);
  const [comprando, setComprando] = useState(false);
  const [cambiandoCosmetico, setCambiandoCosmetico] = useState(false);
  const [error, setError] = useState<{ msg: string; contexto: Contexto } | null>(null);

  const oferta = obtenerDescuentoDelDia(fechaHoy);

  function costoDe(item: ItemComprable): number {
    return precioConDescuento(COSTOS[item], item, fechaHoy);
  }

  async function comprar(item: ItemComprable, contexto: Contexto) {
    setComprando(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/comprar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({ msg: data.error ?? t("noSePudoComprar"), contexto });
        return;
      }
      if (typeof data.puntos_total === "number") setPuntos(data.puntos_total);
      if (typeof data.escudos_extra_pendientes === "number") setEscudos(data.escudos_extra_pendientes);
      if (typeof data.congelamientos_disponibles === "number") setCongelamientos(data.congelamientos_disponibles);
      if (data.boost_multiplicador_pendiente != null) setBoost(data.boost_multiplicador_pendiente > 1 ? 1 : 0);
      if (typeof data.cometas === "number") {
        setCometas(data.cometas);
        window.dispatchEvent(new CustomEvent("prodigia:cometas", { detail: data.cometas }));
      }
      if (typeof data.hielos_disponibles === "number") setHielos(data.hielos_disponibles);
      if (typeof data.tiempos_extra_disponibles === "number") setTiemposExtra(data.tiempos_extra_disponibles);
      if (Array.isArray(data.fuentes_desbloqueadas)) setFuentesDesbl(data.fuentes_desbloqueadas);
      if (Array.isArray(data.marcos_desbloqueados)) setMarcosDesbl(data.marcos_desbloqueados);
      if (Array.isArray(data.animaciones_desbloqueadas)) setAnimacionesDesbl(data.animaciones_desbloqueadas);
      if (Array.isArray(data.fondos_desbloqueados)) setFondosDesbl(data.fondos_desbloqueados);
      if (item === "color_nombre_personalizado") setColorNombreDesbl(true);
      setConfirmando(null);
      reproducirTono("compra");
    } catch {
      setError({ msg: t("noSePudoComprarConexion"), contexto });
    } finally {
      setComprando(false);
    }
  }

  async function elegirFuente(fuente: string) {
    setCambiandoCosmetico(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/elegir-fuente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fuente }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError({ msg: data.error ?? t("noSePudoCambiarFuente"), contexto: "fuente" });
      else setFuenteElegida(fuente);
    } catch {
      setError({ msg: t("noSePudoCambiarFuenteConexion"), contexto: "fuente" });
    } finally {
      setCambiandoCosmetico(false);
    }
  }

  async function elegirMarco(marco: string) {
    setCambiandoCosmetico(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/elegir-marco", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marco }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError({ msg: data.error ?? t("noSePudoCambiarMarco"), contexto: "marco" });
      else setMarcoElegido(marco);
    } catch {
      setError({ msg: t("noSePudoCambiarMarcoConexion"), contexto: "marco" });
    } finally {
      setCambiandoCosmetico(false);
    }
  }

  async function elegirAnimacion(animacion: string) {
    setCambiandoCosmetico(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/elegir-animacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animacion }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError({ msg: data.error ?? t("noSePudoCambiarAnimacion"), contexto: "animacion" });
      else setAnimacionElegida(animacion);
    } catch {
      setError({ msg: t("noSePudoCambiarAnimacionConexion"), contexto: "animacion" });
    } finally {
      setCambiandoCosmetico(false);
    }
  }

  async function elegirFondo(fondo: string) {
    setCambiandoCosmetico(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/elegir-fondo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fondo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError({ msg: data.error ?? t("noSePudoCambiarFondo"), contexto: "fondo" });
      else setFondoElegido(fondo);
    } catch {
      setError({ msg: t("noSePudoCambiarFondoConexion"), contexto: "fondo" });
    } finally {
      setCambiandoCosmetico(false);
    }
  }

  // Galería de fondos (0152): catálogo ampliable sin deploy — el dueño
  // sube un gif/imagen a Storage y agrega una fila por SQL, sin tocar
  // código. Reusa fondo_perfil='personalizado' + fondo_perfil_url por
  // debajo (mismo mecanismo que "tu propia imagen"), así que elegir un
  // ítem de acá también deja marcado "Personalizado" como elegido en
  // la lista de arriba — es honesto: técnicamente ES lo mismo.
  async function comprarFondoGaleria(slug: string) {
    setComprando(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/comprar-fondo-galeria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({ msg: data.error ?? t("noSePudoComprar"), contexto: "fondo-galeria" });
        return;
      }
      setPuntos(data.puntos_total);
      setFondosGaleriaDesbl((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
      setConfirmandoGaleria(null);
      reproducirTono("compra");
    } catch {
      setError({ msg: t("noSePudoComprarConexion"), contexto: "fondo-galeria" });
    } finally {
      setComprando(false);
    }
  }

  async function elegirFondoGaleria(slug: string, url: string) {
    setCambiandoCosmetico(true);
    setError(null);
    try {
      const res = await fetch("/api/tienda/elegir-fondo-galeria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError({ msg: data.error ?? t("noSePudoCambiarFondo"), contexto: "fondo-galeria" });
      else {
        setFondoElegido("personalizado");
        setFondoPerfilUrl(url);
      }
    } catch {
      setError({ msg: t("noSePudoCambiarFondoConexion"), contexto: "fondo-galeria" });
    } finally {
      setCambiandoCosmetico(false);
    }
  }

  return (
    <div
      className="flex-1"
      style={{ background: "radial-gradient(120% 70% at 50% 0%, #1B1440 0%, #0B0E1A 55%, #07090F 100%)" }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6">
        <div className="text-center">
          <h1 className="neon font-display text-4xl font-bold tracking-tight" style={{ ["--n" as string]: "#FF5DA2" } as CSSProperties}>
            {t("elBazarDeProdigia")}
          </h1>
          <p className="mt-2 font-mono text-sm font-semibold text-[#C9BDFF]">{t("chispasDisponibles", { n: puntos })}</p>
        </div>

        <div className="mx-auto flex w-fit gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
          {[false, true].map((inv) => (
            <button
              key={String(inv)}
              type="button"
              onClick={() => cambiarModo(inv)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${inventario === inv ? "bg-[#7C5CFF] text-white shadow-[0_0_14px_-3px_#9B85FF]" : "text-[#E6E9F5]"}`}
            >
              <span className="flex items-center gap-1.5">
                <IconoTrazo nombre={inv ? "mochila" : "tienda"} className="h-4 w-4" />
                {inv ? t("modoInventario") : t("modoTienda")}
              </span>
            </button>
          ))}
        </div>

        {portada && <EstrellaEnBazar />}
        {portada && (
          <PortadaBazar
            oferta={<OfertaDelDia oferta={oferta} nombre={NOMBRES_ITEM[oferta.item as ItemComprable]} />}
          />
        )}
        {!inventario && puesto && <CabeceraPuesto puesto={puesto} />}

        {!inventario && puesto === "mercado" && seccionCometas}


        {inventario && (
          <EstanteCategoria titulo={t("tusAyudas")} franja="#6C4CF1">
            <div className="flex flex-wrap gap-2 text-sm text-[#E6E9F5]">
              {(
                [
                  ["escudo", t("items.escudo"), escudos],
                  ["copo", t("items.congelamiento"), congelamientos],
                  ["rayo", t("items.boost"), boost],
                  ["copo", t("items.hielo"), hielos],
                  ["reloj", t("items.tiempoExtra"), tiemposExtra],
                ] as [NombreTrazo, string, number][]
              )
                .filter(([, , n]) => n > 0)
                .map(([icono, nombre, n]) => (
                  <span key={nombre} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5">
                    <IconoTrazo nombre={icono} className="h-4 w-4" /> {nombre} × {n}
                  </span>
                ))}
              {escudos + congelamientos + boost + hielos + tiemposExtra === 0 && <span className="text-[#E6E9F5]/70">{t("sinAyudas")}</span>}
            </div>
          </EstanteCategoria>
        )}

        {!inventario && puesto === "botica" && (
        <EstanteCategoria titulo={t("puestoDeUtilidad")} franja="#6C4CF1">
          <ItemEstante
            icono={<IconEscudo className="h-6 w-6 text-[#6C4CF1]" />}
            nombre={t("items.escudo")}
            descripcion={t("descripciones.escudo")}
            costo={costoDe("escudo")}
            costoOriginal={COSTOS.escudo}
            cantidad={escudos}
            puntos={puntos}
            confirmando={confirmando === "escudo"}
            comprando={comprando}
            onConfirmar={() => setConfirmando("escudo")}
            onCancelar={() => setConfirmando(null)}
            onComprar={() => comprar("escudo", "utilidad")}
          />
          <ItemEstante
            icono={<IconoTrazo nombre="copo" className="h-6 w-6 text-[#7FD8FF]" />}
            nombre={t("items.congelamiento")}
            descripcion={t("descripciones.congelamiento")}
            costo={costoDe("congelamiento")}
            costoOriginal={COSTOS.congelamiento}
            cantidad={congelamientos}
            puntos={puntos}
            confirmando={confirmando === "congelamiento"}
            comprando={comprando}
            onConfirmar={() => setConfirmando("congelamiento")}
            onCancelar={() => setConfirmando(null)}
            onComprar={() => comprar("congelamiento", "utilidad")}
          />
          <ItemEstante
            icono={<IconoTrazo nombre="rayo" className="h-6 w-6 text-logro" />}
            nombre={t("items.boost")}
            descripcion={t("descripciones.boost")}
            costo={costoDe("boost")}
            costoOriginal={COSTOS.boost}
            cantidad={boost}
            puntos={puntos}
            confirmando={confirmando === "boost"}
            comprando={comprando}
            onConfirmar={() => setConfirmando("boost")}
            onCancelar={() => setConfirmando(null)}
            onComprar={() => comprar("boost", "utilidad")}
          />
          <ItemEstante
            icono={<IconoHielo />}
            nombre={t("items.hielo")}
            descripcion={t("descripciones.hielo")}
            costo={costoDe("hielo")}
            costoOriginal={COSTOS.hielo}
            cantidad={hielos}
            puntos={puntos}
            confirmando={confirmando === "hielo"}
            comprando={comprando}
            onConfirmar={() => setConfirmando("hielo")}
            onCancelar={() => setConfirmando(null)}
            onComprar={() => comprar("hielo", "utilidad")}
          />
          <ItemEstante
            icono={<IconoTrazo nombre="reloj" className="h-6 w-6 text-[#C9BDFF]" />}
            nombre={t("items.tiempoExtra")}
            descripcion={t("descripciones.tiempoExtra")}
            costo={costoDe("tiempo_extra")}
            costoOriginal={COSTOS.tiempo_extra}
            cantidad={tiemposExtra}
            puntos={puntos}
            confirmando={confirmando === "tiempo_extra"}
            comprando={comprando}
            onConfirmar={() => setConfirmando("tiempo_extra")}
            onCancelar={() => setConfirmando(null)}
            onComprar={() => comprar("tiempo_extra", "utilidad")}
          />
          {error?.contexto === "utilidad" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {ver("caligrafia") && (
        <EstanteCategoria titulo={t("vidrieraDeTipografias")} franja="#A78355">
          <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraDescripcion")}</p>
          <div className="flex flex-wrap gap-2">
            {(["default", ...FUENTES_COMPRABLES.map((f) => f.fuente)] as FuenteNombre[]).map((fuente) => {
              const desbloqueada = fuentesDesbl.includes(fuente);
              const compra = FUENTES_COMPRABLES.find((f) => f.fuente === fuente);
              const elegida = fuenteElegida === fuente;
              const claseFuente = FUENTE_NOMBRE_CLASS[fuente];
              if (desbloqueada !== inventario) return null;
              if (desbloqueada) {
                return (
                  <button
                    key={fuente}
                    onClick={() => elegirFuente(fuente)}
                    disabled={cambiandoCosmetico || elegida}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${claseFuente} ${
                      elegida
                        ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]"
                        : "border-white/25 bg-white/[0.04] text-[#E6E9F5] hover:border-[#9B85FF]"
                    }`}
                  >
                    {fuente === "default" ? t("normal") : compra?.nombre}
                    {elegida && ` · ${t("activa")}`}
                  </button>
                );
              }
              if (!compra) return null;
              const costo = costoDe(compra.item);
              return (
                <button
                  key={fuente}
                  onClick={() => comprar(compra.item, "fuente")}
                  disabled={comprando || !alcanzaPara(compra.item, costo)}
                  className={`rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-[#E6E9F5]/70 disabled:opacity-40 ${claseFuente}`}
                >
                  {etiquetaPrecio(compra.nombre, compra.item, costo)}
                </button>
              );
            })}
          </div>
          {error?.contexto === "fuente" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {ver("herreria") && (
        <EstanteCategoria titulo={t("herreroDeMarcos")} franja="#E8B34D">
          <p className="text-sm text-[#E6E9F5]/90">{t("herreroDescripcion")}</p>
          <div className="flex flex-wrap gap-2">
            {inventario && (
            <button
              onClick={() => elegirMarco("ninguno")}
              disabled={cambiandoCosmetico || marcoElegido === "ninguno"}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                marcoElegido === "ninguno"
                  ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]"
                  : "border-white/25 bg-white/[0.04] text-[#E6E9F5] hover:border-[#9B85FF]"
              }`}
            >
              {t("sinMarco")}{marcoElegido === "ninguno" && ` · ${t("activo")}`}
            </button>
            )}
            {[...MARCOS_COMPRABLES, ...MARCOS_NEON_COMPRABLES].map(({ marco, item, colorHex }) => {
              // Los 3 marcos "neón" (pedido 2026-09-22) no son un rango de
              // Rankeds — su nombre sale de Tienda.marcosNeon, no de
              // Rankeds.rangos.
              const esNeon = marco.startsWith("neon_");
              const nombre = esNeon ? tMarcosNeon(marco) : tRangos(marco);
              const desbloqueado = marcosDesbl.includes(marco);
              const elegido = marcoElegido === marco;
              if (desbloqueado !== inventario) return null;
              if (desbloqueado) {
                return (
                  <button
                    key={marco}
                    onClick={() => elegirMarco(marco)}
                    disabled={cambiandoCosmetico || elegido}
                    className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-medium transition-colors ${
                      elegido ? "bg-[#7C5CFF]/30 text-white" : "bg-white/[0.04] text-[#E6E9F5]"
                    }`}
                    style={{ borderColor: colorHex }}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${esNeon ? "marco-neon-perfil" : ""} ${esNeon ? `marco-${marco.replace("_", "-")}` : ""}`}
                      style={{ background: colorHex }}
                    />
                    {nombre}
                    {elegido && ` · ${t("activo")}`}
                  </button>
                );
              }
              const costo = costoDe(item);
              return (
                <button
                  key={marco}
                  onClick={() => comprar(item, "marco")}
                  disabled={comprando || !alcanzaPara(item, costo)}
                  className="flex items-center gap-1.5 rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-[#E6E9F5]/70 disabled:opacity-40"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${esNeon ? "marco-neon-perfil" : ""} ${esNeon ? `marco-${marco.replace("_", "-")}` : ""}`}
                    style={{ background: colorHex }}
                  />
                  {etiquetaPrecio(nombre, item, costo)}
                </button>
              );
            })}
          </div>
          {error?.contexto === "marco" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {ver("herreria") && (
        <EstanteCategoria titulo={t("vidrieraDeMarcosTematicos")} franja="#6C4CF1">
          <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraMarcosTematicosDescripcion", { n: NIVEL_MUNDO_REQUERIDO_MARCO })}</p>
          <div className="flex flex-wrap gap-3">
            {MARCOS_MUNDO_COMPRABLES.map(({ mundo, item, imagen }) => {
              const nombre = tMundos(mundo);
              const desbloqueado = marcosDesbl.includes(mundo);
              const elegido = marcoElegido === mundo;
              const nivelActual = nivelesMundo[mundo] ?? 0;
              const alcanzaNivel = nivelActual >= NIVEL_MUNDO_REQUERIDO_MARCO;
              if (desbloqueado !== inventario) return null;

              if (desbloqueado) {
                return (
                  <button
                    key={mundo}
                    onClick={() => elegirMarco(mundo)}
                    disabled={cambiandoCosmetico || elegido}
                    className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-medium transition-colors ${
                      elegido ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]" : "border-white/25 bg-white/[0.04] text-[#E6E9F5]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagen} alt="" width={22} height={22} className="h-[22px] w-[22px]" />
                    {nombre}
                    {elegido && ` · ${t("activo")}`}
                  </button>
                );
              }

              const costo = costoDe(item);
              if (!alcanzaNivel) {
                return (
                  <div
                    key={mundo}
                    className="flex items-center gap-2 rounded-full border border-dashed border-white/10 px-3 py-1.5 text-sm text-[#E6E9F5]/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagen} alt="" width={22} height={22} className="h-[22px] w-[22px] grayscale" />
                    {t("requiereNivelMundo", { n: NIVEL_MUNDO_REQUERIDO_MARCO, mundo: nombre })}
                  </div>
                );
              }
              return (
                <button
                  key={mundo}
                  onClick={() => comprar(item, "marco-mundo")}
                  disabled={comprando || puntos < costo}
                  className="flex items-center gap-2 rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-[#E6E9F5]/70 disabled:opacity-40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagen} alt="" width={22} height={22} className="h-[22px] w-[22px]" />
                  {t("nombreChispas", { nombre, costo })}
                </button>
              );
            })}
          </div>
          {error?.contexto === "marco-mundo" && <p className="text-sm font-medium text-error">{error.msg}</p>}

          {!inventario && (
          <PaqueteMarcosMundo
            marcosDesbl={marcosDesbl}
            nivelesMundo={nivelesMundo}
            puntos={puntos}
            comprando={comprando}
            onComprar={() => comprar("paquete_marcos_mundo", "marco-mundo")}
            costo={costoDe("paquete_marcos_mundo")}
          />
          )}
        </EstanteCategoria>
        )}

        {ver("caligrafia") && (
        <EstanteCategoria titulo={t("vidrieraDeAnimaciones")} franja="#3ddc97">
          <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraAnimacionesDescripcion")}</p>
          <div className="flex flex-wrap gap-2">
            {(["ninguna", ...ANIMACIONES_COMPRABLES.map((a) => a.animacion)] as AnimacionNombre[]).map((animacion) => {
              const desbloqueada = animacionesDesbl.includes(animacion);
              const compra = ANIMACIONES_COMPRABLES.find((a) => a.animacion === animacion);
              const elegida = animacionElegida === animacion;
              const claseAnimacion = ANIMACION_NOMBRE_CLASS[animacion];
              if (desbloqueada !== inventario) return null;
              if (desbloqueada) {
                return (
                  <button
                    key={animacion}
                    onClick={() => elegirAnimacion(animacion)}
                    disabled={cambiandoCosmetico || elegida}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                      elegida
                        ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]"
                        : "border-white/25 bg-white/[0.04] text-[#E6E9F5] hover:border-[#9B85FF]"
                    }`}
                  >
                    <span className={claseAnimacion} data-text={animacion === "ninguna" ? t("sinAnimacion") : compra?.nombre}>
                      {animacion === "ninguna" ? t("sinAnimacion") : compra?.nombre}
                    </span>
                    {elegida && ` · ${t("activa")}`}
                  </button>
                );
              }
              if (!compra) return null;
              if (compra.requierePro && !esPro) {
                return (
                  <Link
                    key={animacion}
                    href="/pro"
                    className="flex items-center gap-1.5 rounded-full border border-dashed border-white/10 px-3 py-1.5 text-sm text-[#E6E9F5]/40"
                  >
                    <IconCandado className="mr-1 inline h-3 w-3" /> <span className={claseAnimacion} data-text={compra.nombre}>{compra.nombre}</span> · {t("exclusivoDePro")}
                  </Link>
                );
              }
              const costo = costoDe(compra.item);
              return (
                <button
                  key={animacion}
                  onClick={() => comprar(compra.item, "animacion")}
                  disabled={comprando || puntos < costo}
                  className="rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-[#E6E9F5]/70 disabled:opacity-40"
                >
                  <span className={claseAnimacion} data-text={compra.nombre}>{t("nombreChispas", { nombre: compra.nombre, costo })}</span>
                </button>
              );
            })}
          </div>
          {error?.contexto === "animacion" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {ver("estudio") && (
        <EstanteCategoria titulo={t("vidrieraDeFondos")} franja="#4CC9F0">
          <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraFondosDescripcion")}</p>
          {/* Pedido en vivo (2026-09-15): "agrégales vista previa" — antes
              cada fondo era un puntito de 2.5px de color, casi invisible.
              Ahora usa la misma tarjeta con muestra grande que ya tiene la
              Galería de fondos (abajo), con el degradé real de fondo en
              vez de una miniatura de imagen. */}
          <div className="flex flex-wrap gap-3">
            {inventario && (
            <div className="flex w-28 flex-col items-center gap-1.5">
              <button
                onClick={() => elegirFondo("ninguno")}
                disabled={cambiandoCosmetico || fondoElegido === "ninguno"}
                className="flex h-20 w-28 items-center justify-center rounded-xl border-2 bg-white/[0.05] text-xs text-[#E6E9F5]/60 disabled:cursor-not-allowed"
                style={{ borderColor: fondoElegido === "ninguno" ? "#9B85FF" : "rgba(255,255,255,0.14)" }}
              >
                {t("sinFondo")}
              </button>
              <span className="text-center text-xs font-medium text-[#E6E9F5]">{t("sinFondo")}</span>
              {fondoElegido === "ninguno" && (
                <span className="w-full rounded-full border border-[#9B85FF] bg-[#7C5CFF]/25 px-2 py-1 text-center text-xs font-semibold text-white">
                  {t("activo")}
                </span>
              )}
            </div>
            )}
            {FONDOS_COMPRABLES.map(({ fondo, item, nombre, requierePro }) => {
              const desbloqueado = fondosDesbl.includes(fondo);
              const elegido = fondoElegido === fondo;
              if (desbloqueado !== inventario) return null;
              const preview =
                fondo === "personalizado" ? (
                  <IconoTrazo nombre="pincel" className="h-6 w-6" />
                ) : (
                  <div className="h-full w-full" style={{ backgroundImage: FONDO_PERFIL_ESTILO[fondo] }} />
                );
              const previewCard = (
                <div
                  className="flex h-20 w-28 items-center justify-center overflow-hidden rounded-xl border-2 bg-white/[0.05]"
                  style={{ borderColor: elegido ? "#9B85FF" : "rgba(255,255,255,0.14)" }}
                >
                  {preview}
                </div>
              );

              if (requierePro && !esPro) {
                return (
                  <Link key={fondo} href="/pro" className="flex w-28 flex-col items-center gap-1.5">
                    <div className="relative h-20 w-28 overflow-hidden rounded-xl border-2 border-dashed border-white/10 opacity-40">
                      {preview}
                    </div>
                    <span className="text-center text-xs font-medium text-[#E6E9F5]/60"><IconCandado className="mr-1 inline h-3 w-3" /> {nombre}</span>
                    <span className="w-full rounded-full border border-white/15 px-2 py-1 text-center text-xs text-[#E6E9F5]/70">
                      {t("exclusivoDePro")}
                    </span>
                  </Link>
                );
              }

              const costo = costoDe(item);
              return (
                <div key={fondo} className="flex w-28 flex-col items-center gap-1.5">
                  {previewCard}
                  <span className="text-center text-xs font-medium text-[#E6E9F5]">{nombre}</span>
                  {desbloqueado ? (
                    <button
                      onClick={() => elegirFondo(fondo)}
                      disabled={cambiandoCosmetico || elegido}
                      className={`w-full rounded-full border px-2 py-1 text-xs font-medium transition-colors ${
                        elegido
                          ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]"
                          : "border-white/25 bg-white/[0.04] text-[#E6E9F5] hover:border-[#9B85FF]"
                      }`}
                    >
                      {elegido ? t("activo") : t("elegir")}
                    </button>
                  ) : (
                    <button
                      onClick={() => comprar(item, "fondo")}
                      disabled={comprando || puntos < costo}
                      className="w-full rounded-full border border-dashed border-white/20 px-2 py-1 text-xs text-[#E6E9F5]/70 disabled:opacity-40"
                    >
                      {t("nombreChispas", { nombre: t("comprar"), costo })}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {fondoElegido === "personalizado" && (
            <p className="text-xs text-[#E6E9F5]/70">
              {t("subeTuImagenEnPerfil")}{" "}
              <Link href="/perfil" className="underline hover:text-[#E6E9F5]">
                {t("irAPerfil")}
              </Link>
            </p>
          )}
          {error?.contexto === "fondo" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {/* Pedido en vivo (2026-09-15): "¿podrías permitir cambiar el
            color del nombre?" — un único ítem que desbloquea el picker
            (cualquier color, no un catálogo fijo). El color en sí se
            elige en /perfil (ColorNombrePicker.tsx), acá solo se compra
            el desbloqueo. */}
        {ver("caligrafia") && (
        <EstanteCategoria titulo={t("vidrieraDeColorNombre")} franja="#7C5CFF">
          <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraColorNombreDescripcion")}</p>
          {colorNombreDesbl !== inventario ? (
            <p className="text-sm text-[#E6E9F5]/70">{inventario ? t("sinColorNombre") : t("yaLoTienes")}</p>
          ) : colorNombreDesbl ? (
            <p className="text-sm text-[#E6E9F5]">
              ✓ {t("colorNombreDesbloqueado")}{" "}
              <Link href="/perfil" className="underline hover:text-white">
                {t("irAPerfil")}
              </Link>
            </p>
          ) : (
            <button
              onClick={() => comprar("color_nombre_personalizado", "color-nombre")}
              disabled={comprando || puntos < costoDe("color_nombre_personalizado")}
              className="w-fit rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-[#E6E9F5]/70 disabled:opacity-40"
            >
              {t("nombreChispas", { nombre: t("comprar"), costo: costoDe("color_nombre_personalizado") })}
            </button>
          )}
          {error?.contexto === "color-nombre" && <p className="text-sm font-medium text-error">{error.msg}</p>}
        </EstanteCategoria>
        )}

        {/* Galería de fondos animados (0152) — pedido en vivo
            (2026-09-15): un catálogo APARTE de los 5 degradés de arriba,
            pensado para gifs/imágenes reales que el dueño va agregando
            sin deploy (sube a Storage, agrega una fila por SQL). Si
            todavía no hay ningún ítem activo, la sección entera no se
            renderiza — nada raro que mostrar en un catálogo vacío. */}
        {fondosGaleria.length > 0 && ver("estudio") && (
        <EstanteCategoria titulo={t("vidrieraDeFondosGaleria")} franja="#FF5D5D">
            <p className="text-sm text-[#E6E9F5]/90">{t("vidrieraFondosGaleriaDescripcion")}</p>
            <div className="flex flex-wrap gap-3">
              {fondosGaleria.map(({ slug, nombre, url, costo }) => {
                const desbloqueado = fondosGaleriaDesbl.includes(slug);
                const elegido = fondoElegido === "personalizado" && fondoPerfilUrl === url;
                if (desbloqueado !== inventario) return null;
                return (
                  <div key={slug} className="flex w-28 flex-col items-center gap-1.5">
                    <div
                      className="h-20 w-28 overflow-hidden rounded-xl border-2 bg-cover bg-center"
                      style={{ backgroundImage: `url(${url})`, borderColor: elegido ? "#9B85FF" : "rgba(255,255,255,0.14)" }}
                    />
                    <span className="text-center text-xs font-medium text-[#E6E9F5]">{nombre}</span>
                    {desbloqueado ? (
                      <button
                        onClick={() => elegirFondoGaleria(slug, url)}
                        disabled={cambiandoCosmetico || elegido}
                        className={`w-full rounded-full border px-2 py-1 text-xs font-medium transition-colors ${
                          elegido
                            ? "border-[#9B85FF] bg-[#7C5CFF]/25 text-white shadow-[0_0_14px_-4px_#9B85FF]"
                            : "border-white/25 bg-white/[0.04] text-[#E6E9F5] hover:border-[#9B85FF]"
                        }`}
                      >
                        {elegido ? t("activo") : t("elegir")}
                      </button>
                    ) : confirmandoGaleria === slug ? (
                      <div className="flex w-full gap-1">
                        <button
                          onClick={() => comprarFondoGaleria(slug)}
                          disabled={comprando}
                          className="flex-1 rounded-full bg-[#7C5CFF] px-2 py-1 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          {t("confirmar")}
                        </button>
                        <button
                          onClick={() => setConfirmandoGaleria(null)}
                          className="rounded-full border border-white/15 px-2 py-1 text-xs text-[#E6E9F5]"
                        >
                          {t("cancelar")}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmandoGaleria(slug)}
                        disabled={puntos < costo}
                        className="w-full rounded-full border border-dashed border-white/20 px-2 py-1 text-xs text-[#E6E9F5]/70 disabled:opacity-40"
                      >
                        {t("nombreChispas", { nombre: t("comprar"), costo })}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {error?.contexto === "fondo-galeria" && <p className="text-sm font-medium text-error">{error.msg}</p>}
          </EstanteCategoria>
        )}

        {/* La puerta del sótano — la Trastienda vive en su propia página
            ( /trastienda ): acá solo queda el cartel que indica el camino.
            Bug real (2026-09-17): "ocultar doble o nada" en Ajustes decía
            en su descripción que sacaba la Trastienda de la Tienda, pero
            este cartel nunca chequeaba ese flag — solo escondía el
            widget de Doble o Nada DENTRO de /trastienda. Ahora sí se
            oculta acá también, para que el ajuste haga lo que promete. */}
        {portada && !ocultarTrastienda && (
          <Link
            href="/trastienda"
            aria-label={t("entrarALaTrastienda")}
            className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-tt-border bg-tt-surface px-6 py-5 text-left shadow-[0_8px_32px_-8px_rgba(0,0,0,0.55)] transition-colors hover:border-tt-accent/60"
          >
            <span className="flex min-w-0 items-center gap-3">
              <IconCandado className="h-6 w-6 shrink-0 text-tt-text-muted transition-colors group-hover:text-tt-accent" />
              <span className="flex flex-col gap-0.5">
                <span className="font-display text-base font-bold tracking-tight text-tt-text">{t("laTrastienda")}</span>
                <span className="text-sm text-tt-text-muted">{t("sotanoDescripcion")}</span>
              </span>
            </span>
            <span className="shrink-0 font-mono text-lg font-bold leading-none text-tt-accent" aria-hidden>
              ↓
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

// ---------- "vidriera" del descuento del día: trato de vendedor destacado ----------
function OfertaDelDia({
  oferta,
  nombre,
}: {
  oferta: { item: string; porcentaje: number };
  nombre: string;
}) {
  const t = useTranslations("Tienda");
  return (
    <BorderGlow
      backgroundColor="#121729"
      borderRadius={20}
      glowRadius={30}
      colors={["#FFC53D", "#E8B34D", "#A794FF"]}
      glowColor="45 85% 60%"
    >
      <div className="flex items-center gap-3 px-5 py-4 text-center">
        <IconoTrazo nombre="tienda" className="h-6 w-6 text-logro" />
        <p className="text-sm font-semibold text-[#E6E9F5]">
          {t("ofertaDelVendedor")} <span className="text-[#FFC53D]">{t("porcentajeMenos", { n: oferta.porcentaje })}</span> {t("enItem", { nombre })}
        </p>
      </div>
    </BorderGlow>
  );
}

// ---------- estante con toldo colgante (Fase 1: ambientación de bazar) ----------
// Cada estante del Bazar es un puesto de noche (imagen parte 11, 2026-12-18): su
// nombre en letrero de neón del color de la sección, un tubo debajo y la repisa oscura.
function EstanteCategoria({ titulo, franja, children }: { titulo: string; franja: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-[#0D1122]" style={{ borderColor: `${franja}55`, boxShadow: `0 0 26px -14px ${franja}` }}>
      <div className="px-5 pt-4">
        <span className="neon font-display text-sm font-bold uppercase tracking-[0.18em]" style={{ ["--n" as string]: franja } as CSSProperties}>
          {titulo}
        </span>
        <div className="mt-2 h-px w-full rounded-full" style={{ background: `linear-gradient(90deg, ${franja}, transparent 85%)`, boxShadow: `0 0 8px ${franja}` }} />
      </div>
      <div className="flex flex-col gap-4 p-5">{children}</div>
    </section>
  );
}

// El hielo dibujado (antes era emoji): un cubo con su brillo.
function IconoHielo() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#7FD8FF]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
      <path d="M7 9.6v3" opacity="0.7" />
    </svg>
  );
}

function ItemEstante({
  icono,
  nombre,
  descripcion,
  costo,
  costoOriginal,
  cantidad,
  puntos,
  confirmando,
  comprando,
  onConfirmar,
  onCancelar,
  onComprar,
}: {
  icono: ReactNode;
  nombre: string;
  descripcion: string;
  costo: number;
  costoOriginal: number;
  cantidad: number;
  puntos: number;
  confirmando: boolean;
  comprando: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
  onComprar: () => void;
}) {
  const t = useTranslations("Tienda");
  const alcanza = puntos >= costo;
  const enOferta = costo < costoOriginal;
  return (
    <GlareHover
      width="100%"
      height="auto"
      background="#121729"
      borderRadius="14px"
      borderColor="rgba(255,255,255,0.10)"
      glareColor="#9B85FF"
      glareOpacity={0.35}
      className="!flex !flex-col !gap-3 px-5 py-4 shadow-[0_0_22px_-12px_#9B85FF]"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#05060F]/60">{icono}</span>
        <div className="flex-1">
          <p className="font-display font-semibold text-[#F4F6FB]">{nombre}</p>
          <p className="text-sm text-[#AEB6D3]">{descripcion}</p>
        </div>
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-mono text-xs text-[#F4F6FB]">
          {t("tienes", { n: cantidad })}
        </span>
      </div>

      {!confirmando ? (
        <Boton variante="primario" onClick={onConfirmar} disabled={!alcanza} className="self-start px-4 py-2 text-sm">
          {alcanza ? (
            <>
              {t("comprarPor", { costo })}
              {enOferta && <span className="ml-1 text-white/70 line-through">{costoOriginal}</span>}
            </>
          ) : (
            t("necesitas", { costo })
          )}
        </Boton>
      ) : (
        <div className="flex items-center gap-3">
          <span className="text-sm text-[#F4F6FB]">{t("gastarChispas", { costo })}</span>
          <Boton onClick={onComprar} cargando={comprando} className="px-3 py-1.5 text-sm">
            {t("confirmar")}
          </Boton>
          <button onClick={onCancelar} className="text-sm text-[#AEB6D3] hover:underline">
            {t("cancelar")}
          </button>
        </div>
      )}
    </GlareHover>
  );
}

// ---------- Fase 7: "Colección de Mundos" — los 6 marcos de mundo de una, con descuento ----------
function PaqueteMarcosMundo({
  marcosDesbl,
  nivelesMundo,
  puntos,
  comprando,
  onComprar,
  costo,
}: {
  marcosDesbl: string[];
  nivelesMundo: Record<string, number>;
  puntos: number;
  comprando: boolean;
  onComprar: () => void;
  costo: number;
}) {
  const t = useTranslations("Tienda");
  const mundos = Object.keys(MARCOS_MUNDO);
  const yaCompleto = mundos.every((m) => marcosDesbl.includes(m));
  const alcanzaNivelEnTodos = mundos.every((m) => (nivelesMundo[m] ?? 0) >= NIVEL_MUNDO_REQUERIDO_MARCO);

  if (yaCompleto) {
    return (
      <p className="rounded-xl border border-dashed border-white/10 px-3 py-2 text-sm text-[#E6E9F5]/60">
        {t("paqueteMarcosMundoCompleto")}
      </p>
    );
  }

  return (
    <div className="mt-1 flex flex-col gap-1.5 rounded-xl border border-[#FFC53D]/40 bg-white/[0.05] px-4 py-3">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-[#FFC53D]"><IconoTrazo nombre="corona" className="h-4 w-4" /> {t("items.paqueteMarcosMundo")}</p>
      <p className="text-xs text-[#E6E9F5]/80">{t("paqueteMarcosMundoDescripcion")}</p>
      {alcanzaNivelEnTodos ? (
        <Boton onClick={onComprar} disabled={comprando || puntos < costo} cargando={comprando} className="mt-1 self-start px-4 py-2 text-sm">
          {t("nombreChispas", { nombre: t("items.paqueteMarcosMundo"), costo })}
        </Boton>
      ) : (
        <p className="mt-1 text-xs text-[#E6E9F5]/50">{t("paqueteMarcosMundoRequisito", { n: NIVEL_MUNDO_REQUERIDO_MARCO })}</p>
      )}
    </div>
  );
}
