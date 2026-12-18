"use client";

import type { CSSProperties } from "react";
import { useTemaHoy } from "./useTemaHoy";
import { celebracionDe } from "@/lib/temas/celebracion";

// Minievento de la fecha en las Rankeds (celebracion.ts; los premios los da la base, 0292).
export default function MinieventoRanked() {
  const tema = useTemaHoy();
  const m = celebracionDe(tema)?.ranked;
  if (!tema || !m) return null;
  // Un renglón de la franja de Rankeds (imagen parte 9), junto a la temporada.
  return (
    <div className="flex items-center gap-3 px-4 py-2.5" title={m.texto}>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: tema.tema.acento, boxShadow: `0 0 8px ${tema.tema.acento}` }} />
      <span className="texto-acento shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.2em]" style={{ "--acento": tema.tema.acento } as CSSProperties}>
        Minievento
      </span>
      <span className="min-w-0 truncate text-sm">
        <span className="font-display font-bold text-foreground">{m.nombre}</span>
        <span className="text-texto-secundario"> · {m.texto}</span>
      </span>
    </div>
  );
}
