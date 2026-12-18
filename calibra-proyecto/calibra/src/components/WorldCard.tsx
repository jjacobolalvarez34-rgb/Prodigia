import { Link } from "@/i18n/navigation";
import type { CSSProperties, ReactElement } from "react";
import { getTranslations } from "next-intl/server";
import { mundoDobleExperiencia } from "@/lib/eventos/dobleExperiencia";
import { IconCandado } from "@/components/icons";
import EsquinaFecha from "@/components/temas/EsquinaFecha";
import CiudadMundo, { EstrellasMundo } from "@/components/CiudadMundo";
import { NEON_MUNDO } from "@/lib/landing/rueda";

interface Props {
  nombre: string;
  descripcion: string;
  Icono: (props: { className?: string }) => ReactElement;
  href: string;
  colorHex: string;
  proximamente?: boolean;
  // Fase 12 (ajuste): con el mundo gratis elegido en el onboarding, casi
  // todas las cuentas tienen la mayoría de las tarjetas bloqueadas acá —
  // a diferencia de "proximamente" (sin link, nada que hacer todavía),
  // esta SÍ lleva a algún lado: el click manda a /mundo-bloqueado, que
  // muestra el precio real y deja comprarlo ahí mismo (requireMundoX en
  // cada página de mundo hace el mismo chequeo si se llega por otra vía).
  bloqueado?: boolean;
}

// Noche de Prodigia (imagen parte 6, 2026-12-17): cada tarjeta es la ciudad de noche,
// con la vibra de la portada: borde de tubo del neón del mundo, el nombre en neón,
// estrellas y un horizonte con las ventanas y el glifo del mundo (CiudadMundo.tsx: las
// luces se apagan de vez en cuando con el patrón de cada mundo, sin trabar la página).
// Bloqueada o próxima, el mismo tubo apagado.
export default async function WorldCard({ nombre, descripcion, Icono, href, colorHex, proximamente, bloqueado }: Props) {
  const t = await getTranslations("Componentes");
  const slug = href.replace("/", "");
  const luz = NEON_MUNDO[slug] ?? { neon: colorHex, glifo: "" };
  const neon = luz.neon;

  if (proximamente || bloqueado) {
    const contenido = (
      <>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border bg-[#05060F]/60" style={{ borderColor: `${neon}33`, color: `${neon}77` }}>
          <Icono className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-lg font-bold" style={{ color: `color-mix(in oklab, ${neon} 30%, #8892b0)` }}>
            {nombre}
          </p>
          <p className="mt-0.5 text-xs text-texto-secundario">{descripcion}</p>
        </div>
        <span className="flex items-center gap-1 self-start rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/40">
          {bloqueado && <IconCandado className="h-2.5 w-2.5" />} {bloqueado ? t("worldCard.bloqueado") : t("worldCard.proximamente")}
        </span>
      </>
    );
    const clase = "group flex flex-col gap-3 rounded-2xl border border-dashed bg-[#0A0D1A] px-6 py-7";
    if (proximamente)
      return (
        <div className={clase} style={{ borderColor: `${neon}2a` }}>
          {contenido}
        </div>
      );
    return (
      <Link href={`/mundo-bloqueado?mundo=${slug}`} className={`${clase} transition-colors hover:bg-[#0C1020]`} style={{ borderColor: `${neon}33` }}>
        {contenido}
      </Link>
    );
  }

  // Evento del día (src/lib/eventos/dobleExperiencia.ts): este mundo da el doble de Exp.
  const dobleExperiencia = mundoDobleExperiencia() === slug;
  return (
    <Link
      href={href}
      className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl border bg-[#090C18] text-white transition-all duration-200 hover:-translate-y-1"
      style={{ borderColor: `${neon}77`, boxShadow: `0 0 22px -10px ${neon}, inset 0 0 22px -14px ${neon}` }}
    >
      <EstrellasMundo slug={slug} />
      <EsquinaFecha />
      <div className="relative flex flex-col gap-3 px-6 pt-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border bg-[#05060F]/60" style={{ borderColor: `${neon}88`, color: neon, filter: `drop-shadow(0 0 4px ${neon})` }}>
          <Icono className="h-5 w-5" />
        </span>
        <div>
          <p className="neon font-display text-xl font-bold tracking-wide" style={{ ["--n" as string]: neon } as CSSProperties}>
            {nombre}
          </p>
          <p className="mt-1 max-w-[92%] text-sm text-white/65">{descripcion}</p>
        </div>
      </div>
      <div className="relative mt-auto h-20 opacity-90 transition-opacity group-hover:opacity-100">
        <CiudadMundo slug={slug} neon={neon} glifo={luz.glifo} />
      </div>
      {dobleExperiencia && (
        <span
          className="absolute right-4 top-4 rounded-full border px-2.5 py-1 font-display text-xs font-bold"
          style={{ borderColor: "#FFB627aa", color: "#FFB627", background: "#FFB6271a", boxShadow: "0 0 14px -4px #FFB627" }}
        >
          {t("worldCard.dobleExperiencia")}
        </span>
      )}
    </Link>
  );
}
