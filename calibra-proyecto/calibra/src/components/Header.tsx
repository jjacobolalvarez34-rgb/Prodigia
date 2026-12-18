"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { IconCasa, IconFlechaAtras } from "@/components/icons";
import { useTrackearPresenciaGlobal } from "@/lib/presencia/useTrackearPresenciaGlobal";
import { usePedirConfirmacionSalida } from "@/lib/navegacion/guardiaSalida";
import { useMensajesNoLeidos } from "@/lib/mensajes/MensajesNoLeidos";
import { textoInsignia } from "@/lib/mensajes/util";
import RecordatorioInvitado from "./RecordatorioInvitado";
import PedirEdadModal from "./PedirEdadModal";
import AceptarTerminosModal from "./AceptarTerminosModal";
import CelebracionConstelaciones from "./recompensas/CelebracionConstelaciones";
import BannerDueloEnCurso from "./duelos/BannerDueloEnCurso";
import Logo from "./Logo";
import MundoSelector from "./MundoSelector";
import ProfileMenu from "./ProfileMenu";
import RecorridoGuiado from "./tutorial/RecorridoGuiado";
import BotonTutorial from "./tutorial/BotonTutorial";
import { recorridoDeRutaWeb } from "@/lib/tutorial/recorridos";
import ThemeToggle from "./ThemeToggle";

// Fase II: el color de acento del nav sigue al mundo en el que estás
// parado — no solo el ícono del tema, toda la interfaz "viaja" contigo.
function colorDelMundo(pathname: string): string {
  if (pathname.startsWith("/enigmia")) return "#0E9F6E";
  if (pathname.startsWith("/geografia")) return "#1E7A8C";
  if (pathname.startsWith("/quimia")) return "#C026D3";
  if (pathname.startsWith("/anatomia")) return "#8B2942";
  if (pathname.startsWith("/melodia")) return "#B8860B";
  if (pathname.startsWith("/trigonometria")) return "#84CC16";
  if (pathname.startsWith("/historia")) return "#A0522D";
  if (pathname.startsWith("/calculia")) return "#4338CA";
  if (pathname.startsWith("/circuitia")) return "#F59E0B";
  if (pathname.startsWith("/estadistica")) return "#0D9488";
  if (pathname.startsWith("/naipia")) return "#B91C1C";
  if (pathname.startsWith("/codia")) return "#06B6D4";
  if (pathname.startsWith("/dinamia")) return "#2563EB";
  if (pathname.startsWith("/vitalia")) return "#16A34A";
  return "#6C4CF1"; // Numeria y el resto de Prodigia (fuera de un mundo) usan el violeta de marca
}

interface Props {
  autenticado?: boolean;
  // El tour guiado de onboarding (Fase W) se desactivó — PrimeraVezTip
  // quedaba con un tip pegado sin forma confiable de reproducir/depurar
  // el problema desde acá (sin consola del navegador a mano). El prop
  // se deja para no romper a page.tsx, pero ya no hace nada.
  mostrarTour?: boolean;
  // Un invitado (sesión anónima) no tiene acceso a Rankeds ni a Social —
  // ver src/lib/auth/guard.ts (bloquearInvitado). Se sacan esos links del
  // nav para no mandarlo a un link que solo lo va a rebotar.
  invitado?: boolean;
}

function LogoLink({ colorMundo, onClic, href = "/" }: { colorMundo: string; onClic: (e: React.MouseEvent, href: string) => void; href?: string }) {
  return (
    <Link
      href={href}
      onClick={(e) => onClic(e, href)}
      aria-label="Prodigia"
      className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-foreground"
    >
      <Logo size={26} colorAro={colorMundo} />
      <span className="hidden sm:inline">Prodigia</span>
    </Link>
  );
}

// Pedido 2026-09-24 (referencia visual): "no hay como devolverse a la
// página anterior, siempre toca volver al menú principal". Flechita chica,
// mismo estilo de placa circular que Boton (rediseño 2026-09-24), que hace
// un `router.back()` real en vez de saltar siempre a "/" — respeta la
// guardia de salida (BotonRendirse.tsx / GuardiaSalidaProvider) igual que
// cualquier otro link del Header. Oculta en "/" (no hay a dónde volver).
function BotonVolverAtras({ colorMundo }: { colorMundo: string }) {
  const t = useTranslations("Nav");
  const router = useRouter();
  const pathname = usePathname();
  const pedirConfirmacion = usePedirConfirmacionSalida();
  if (pathname === "/" || pathname === "/inicio") return null;
  return (
    <button
      type="button"
      aria-label={t("volver")}
      onClick={() => pedirConfirmacion(() => router.back())}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-texto-secundario transition-colors hover:border-[color-mix(in_oklab,var(--boton-acento)_60%,var(--border))] hover:text-foreground"
      style={{ ["--boton-acento" as string]: colorMundo }}
    >
      <IconFlechaAtras className="h-4 w-4" />
    </button>
  );
}

export default function Header({ autenticado = false, invitado = false }: Props) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const router = useRouter();
  const pedirConfirmacion = usePedirConfirmacionSalida();
  const colorMundo = colorDelMundo(pathname ?? "/");
  // Tutorial guiado de la sección abierta (docs/PLAN_TUTORIAL_GUIADO.md).
  const recorrido = autenticado && !invitado ? recorridoDeRutaWeb(pathname ?? "/") : null;

  // Pedido 2026-09-24: cualquier click en el Header (casita, logo, links)
  // primero pasa por la guardia de salida — si hay una partida o una
  // lección en curso, `pedirConfirmacion` abre el modal en vez de navegar
  // y acá se frena la navegación normal del <Link>.
  function manejarClic(e: React.MouseEvent, href: string) {
    const interceptado = pedirConfirmacion(() => router.push(href));
    if (interceptado) e.preventDefault();
  }
  // Rankeds ("usuarios en línea"): Header renderiza en toda página
  // autenticada, así que trackear presencia acá alcanza para reflejar
  // actividad de la app entera, no solo de quien está mirando Rankeds
  // en ese momento. El hook mismo no hace nada si no hay sesión real
  // (landing pública con autenticado=false igual la llama, sin efecto).
  useTrackearPresenciaGlobal();
  // Avisos de mensajes nuevos: insignia en Social (directos) y en Clanes (chat del clan).
  const { noLeidosDirectos, noLeidosClan } = useMensajesNoLeidos();
  const sinLeerPorLink: Record<string, number> = { "/social": noLeidosDirectos, "/clanes": noLeidosClan };

  // Fase 3 del rediseño de Social: Feed pasó a vivir DENTRO de /social
  // (pestaña por default, con Amigos al lado) — ya no es un link
  // suelto. Grupos (ex "Profesor") volvió a tener su propio acceso acá,
  // separado de Social otra vez (con Social reducido a 2 pestañas, ya
  // no entraba como una tercera).
  // Fase 8 (tanda "Clanes: bugs y sistemas faltantes"): Grupos
  // desactivado temporalmente — sacado del nav, código intacto
  // (/profesor sigue existiendo, solo no se linkea desde acá).
  const links = [
    { href: "/leaderboard", label: t("ranking") },
    { href: "/rankeds", label: t("rankeds") },
    { href: "/social", label: t("social") },
    { href: "/clanes", label: t("clanes") },
    { href: "/tienda", label: t("tienda") },
    { href: "/recompensas", label: t("recompensas") },
    { href: "/pro", label: t("pro") },
  ].filter((link) => !invitado || (link.href !== "/rankeds" && link.href !== "/social" && link.href !== "/clanes" && link.href !== "/recompensas"));

  return (
    <header className="border-b border-border">
      {invitado && <RecordatorioInvitado />}
      {autenticado && !invitado && <PedirEdadModal />}
      {autenticado && !invitado && <AceptarTerminosModal />}
      {autenticado && !invitado && <CelebracionConstelaciones />}
      {autenticado && !invitado && <BannerDueloEnCurso />}
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:max-w-6xl">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {autenticado && <BotonVolverAtras colorMundo={colorMundo} />}
          <LogoLink colorMundo={colorMundo} onClic={manejarClic} href={autenticado ? "/inicio" : "/"} />
          {autenticado && <MundoSelector />}
        </div>
        {/* Imagen parte 7 (2026-12-18): los enlaces van juntos en una cápsula desde
            1024 px; más angosto, en el menú desplegable, así el perfil nunca cae a
            otra fila. Sin overflow en el contenedor: los desplegables no se recortan. */}
        <nav className="relative flex items-center justify-end gap-2 sm:gap-3">
          {autenticado && (
            <Link
              href="/inicio"
              onClick={(e) => manejarClic(e, "/inicio")}
              aria-label={t("inicio")}
              className="shrink-0 text-texto-secundario transition-colors hover:text-foreground"
              style={pathname === "/inicio" ? { color: colorMundo, filter: `drop-shadow(0 0 5px ${colorMundo})` } : undefined}
            >
              <IconCasa className="h-5 w-5" />
            </Link>
          )}
          <div className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.03] p-1 lg:flex">
            {links.map((link) => (
              <EnlaceNav key={link.href} link={link} activo={!!pathname?.startsWith(link.href)} colorMundo={colorMundo} sinLeer={autenticado ? (sinLeerPorLink[link.href] ?? 0) : 0} onClick={(e) => manejarClic(e, link.href)} />
            ))}
          </div>
          <MenuEnlaces aviso={autenticado && Object.values(sinLeerPorLink).some((n) => n > 0)}>
            {(cerrar) =>
              links.map((link) => (
                <EnlaceNav
                  key={link.href}
                  link={link}
                  activo={!!pathname?.startsWith(link.href)}
                  colorMundo={colorMundo}
                  sinLeer={autenticado ? (sinLeerPorLink[link.href] ?? 0) : 0}
                  onClick={(e) => {
                    cerrar();
                    manejarClic(e, link.href);
                  }}
                  enMenu
                />
              ))
            }
          </MenuEnlaces>
          {recorrido && <BotonTutorial id={recorrido} acento={colorMundo} />}
          {recorrido && <RecorridoGuiado key={recorrido} id={recorrido} acento={colorMundo} />}
          {autenticado ? <ProfileMenu /> : <ThemeToggle />}
        </nav>
      </div>
    </header>
  );
}

function EnlaceNav({
  link,
  activo,
  colorMundo,
  sinLeer,
  onClick,
  enMenu = false,
}: {
  link: { href: string; label: string };
  activo: boolean;
  colorMundo: string;
  sinLeer: number;
  onClick: (e: React.MouseEvent) => void;
  enMenu?: boolean;
}) {
  const t = useTranslations("Nav");
  return (
    <Link
      href={link.href}
      onClick={onClick}
      className={`flex shrink-0 items-center whitespace-nowrap text-sm transition-colors ${enMenu ? "rounded-xl px-3 py-2.5" : "rounded-full px-3 py-1.5"} ${
        activo ? "font-semibold" : "font-medium text-texto-secundario hover:bg-white/[0.05] hover:text-foreground"
      }`}
      style={activo ? { color: colorMundo, background: `${colorMundo}24`, textShadow: `0 0 10px ${colorMundo}99` } : undefined}
    >
      {link.label}
      {sinLeer > 0 && (
        <span
          role="status"
          aria-label={t("mensajesSinLeer", { n: sinLeer })}
          className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primario px-1 align-middle text-[10px] font-bold leading-none text-white"
        >
          {textoInsignia(sinLeer)}
        </span>
      )}
    </Link>
  );
}

// Menos de 1024 px: los enlaces en un desplegable. Se cierra al elegir, al tocar fuera
// o con Escape.
function MenuEnlaces({ aviso, children }: { aviso: boolean; children: (cerrar: () => void) => React.ReactNode }) {
  const t = useTranslations("Nav");
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);
  return (
    <div ref={caja} className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-label={t("menu")}
        className="relative flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm font-medium text-texto-secundario transition-colors hover:text-foreground sm:px-3"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
          <path d="M3 4.5h10M3 8h10M3 11.5h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">{t("menu")}</span>
        {aviso && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-primario" />}
      </button>
      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 grid w-64 grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#0B0E1A] p-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]">
          {children(() => setAbierto(false))}
        </div>
      )}
    </div>
  );
}
