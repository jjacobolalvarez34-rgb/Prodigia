import type { CSSProperties, ReactNode } from "react";

// La forma única de los avisos del Inicio (imagen parte 4, 2026-12-17): una franja
// oscura con borde de tubo neón del color del aviso. La usan los carteles plegables
// (CartelPlegable), el minievento «Gánale al modelo» y la doble experiencia, para que
// se lean como una sola tira y no como cinco carteles distintos.
export const CLASE_FRANJA =
  "group relative flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left text-white transition-transform hover:-translate-y-0.5";

export function estiloFranja(acento: string, fondo: string, borde?: string): CSSProperties {
  return {
    background: fondo,
    borderColor: borde ?? `${acento}66`,
    boxShadow: `0 0 18px -8px ${acento}, inset 0 0 12px -8px ${acento}`,
  };
}

export function ContenidoFranja({
  icono,
  eyebrow,
  titulo,
  acento,
  marca,
  derecha,
}: {
  icono: ReactNode;
  eyebrow: string;
  titulo: string;
  acento: string;
  // Punto sobre el dibujo: hay algo por reclamar.
  marca?: boolean;
  derecha?: ReactNode;
}) {
  return (
    <>
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#05060F]/55">
        {icono}
        {marca && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#05060F]" style={{ background: acento, boxShadow: `0 0 8px ${acento}` }} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: acento, textShadow: `0 0 8px ${acento}88` }}>
          {eyebrow}
        </span>
        <span className="truncate font-display text-base font-bold leading-tight">{titulo}</span>
      </span>
      {derecha}
    </>
  );
}

// Botón de la derecha cuando el aviso lleva a jugar directo.
export function BotonFranja({ acento, children }: { acento: string; children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-full border px-3.5 py-1 font-display text-sm font-bold" style={{ borderColor: `${acento}aa`, color: acento, background: `${acento}1a`, boxShadow: `0 0 12px -4px ${acento}` }}>
      {children}
    </span>
  );
}
