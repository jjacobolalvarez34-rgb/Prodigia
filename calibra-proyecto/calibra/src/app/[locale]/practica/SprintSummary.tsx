"use client";

import { useTemaHoy } from "@/components/temas/useTemaHoy";
import { celebracionDe } from "@/lib/temas/celebracion";
import { motion } from "framer-motion";
import RepasoErrores from "@/components/practica/RepasoErrores";
import { fallasDeLaPartida } from "@/lib/practica/repasoPartida";
import { useTranslations } from "next-intl";
import CountUp from "@/components/CountUp";
import type { Problem } from "@/lib/practica/problems";
import { estadoResumenPartida } from "@/lib/practica/resumenPartida";
import { IconCheck } from "@/components/icons";
import IconoTrazo from "@/components/IconoTrazo";
import BotonesFinPartida from "@/components/BotonesFinPartida";
import type { DatosFinPartida } from "@/lib/partidas/compartir";
import LogroBanner from "@/components/LogroBanner";
import ApuestaResultado from "@/components/ApuestaResultado";
import NivelMundoSubio, { type NivelMundoInfo } from "@/components/NivelMundoSubio";
import NivelCuentaSubio, { type NivelCuentaInfo } from "@/components/NivelCuentaSubio";
import ChispasGanadasNota from "@/components/ChispasGanadasNota";

import ResultadoDueloBlock, { type ResultadoDuelo } from "@/components/duelos/ResultadoDueloBlock";
import type { Achievement } from "@/types/database";

export interface FinishResponse {
  sprint: {
    total: number;
    correctos: number;
    precision: number | null;
    xpGanado: number;
    chispasGanadas?: number;
    avgTimeMs: number | null;
  };
  historico: {
    total: number;
    correctos: number;
    precision: number | null;
    avgTimeMs: number | null;
    avgXpDiario: number | null;
  };
  puntosTotal: number;
  xpGanadoHoy: number;
  metaAlcanzada: boolean;
  metaXpDiaria: number;
  logrosNuevos: Achievement[];
  apuesta?: { gano: boolean; monto: number } | null;
  nivelMundo?: NivelMundoInfo | null;
  nivelCuenta?: NivelCuentaInfo | null;

}

export type { ResultadoDuelo };

// Objetivo de preguntas de una partida completa (mismo valor que
// TOTAL_PROBLEMAS en SprintRunner.tsx — se repite acá porque son
// componentes separados y ese archivo no lo exporta).
const OBJETIVO_SPRINT = 10;

interface Props {
  resumen: FinishResponse;
  errores: Problem[];
  duelo?: ResultadoDuelo | null;
  onOtraVez: () => void;
  volverHref?: string;
  compartir?: DatosFinPartida | null;
}

function pct(x: number | null): string {
  return x === null ? "—" : `${Math.round(x * 100)}%`;
}

function segundos(ms: number | null): string {
  return ms === null ? "—" : `${(ms / 1000).toFixed(1)}s`;
}

function Comparacion({
  label,
  actual,
  historico,
}: {
  label: string;
  actual: string;
  historico: string;
}) {
  const t = useTranslations("Practica.resumen");
  return (
    <div className="flex items-center justify-between border-b border-border py-3.5 last:border-0">
      <span className="text-sm text-texto-secundario">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="font-mono font-semibold text-foreground">{actual}</span>
        <span className="text-xs text-texto-secundario">{t("vsTuPromedio", { historico })}</span>
      </div>
    </div>
  );
}

export default function SprintSummary({ resumen, errores, duelo, onOtraVez, volverHref = "/numeria", compartir }: Props) {
  const temaHoy = useTemaHoy();
  const celebracion = celebracionDe(temaHoy);
  const t = useTranslations("Practica.resumen");
  const { sprint, historico } = resumen;
  const hayHistorial = historico.total > 0;
  const sprintPerfecto = sprint.total === 10 && sprint.correctos === 10;
  const sinHistorial = t("sinHistorial");
  const estadoResumen = estadoResumenPartida(sprint.total, sprint.correctos, errores.length, OBJETIVO_SPRINT);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-20">
      <LogroBanner logros={resumen.logrosNuevos} />
      <NivelMundoSubio nivelMundo={resumen.nivelMundo} />
      <NivelCuentaSubio nivelCuenta={resumen.nivelCuenta} />

      <ApuestaResultado apuesta={resumen.apuesta ?? null} />

      {sprintPerfecto && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "backOut" }}
          className="rounded-full bg-logro/20 px-5 py-2 text-sm font-bold text-foreground"
        >
          {celebracion?.perfecta ?? t("partidaPerfecta")}
        </motion.div>
      )}
      {/* Halloween: los esqueletos bailan en el resultado (WebP animado ya hecho). */}
      {celebracion && temaHoy?.tema.id === "halloween" && !duelo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/emotes/baile-esqueletos-grande.webp" alt="" className="w-72 max-w-full" />
      )}

      <ResultadoDueloBlock duelo={duelo} />

      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primario/10 text-primario">
          <IconCheck className="h-5 w-5" />
        </span>
        <p className="font-display text-lg font-bold text-foreground">{t("ahiQuedo")}</p>
        <p className="font-mono text-3xl font-bold text-foreground">
          +<CountUp value={sprint.xpGanado} />{" "}
          <span className="text-base font-medium text-texto-secundario">{t("experiencia")}</span>
        </p>
        <ChispasGanadasNota valor={sprint.chispasGanadas ?? 0} />
      </div>

      {resumen.metaAlcanzada && (
        <div className="flex items-center gap-1.5 rounded-full border border-logro/60 bg-logro/10 px-4 py-1.5 text-sm font-medium text-foreground shadow-[0_0_16px_-6px_var(--logro)]">
          <IconoTrazo nombre="corona" className="h-4 w-4 text-logro" /> {t("rompisteTuMeta", { ganado: resumen.xpGanadoHoy, meta: resumen.metaXpDiaria })}
        </div>
      )}

      <div className="w-full max-w-md rounded-2xl border border-border bg-surface px-6 py-4 shadow-sm">
        <Comparacion
          label={t("aciertos")}
          actual={`${sprint.correctos}/${sprint.total}`}
          historico={hayHistorial ? pct(historico.precision) : sinHistorial}
        />
        <Comparacion
          label={t("precision")}
          actual={pct(sprint.precision)}
          historico={hayHistorial ? pct(historico.precision) : sinHistorial}
        />
        <Comparacion
          label={t("velocidadPromedio")}
          actual={segundos(sprint.avgTimeMs)}
          historico={hayHistorial ? segundos(historico.avgTimeMs) : sinHistorial}
        />
        <Comparacion
          label={t("experienciaHoy")}
          actual={`${resumen.xpGanadoHoy}`}
          historico={
            historico.avgXpDiario !== null ? Math.round(historico.avgXpDiario).toString() : sinHistorial
          }
        />
      </div>

      <p className="font-mono text-xs text-texto-secundario">{t("chispasTotales", { n: resumen.puntosTotal })}</p>

      {errores.length > 0 ? (
        <RepasoErrores fallos={fallasDeLaPartida()} />
      ) : estadoResumen === "sinRespuestas" ? (
        <p className="text-sm text-texto-secundario">{t("sinRespuestas")}</p>
      ) : estadoResumen === "incompletaSinErrores" ? (
        <p className="text-sm text-texto-secundario">{t("incompletaSinErrores")}</p>
      ) : (
        <p className="flex items-center gap-1.5 text-sm text-texto-secundario"><IconCheck className="h-4 w-4 text-correcto" /> {t("ningunoFallado")}</p>
      )}

      <BotonesFinPartida onOtraVez={onOtraVez} volverHref={volverHref} compartir={compartir} />
    </div>
  );
}
