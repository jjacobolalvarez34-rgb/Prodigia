import type { CSSProperties, ReactNode } from "react";

// La ciudad de noche al pie de cada tarjeta de mundo (imagen parte 6, 2026-12-18). Las
// luces están prendidas y se dibujan una sola vez; dos grupos de ventanas y los letreros
// se apagan de vez en cuando con un patrón propio de cada mundo (ritmo y momento salen
// del nombre). Cada grupo es su propia capa y solo cambia su opacidad (.ciudad-capa en
// globals.css), así el navegador no redibuja nada: antes cada ventana tenía su
// animación y con quince tarjetas se trababa.

const ANCHO = 360;
const ALTO = 80;

function semillaDe(texto: string): number {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

function azarCon(semilla: number) {
  let s = semilla % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type Ventana = { x: number; y: number };

function plano(slug: string) {
  const azar = azarCon(semillaDe(slug));
  const edificios: { x: number; w: number; h: number; letrero: boolean }[] = [];
  const grupos: Ventana[][] = [[], [], []];
  let x = -4;
  let k = 0;
  while (x < ANCHO) {
    const w = 26 + Math.floor(azar() * 22);
    const letrero = k % 3 === 1;
    const h = Math.floor(ALTO * (letrero ? 0.42 + azar() * 0.18 : 0.38 + azar() * 0.5));
    edificios.push({ x, w, h, letrero });
    for (let vy = ALTO - h + 6; vy < ALTO - 5; vy += 8) {
      for (let vx = x + 4; vx < x + w - 5; vx += 6) {
        const r = azar();
        if (r < 0.3) grupos[0].push({ x: vx, y: vy });
        else if (r < 0.4) grupos[1].push({ x: vx, y: vy });
        else if (r < 0.5) grupos[2].push({ x: vx, y: vy });
      }
    }
    x += w + 2 + Math.floor(azar() * 3);
    k++;
  }
  // El ritmo propio: cuánto dura cada ciclo y en qué punto arranca (negativo: ya empezado).
  const ritmo = (base: number, rango: number) => ({ "--dur": `${base + Math.floor(azar() * rango)}s`, "--ret": `-${Math.floor(azar() * 9)}s` }) as CSSProperties;
  return { edificios, grupos, ritmos: [ritmo(6, 5), ritmo(8, 6), ritmo(10, 5)] };
}

function Capa({ children, clase, estilo }: { children: ReactNode; clase?: string; estilo?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="xMidYMax slice" className={`absolute inset-0 h-full w-full ${clase ?? ""}`} style={estilo} aria-hidden="true">
      {children}
    </svg>
  );
}

export default function CiudadMundo({ slug, neon, glifo }: { slug: string; neon: string; glifo: string }) {
  const { edificios, grupos, ritmos } = plano(slug);
  const ventanas = (lista: Ventana[]) => lista.map((v, i) => <rect key={i} x={v.x} y={v.y} width={2.5} height={3.5} fill={neon} />);
  const brillo = { filter: `drop-shadow(0 0 2px ${neon})` };
  return (
    <div className="absolute inset-0">
      <Capa>
        {edificios.map((e, i) => (
          <rect key={i} x={e.x} y={ALTO - e.h} width={e.w} height={e.h} fill={i % 2 ? "#111731" : "#0D1228"} />
        ))}
        <rect x="0" y={ALTO - 1} width={ANCHO} height="1" fill={neon} opacity="0.35" />
      </Capa>
      <Capa estilo={brillo}>{ventanas(grupos[0])}</Capa>
      <Capa clase="ciudad-capa ciudad-apagon" estilo={{ ...brillo, ...ritmos[0] }}>
        {ventanas(grupos[1])}
      </Capa>
      <Capa clase="ciudad-capa ciudad-titileo" estilo={{ ...brillo, ...ritmos[1] }}>
        {ventanas(grupos[2])}
      </Capa>
      {glifo && (
        <Capa clase="ciudad-capa ciudad-letrero" estilo={{ filter: `drop-shadow(0 0 2px ${neon}) drop-shadow(0 0 6px ${neon})`, ...ritmos[2] }}>
          {edificios
            .filter((e) => e.letrero)
            .map((e, i) => (
              <text
                key={i}
                x={e.x + e.w / 2}
                y={ALTO - e.h - 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={`color-mix(in oklab, ${neon} 35%, #ffffff)`}
                style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
              >
                {glifo}
              </text>
            ))}
        </Capa>
      )}
    </div>
  );
}

// Pocas estrellas quietas en el cielo de la tarjeta (deterministas, sin animación).
export function EstrellasMundo({ slug }: { slug: string }) {
  const azar = azarCon(semillaDe(`${slug}-cielo`));
  const puntos = Array.from({ length: 12 }, () => ({ x: azar() * 100, y: azar() * 60, r: azar() < 0.2 ? 1.4 : 0.9, o: 0.2 + azar() * 0.45 }));
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      {puntos.map((p, i) => (
        <circle key={i} cx={`${p.x}%`} cy={`${p.y}%`} r={p.r} fill="#C9D2F0" opacity={p.o} />
      ))}
    </svg>
  );
}
