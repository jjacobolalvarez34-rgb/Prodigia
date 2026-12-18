import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUsuario } from "@/lib/auth/guard";
import Header from "@/components/Header";
import Avatar from "@/components/Avatar";
import WorldCard from "@/components/WorldCard";
import EventoDobleExperiencia from "@/components/EventoDobleExperiencia";
import TarjetaRecompensas from "@/components/recompensas/TarjetaRecompensas";
import PrimerosPasos from "@/components/recompensas/PrimerosPasos";
import { calcularRachaDiaria, lunesDeEstaSemanaIso } from "@/lib/practica/racha";
import RepararRacha from "@/components/RepararRacha";
import CartelTemporada from "@/components/temas/CartelTemporada";
import MinieventoInicio from "@/components/temas/MinieventoInicio";
import CartelAlineacion from "@/components/alineacion/CartelAlineacion";
import IconoTrazo from "@/components/IconoTrazo";
import type { NombreTrazo } from "@/lib/iconosTrazo";
import { BotonFranja, CLASE_FRANJA, ContenidoFranja, estiloFranja } from "@/components/temas/franjaAviso";
import { aplicarCongelamientoSiHaceFalta } from "@/lib/practica/congelamientos";
import { IconSuma, IconLogica, IconGeometria, IconLlama, IconCheck, IconQuimica, IconAnatomia, IconMelodia, IconTrigonometria, IconHistoria, IconCalculia, IconCircuitia, IconEstadistica, IconNaipia, IconCodia, IconDinamia, IconVitalia } from "@/components/icons";
import { tieneMundo } from "@/lib/mundos/precios";
import { sabadoDelFinde } from "@/lib/retoFinde";
import TareasInicio from "@/components/curso/TareasInicio";
import BannerGanaleModelo from "@/components/ganaleModelo/BannerGanaleModelo";
import SaludoInicio from "./SaludoInicio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home.metadata");
  return { title: t("title"), description: t("description") };
}

// El inicio de jugador («modo juego»). Desde 2026-12-17 vive en /inicio: «/» es siempre
// la presentación, con o sin sesión, y al iniciar sesión se llega aquí.

export default async function InicioJugadorPage() {
  const t = await getTranslations("Home");
  const tMundos = await getTranslations("Mundos.nombres");
  const tFinde = await getTranslations("RetoFinde");
  const supabase = await createClient();
  const { user, profile } = await requireUsuario(supabase, "/inicio");

  const ahora = new Date();
  const hoyIso = ahora.toISOString().slice(0, 10);
  const hace7dias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  // Si ayer se te escapó el día pero tenías un congelamiento comprado,
  // se aplica acá antes de calcular la racha — así nunca se ve el corte.
  await aplicarCongelamientoSiHaceFalta(supabase);

  const semanaIso = lunesDeEstaSemanaIso();

  const [{ data: dailyRows }, { data: attemptsSemana }, { data: logicAttemptsSemana }, { data: retoHoy }, { data: retoSemana }] =
    await Promise.all([
      supabase
        .from("daily_progress")
        .select("fecha, xp_ganado, meta_alcanzada, congelado")
        .eq("user_id", user.id)
        .order("fecha", { ascending: false })
        .limit(60),
      supabase.from("attempts").select("correct").eq("user_id", user.id).gte("created_at", hace7dias),
      supabase.from("logic_attempts").select("correct").eq("user_id", user.id).gte("created_at", hace7dias),
      supabase
        .from("retos_diarios_completados")
        .select("correctos")
        .eq("user_id", user.id)
        .eq("fecha", hoyIso)
        .maybeSingle(),
      supabase
        .from("retos_semanales_completados")
        .select("correctos")
        .eq("user_id", user.id)
        .eq("semana_inicio", semanaIso)
        .maybeSingle(),
    ]);

  const racha = calcularRachaDiaria(dailyRows ?? [], hoyIso);
  const intentosGlobales = [...(attemptsSemana ?? []), ...(logicAttemptsSemana ?? [])];
  const precision7dias =
    intentosGlobales.length > 0
      ? Math.round((intentosGlobales.filter((a) => a.correct).length / intentosGlobales.length) * 100)
      : null;

  return (
    <>
      <Header autenticado mostrarTour invitado={user.is_anonymous} />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6">
        <div className="flex items-center gap-3">
          <Avatar url={profile.avatar_url} nombre={profile.display_name} size={48} />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              <SaludoInicio nombre={profile.display_name ?? ""} />
            </h1>
            <p className="mt-0.5 font-mono text-xs text-texto-secundario">
              {t("chispasTotales", { n: profile.puntos_total })}
            </p>
          </div>
        </div>

        {/* Los avisos del día como tarjetas iguales, en dos filas (imagen parte 4). */}
        <section className="grid grid-cols-3 gap-2 rounded-3xl border border-white/[0.06] bg-white/[0.015] p-2.5" aria-label={t("avisos")}>
          <p className="col-span-full px-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-texto-secundario">{t("avisos")}</p>
          <CartelAlineacion invitado={user.is_anonymous} />
          <CartelTemporada />
          <MinieventoInicio />
          <BannerGanaleModelo franja />
          <EventoDobleExperiencia />
        </section>
        {!user.is_anonymous && <RepararRacha />}

        <section className="grid grid-cols-3 gap-3" data-tour="inicio-metricas">
          <MetricaCard
            icono={<IconLlama className="h-4 w-4 text-racha" />}
            label={t("racha")}
            valor={t("rachaValor", { racha })}
          />
          <MetricaCard
            icono={<IconCheck className="h-4 w-4 text-correcto" />}
            label={t("precision7dias")}
            valor={precision7dias === null ? t("sinDatos") : `${precision7dias}%`}
          />
          <MetricaCard
            icono={<IconoTrazo nombre="rayo" className="h-4 w-4 text-logro" />}
            label={t("chispas")}
            valor={`${profile.puntos_total}`}
          />
        </section>

        {/* Los tres retos como tarjetas iguales en una fila, con la forma de los avisos (imagen parte 5). */}
        <div className="grid grid-cols-3 gap-2" data-tour="inicio-retos">
          <TarjetaReto
            href="/reto-diario"
            acento="#FFB627"
            fondo="linear-gradient(160deg, #FFB62733, transparent 70%), #0B0A1A"
            icono={retoHoy ? "check" : "reloj"}
            eyebrow={t("retoEyebrow.diario")}
            titulo={t("retoDiario")}
            texto={retoHoy ? t("retoDiarioHecho", { correctos: retoHoy.correctos }) : t("retoDiarioDescripcion")}
            boton={retoHoy ? t("ver") : t("jugar")}
          />
          <TarjetaReto
            href="/reto-semanal"
            acento="#9B85FF"
            fondo="linear-gradient(160deg, #7C5CFF40, transparent 70%), #0B0A1A"
            icono={retoSemana ? "check" : "grafico"}
            eyebrow={t("retoEyebrow.semanal")}
            titulo={t("retoSemanal")}
            texto={retoSemana ? t("retoSemanalHecho", { correctos: retoSemana.correctos }) : t("retoSemanalDescripcion")}
            boton={retoSemana ? t("ver") : t("jugar")}
          />
          {/* Reto de fin de semana (0281): sábado y domingo, premios en Cometas. */}
          <TarjetaReto
            href="/reto-finde"
            acento="#5DE4FF"
            fondo="linear-gradient(160deg, #5DE4FF2e, transparent 70%), #0B0A1A"
            icono="cometa"
            eyebrow={t("retoEyebrow.finde")}
            titulo={tFinde("tarjeta")}
            texto={sabadoDelFinde() ? tFinde("tarjetaActivo") : tFinde("tarjetaInactivo")}
            boton={sabadoDelFinde() ? t("jugar") : t("ver")}
          />
        </div>

        {!user.is_anonymous && <TareasInicio />}
        {!user.is_anonymous && <PrimerosPasos />}
        {!user.is_anonymous && (
          <div data-tour="inicio-recompensas">
            <TarjetaRecompensas />
          </div>
        )}

        <section className="flex flex-col gap-4" data-tour="inicio-mundos">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{t("tusMundos")}</h2>
            <p className="text-xs text-texto-secundario">{t("tusMundosDescripcion")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <WorldCard
              nombre={tMundos("numeria")}
              descripcion={t("mundos.numeria")}
              Icono={IconSuma}
              href="/numeria"
              colorHex="#6C4CF1"
              bloqueado={!tieneMundo(profile, "numeria")}
            />
            <WorldCard
              nombre={tMundos("enigmia")}
              descripcion={t("mundos.enigmia")}
              Icono={IconLogica}
              href="/enigmia"
              colorHex="#0E9F6E"
              bloqueado={!tieneMundo(profile, "enigmia")}
            />
            <WorldCard
              nombre={tMundos("geografia")}
              descripcion={t("mundos.geografia")}
              Icono={IconGeometria}
              href="/geografia"
              colorHex="#1E7A8C"
              bloqueado={!tieneMundo(profile, "geografia")}
            />
            <WorldCard
              nombre={tMundos("quimia")}
              descripcion={t("mundos.quimia")}
              Icono={IconQuimica}
              href="/quimia"
              colorHex="#C026D3"
              bloqueado={!tieneMundo(profile, "quimia")}
            />
            <WorldCard
              nombre={tMundos("anatomia")}
              descripcion={t("mundos.anatomia")}
              Icono={IconAnatomia}
              href="/anatomia"
              colorHex="#8B2942"
              bloqueado={!tieneMundo(profile, "anatomia")}
            />
            <WorldCard
              nombre={tMundos("melodia")}
              descripcion={t("mundos.melodia")}
              Icono={IconMelodia}
              href="/melodia"
              colorHex="#B8860B"
              bloqueado={!tieneMundo(profile, "melodia")}
            />
            <WorldCard
              nombre={tMundos("trigonometria")}
              descripcion={t("mundos.trigonometria")}
              Icono={IconTrigonometria}
              href="/trigonometria"
              colorHex="#84CC16"
              bloqueado={!tieneMundo(profile, "trigonometria")}
            />
            <WorldCard
              nombre={tMundos("historia")}
              descripcion={t("mundos.historia")}
              Icono={IconHistoria}
              href="/historia"
              colorHex="#A0522D"
              bloqueado={!tieneMundo(profile, "historia")}
            />
            <WorldCard
              nombre={tMundos("calculia")}
              descripcion={t("mundos.calculia")}
              Icono={IconCalculia}
              href="/calculia"
              colorHex="#4338CA"
              bloqueado={!tieneMundo(profile, "calculia")}
            />
            <WorldCard
              nombre={tMundos("circuitia")}
              descripcion={t("mundos.circuitia")}
              Icono={IconCircuitia}
              href="/circuitia"
              colorHex="#F59E0B"
              bloqueado={!tieneMundo(profile, "circuitia")}
            />
            <WorldCard
              nombre={tMundos("estadistica")}
              descripcion={t("mundos.estadistica")}
              Icono={IconEstadistica}
              href="/estadistica"
              colorHex="#0D9488"
              bloqueado={!tieneMundo(profile, "estadistica")}
            />
            <WorldCard
              nombre={tMundos("naipia")}
              descripcion={t("mundos.naipia")}
              Icono={IconNaipia}
              href="/naipia"
              colorHex="#B91C1C"
              bloqueado={!tieneMundo(profile, "naipia")}
            />
            <WorldCard
              nombre={tMundos("codia")}
              descripcion={t("mundos.codia")}
              Icono={IconCodia}
              href="/codia"
              colorHex="#06B6D4"
              bloqueado={!tieneMundo(profile, "codia")}
            />
            <WorldCard
              nombre={tMundos("dinamia")}
              descripcion={t("mundos.dinamia")}
              Icono={IconDinamia}
              href="/dinamia"
              colorHex="#2563EB"
              bloqueado={!tieneMundo(profile, "dinamia")}
            />
            <WorldCard
              nombre={tMundos("vitalia")}
              descripcion={t("mundos.vitalia")}
              Icono={IconVitalia}
              href="/vitalia"
              colorHex="#16A34A"
              bloqueado={!tieneMundo(profile, "vitalia")}
            />
          </div>
        </section>
      </div>
    </>
  );
}

function MetricaCard({ icono, label, valor }: { icono: ReactNode; label: string; valor: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-1.5 text-texto-secundario">
        {icono}
        <span className="text-[10px] font-medium uppercase tracking-wide">{label}</span>
      </div>
      <span className="font-mono text-lg font-bold text-foreground">{valor}</span>
    </div>
  );
}

function TarjetaReto({ href, acento, fondo, icono, eyebrow, titulo, texto, boton }: { href: string; acento: string; fondo: string; icono: NombreTrazo; eyebrow: string; titulo: string; texto: string; boton: string }) {
  return (
    <Link href={href} className={CLASE_FRANJA} style={estiloFranja(acento, fondo)}>
      <ContenidoFranja
        icono={<span style={{ color: acento, filter: `drop-shadow(0 0 4px ${acento})` }}><IconoTrazo nombre={icono} className="h-5 w-5" /></span>}
        eyebrow={eyebrow}
        titulo={titulo}
        texto={texto}
        acento={acento}
        derecha={<BotonFranja acento={acento}>{boton}</BotonFranja>}
      />
    </Link>
  );
}
