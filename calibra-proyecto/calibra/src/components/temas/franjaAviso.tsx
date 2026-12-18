import type { CSSProperties, ReactNode } from "react";

// La forma única de los avisos del Inicio (imagen parte 4, 2026-12-17): una tarjeta
// casi cuadrada, oscura, con borde de tubo neón del color del aviso, en una cuadrícula
// de tres columnas (cinco avisos en dos filas). La usan los carteles plegables
// (CartelPlegable), el minievento «Gánale al modelo» y la doble experiencia.
export const CLASE_FRANJA =
  "group relative flex h-full min-h-[118px] w-full flex-col gap-2 rounded-2xl border p-2.5 text-left text-white transition-transform hover:-translate-y-0.5 sm:min-h-[132px] sm:p-3";

export function estiloFranja(acento: string, fondo: string, borde?: string): CSSProperties {
  return {
    background: fondo,
    borderColor: borde ?? `${acento}66`,
    boxShadow: `0 0 18px -8px ${acento}, inset 0 0 14px -8px ${acento}`,
  };
}

export function ContenidoFranja({
  icono,
  eyebrow,
  titulo,
  acento,
  marca,
  esquina,
  texto,
  derecha,
}: {
  icono: ReactNode;
  eyebrow: string;
  titulo: string;
  acento: string;
  // Punto sobre el dibujo: hay algo por reclamar.
  marca?: boolean;
  // Arriba a la derecha (la flecha de los carteles que se abren).
  esquina?: ReactNode;
  // Una línea corta bajo el título (solo desde tableta: en el celular no cabe).
  texto?: string;
  // Abajo: el contador, el premio o el botón.
  derecha?: ReactNode;
}) {
  return (
    <>
      <span className="flex items-start justify-between gap-1">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#05060F]/55 sm:h-11 sm:w-11">
          {icono}
          {marca && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#05060F]" style={{ background: acento, boxShadow: `0 0 8px ${acento}` }} />}
        </span>
        {esquina}
      </span>
      <span className="mt-auto flex min-w-0 flex-col">
        <span className="truncate font-mono text-[9px] font-bold uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.2em]" style={{ color: acento, textShadow: `0 0 8px ${acento}88` }}>
          {eyebrow}
        </span>
        <span className="line-clamp-2 font-display text-[13px] font-bold leading-tight sm:text-base">{titulo}</span>
        {texto && <span className="mt-0.5 hidden text-xs leading-snug text-white/60 sm:line-clamp-2">{texto}</span>}
      </span>
      {derecha && <span className="flex flex-wrap items-center gap-1.5 empty:hidden">{derecha}</span>}
    </>
  );
}

// Botón de abajo cuando el aviso lleva a jugar directo.
export function BotonFranja({ acento, children }: { acento: string; children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-full border px-3 py-0.5 font-display text-xs font-bold sm:text-sm" style={{ borderColor: `${acento}aa`, color: acento, background: `${acento}1a`, boxShadow: `0 0 12px -4px ${acento}` }}>
      {children}
    </span>
  );
}
