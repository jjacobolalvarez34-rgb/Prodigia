"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { capaVisible, type TemaActivo } from "@/lib/temas/temas";
import { PARTICULAS, PASANTES } from "@/lib/temas/dibujos";
import { decoracionHabilitada, decoracionHabilitadaServerSnapshot, subscribeDecoracion } from "@/lib/decoracion";
import { efectosNoApagadosEnAjustes, efectosHabilitadosServerSnapshot, subscribeEfectos } from "@/lib/efectos";
import { svgDeDibujo } from "./DibujoTema";
import { useTemaHoy } from "./useTemaHoy";

// Ambiente de la festividad (docs/eventos/PLAN_FESTIVIDADES.md, capas 1 y 3): copos,
// hojas, corazones… que caen o suben suaves por encima de todo, y cada tanto algo que
// cruza arriba (el trineo, la bruja, el dragón). Un canvas fijo que no recibe toques;
// los dibujos se convierten una vez en imágenes y después solo se estampan. Nunca
// dentro de una partida, y se apaga con «Decoración de temporada» o «Efectos visuales» (a
// mano: «reducir movimiento» del sistema no la apaga).

// Pantallas de juego: ahí no se dibuja nada encima.
const RUTAS_DE_JUEGO = /\/(practica|duelo|duelos\/|reto-|reto\/|zen|serie|diagnostico|partida|calibracion)/;

function imagen(svg: string): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

// 2026-12-17 («que los copos no provoquen tanto lag»): cada dibujo se rasteriza UNA vez a
// un lienzo chico (estampar un SVG en cada cuadro obliga al navegador a redibujarlo), se
// dibuja a ~30 cuadros por segundo, con menos partículas, y la nieve no gira.
type Sprite = HTMLCanvasElement;
const MS_POR_CUADRO = 1000 / 30;
const FACTOR_CANTIDAD = 0.7;

function rasterizar(img: HTMLImageElement, ancho: number): Sprite {
  const alto = Math.max(1, Math.round((ancho * img.height) / Math.max(1, img.width)));
  const c = document.createElement("canvas");
  c.width = ancho;
  c.height = alto;
  c.getContext("2d")!.drawImage(img, 0, 0, ancho, alto);
  return c;
}

interface Particula {
  x: number;
  y: number;
  v: number;
  tam: number;
  giro: number;
  vGiro: number;
  fase: number;
  op: number;
  img: Sprite;
}

export default function CapaTemporada() {
  const tema = useTemaHoy();
  const ruta = usePathname() ?? "";
  const decoracion = useSyncExternalStore(subscribeDecoracion, decoracionHabilitada, decoracionHabilitadaServerSnapshot);
  const efectos = useSyncExternalStore(subscribeEfectos, efectosNoApagadosEnAjustes, efectosHabilitadosServerSnapshot);
  const activa = !!tema && decoracion && efectos && !RUTAS_DE_JUEGO.test(ruta) && capaVisible(tema, "ambiente") && !!tema.tema.particulas;
  if (!activa || !tema) return null;
  return <Lienzo tema={tema} />;
}

function Lienzo({ tema }: { tema: TemaActivo }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const spec = tema.tema.particulas!;
    const conPasante = capaVisible(tema, "pasante") && tema.tema.pasante;
    let vivo = true;
    let particulas: Particula[] = [];
    let pasanteImg: Sprite | null = null;
    let escala = 1;
    let pasante: { x: number; y: number; v: number; dir: 1 | -1; ancho: number; alto: number } | null = null;
    let proximoPasante = performance.now() + 6000 + Math.random() * 8000;
    let ultimo = performance.now();

    const ajustar = () => {
      escala = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * escala;
      canvas.height = window.innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    };
    ajustar();
    window.addEventListener("resize", ajustar);

    const nueva = (imgs: Sprite[], arriba: boolean): Particula => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tam = 12 + Math.random() * 14;
      return {
        x: Math.random() * w,
        y: arriba ? (spec.movimiento === "sube" ? h + tam : -tam) : Math.random() * h,
        v: (spec.movimiento === "flota" ? 8 : 26) + Math.random() * 30,
        tam,
        giro: Math.random() * Math.PI * 2,
        vGiro: (Math.random() - 0.5) * 1.2,
        fase: Math.random() * Math.PI * 2,
        op: 0.45 + Math.random() * 0.4,
        img: imgs[Math.floor(Math.random() * imgs.length)],
      };
    };

    // Menos partículas en pantallas chicas.
    const cantidad = Math.round(spec.cantidad * FACTOR_CANTIDAD * Math.min(1, Math.max(0.5, window.innerWidth / 1200)));
    const gira = spec.tipo !== "farol" && spec.tipo !== "linterna" && spec.tipo !== "nieve";
    let ultimoDibujo = 0;

    Promise.all([
      Promise.all(spec.colores.map((c) => imagen(svgDeDibujo(PARTICULAS[spec.tipo], c, 2)))),
      conPasante ? imagen(svgDeDibujo(PASANTES[tema.tema.pasante!], undefined, 3)) : Promise.resolve(null),
    ]).then(([svgs, svgPasante]) => {
      if (!vivo) return;
      const lado = Math.round(28 * escala);
      const imgs = svgs.map((s) => rasterizar(s, lado));
      pasanteImg = svgPasante ? rasterizar(svgPasante, Math.round(260 * escala)) : null;
      particulas = Array.from({ length: cantidad }, () => nueva(imgs, false));
      const cuadro = (ahora: number) => {
        if (!vivo) return;
        if (ahora - ultimoDibujo < MS_POR_CUADRO) {
          requestAnimationFrame(cuadro);
          return;
        }
        ultimoDibujo = ahora;
        const dt = Math.min(0.08, (ahora - ultimo) / 1000);
        ultimo = ahora;
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        if (document.hidden) {
          requestAnimationFrame(cuadro);
          return;
        }
        for (let i = 0; i < particulas.length; i++) {
          const p = particulas[i];
          p.fase += dt;
          p.giro += p.vGiro * dt;
          if (spec.movimiento === "cae") {
            p.y += p.v * dt;
            p.x += Math.sin(p.fase * 0.9) * 14 * dt;
          } else if (spec.movimiento === "sube") {
            p.y -= p.v * dt;
            p.x += Math.sin(p.fase * 0.7) * 10 * dt;
          } else {
            p.x += Math.cos(p.fase * 0.3) * p.v * dt;
            p.y += Math.sin(p.fase * 0.4) * p.v * 0.6 * dt;
          }
          if (p.y > h + 40 || p.y < -40 || p.x < -40 || p.x > w + 40) particulas[i] = nueva(imgs, true);
          ctx.globalAlpha = p.op;
          if (gira) {
            const c = Math.cos(p.giro) * escala;
            const s = Math.sin(p.giro) * escala;
            ctx.setTransform(c, s, -s, c, p.x * escala, p.y * escala);
            ctx.drawImage(p.img, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
          } else {
            ctx.drawImage(p.img, p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam);
          }
        }
        if (gira) ctx.setTransform(escala, 0, 0, escala, 0, 0);
        ctx.globalAlpha = 1;
        // Lo que cruza el cielo, cada ~40 s, en la franja de arriba.
        if (pasanteImg) {
          if (!pasante && ahora > proximoPasante) {
            const dir = Math.random() < 0.5 ? 1 : -1;
            const ancho = Math.min(260, w * 0.32);
            const alto = (ancho * pasanteImg.height) / pasanteImg.width;
            pasante = { dir, x: dir === 1 ? -ancho : w + ancho, y: h * (0.08 + Math.random() * 0.12), v: (w + ancho * 2) / 9, ancho, alto };
          }
          if (pasante) {
            pasante.x += pasante.v * pasante.dir * dt;
            const bamboleo = Math.sin(ahora / 600) * 6;
            ctx.save();
            ctx.globalAlpha = 0.95;
            ctx.translate(pasante.x, pasante.y + bamboleo);
            if (pasante.dir === -1) ctx.scale(-1, 1);
            ctx.drawImage(pasanteImg, -pasante.ancho / 2, -pasante.alto / 2, pasante.ancho, pasante.alto);
            ctx.restore();
            if ((pasante.dir === 1 && pasante.x > w + pasante.ancho) || (pasante.dir === -1 && pasante.x < -pasante.ancho)) {
              pasante = null;
              proximoPasante = ahora + 32000 + Math.random() * 20000;
            }
          }
        }
        requestAnimationFrame(cuadro);
      };
      requestAnimationFrame(cuadro);
    });

    return () => {
      vivo = false;
      window.removeEventListener("resize", ajustar);
    };
  }, [tema]);

  return <canvas ref={ref} className="particula-tema pointer-events-none fixed inset-0 z-[45] h-full w-full" aria-hidden="true" />;
}
