import MinieventoRanked from "@/components/temas/MinieventoRanked";
import TemporadaActual from "@/components/rankeds/TemporadaActual";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { requireUsuario, bloquearInvitado, requireNivelCuentaRankeds } from "@/lib/auth/guard";
import Header from "@/components/Header";
import RankedsClient from "./RankedsClient";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Rankeds.metadata");
  return { title: "Rankeds", description: t("description") };
}

interface Props {
  searchParams: Promise<{ tab?: string }>;
}

export default async function RankedsPage({ searchParams }: Props) {
  const { tab } = await searchParams;
  const supabase = await createClient();
  const { user, profile } = await requireUsuario(supabase, "/rankeds");
  const tBloqueos = await getTranslations("Bloqueos.invitado.secciones");
  bloquearInvitado(user, tBloqueos("rankeds"));
  requireNivelCuentaRankeds(profile);

  const [{ data: historial }, { data: pendientes }, { data: miTituloNombre }, { data: statsCasual }] = await Promise.all([
    supabase.rpc("mi_historial_duelos", { p_limite: 20 }),
    supabase.rpc("mis_duelos_pendientes"),
    supabase.rpc("titulo_nombre_de", { p_user_id: user.id }),
    supabase.rpc("mis_stats_casual"),
  ]);

  const filaStatsCasual = (statsCasual as Array<{ victorias: number; derrotas: number; empates: number }> | null)?.[0];

  return (
    <>
      <Header autenticado />
      {/* Temporada y minievento en una sola franja fina (imagen parte 9): menos peso antes del contenido. */}
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <div className="mt-6 flex flex-col divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] empty:hidden">
          <TemporadaActual />
          <MinieventoRanked />
        </div>
      </div>
      <RankedsClient
        miElo={profile.elo_rating ?? 800}
        miTituloNombre={miTituloNombre ?? null}
        miUserId={user.id}
        historialInicial={historial ?? []}
        duelosPendientesIniciales={pendientes ?? []}
        statsCasualIniciales={filaStatsCasual ?? { victorias: 0, derrotas: 0, empates: 0 }}
        tabInicial={tab === "buscar" ? "buscar" : "competitivo"}
      />
    </>
  );
}
