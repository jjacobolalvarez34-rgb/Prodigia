"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import CiudadMundo, { EstrellasMundo } from "@/components/CiudadMundo";
import AmigosClient from "@/app/[locale]/amigos/AmigosClient";
import CampanaNotificaciones from "@/components/CampanaNotificaciones";
import type { PostFeed } from "./Feed";
import { useAmigos, type Solicitud, type Amigo } from "./useAmigos";
import type { RetoPendienteBase } from "./useRetosPendientes";
import type { InvitacionClan } from "./useInvitacionesClan";

interface Props {
  posts: PostFeed[];
  solicitudesIniciales: Solicitud[];
  amigosIniciales: Amigo[];
  retosIniciales: RetoPendienteBase[];
  invitacionesClanIniciales: InvitacionClan[];
  puedeCrearProblemaPersonalizado: boolean;
}

// Fase 8 (tanda "Clanes: bugs y sistemas faltantes"): Feed queda
// desactivado temporalmente — no navegable, sin selector — hasta una
// sesión futura. A propósito NO se borra Feed.tsx/FeedSidebar.tsx ni
// la carga de posts en page.tsx, solo se dejan de usar acá.
export default function SocialClient({
  posts: _posts,
  solicitudesIniciales,
  amigosIniciales,
  retosIniciales,
  invitacionesClanIniciales,
  puedeCrearProblemaPersonalizado: _puedeCrearProblemaPersonalizado,
}: Props) {
  const amigosState = useAmigos(solicitudesIniciales, amigosIniciales);
  const t = useTranslations("Social");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-10 sm:px-6">
      {/* Carácter de la marca (imagen parte 10): el título en letrero de neón sobre una
          franja de ciudad de noche, la misma liviana de las tarjetas de mundo. */}
      {/* El recorte va en la capa de fondo: el desplegable de la campana no se corta. */}
      <div className="relative z-10 h-28 rounded-3xl border border-[#5DE4FF]/40 bg-[#090C18] shadow-[0_0_26px_-12px_#5DE4FF] sm:h-32">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <EstrellasMundo slug="social" />
          <div className="absolute inset-x-0 bottom-0 h-14 opacity-90">
            <CiudadMundo slug="social" neon="#5DE4FF" glifo="♥" />
          </div>
        </div>
        <div className="relative flex items-start justify-between gap-3 px-5 pt-4">
          <h1 className="neon font-display text-3xl font-bold tracking-tight" style={{ ["--n" as string]: "#5DE4FF" } as CSSProperties}>
            {t("tituloPagina")}
          </h1>
          <CampanaNotificaciones
            amigosState={amigosState}
            retosIniciales={retosIniciales}
            invitacionesClanIniciales={invitacionesClanIniciales}
          />
        </div>
      </div>
      <AmigosClient amigosState={amigosState} />
    </div>
  );
}
