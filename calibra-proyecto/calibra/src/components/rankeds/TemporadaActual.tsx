"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import RelojFalta from "@/components/temas/RelojFalta";
import { createClient } from "@/lib/supabase/client";
import { finTemporadaMs, mejorTemporadaRanked, nombreRango, temporadaRankedDe, tierTemporada } from "@/lib/rankeds/temporadas";

// La temporada de rankeds en curso (0296): número, cuenta regresiva hasta la próxima
// Gran Alineación (cuando se entregan las recompensas) y tu mejor temporada.
export default function TemporadaActual() {
  const t = useTranslations("Rankeds.temporada");
  const [ahora, setAhora] = useState<number | null>(null);
  const [mejor, setMejor] = useState<{ rango: string; veces: number } | null>(null);
  useEffect(() => {
    // La hora del navegador (en el servidor no hay reloj): un solo cálculo al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAhora(Date.now());
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) setMejor(await mejorTemporadaRanked(supabase, user.id));
    });
  }, []);
  if (ahora == null) return null;
  const n = temporadaRankedDe(ahora);
  // Un renglón de la franja de Rankeds (imagen parte 9): sin caja propia.
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-4 py-2.5">
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8A317]" style={{ textShadow: "0 0 8px #E8A31788" }}>
        {t("actual", { numero: n })}
      </span>
      <span className="font-mono text-xs tabular-nums text-foreground/90">
        <RelojFalta hasta={finTemporadaMs(n)} texto={(tiempo) => t("terminaEn", { tiempo })} />
      </span>
      <span className="hidden text-xs text-texto-secundario sm:inline">{t("alineacion")}</span>
      {mejor && <span className="text-xs text-texto-secundario sm:ml-auto">{t("mejor", { rango: nombreRango(mejor.rango), tier: tierTemporada(mejor.veces) })}</span>}
    </div>
  );
}
