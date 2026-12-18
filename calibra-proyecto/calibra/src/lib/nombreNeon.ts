import type { CSSProperties } from "react";
import type { AnimacionNombre } from "@/types/database";

// El nombre del perfil como tubo de neón (imagen parte 8, 2026-12-18): el color que
// eligió el jugador (o el violeta de la marca) queda en el halo y el centro casi
// blanco, así se lee sobre el fondo de noche. Las animaciones que pintan su propio
// degradé o su propio neón no se tocan.
const CON_COLOR_PROPIO: ReadonlySet<AnimacionNombre> = new Set(["arcoiris", "brillo", "prisma", "neon"]);

export function estiloNombreNeon(color: string | null | undefined, animacion?: AnimacionNombre | null): CSSProperties | undefined {
  if (animacion && CON_COLOR_PROPIO.has(animacion)) return color ? { color } : undefined;
  const c = color || "#9B85FF";
  return {
    color: `color-mix(in oklab, ${c} 38%, #ffffff)`,
    textShadow: `0 0 1px #fff, 0 0 6px ${c}, 0 0 16px ${c}, 0 0 34px color-mix(in oklab, ${c} 55%, transparent)`,
  };
}
