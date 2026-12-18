import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { mundoDobleExperiencia } from "@/lib/eventos/dobleExperiencia";
import { BotonFranja, CLASE_FRANJA, ContenidoFranja, estiloFranja } from "@/components/temas/franjaAviso";

const ORO = "#FFB627";

// Cartel del evento del día en la portada: qué mundo da doble experiencia hoy
// (src/lib/eventos/dobleExperiencia.ts; la base duplica la Exp, 0247). En la app es
// el paquete que cae en paracaídas sobre esa ciudad. Va como franja, igual que los
// demás avisos del Inicio (tarjeta de franjaAviso.tsx).
export default async function EventoDobleExperiencia() {
  const t = await getTranslations("Componentes.eventoDobleExperiencia");
  const tMundos = await getTranslations("Mundos.nombres");
  const mundo = mundoDobleExperiencia();
  const nombre = tMundos(mundo);
  return (
    <Link href={`/${mundo}`} title={t("descripcion", { mundo: nombre })} className={CLASE_FRANJA} style={estiloFranja(ORO, `linear-gradient(100deg, ${ORO}33, transparent 75%), #0B0A1A`)}>
      <ContenidoFranja
        icono={<Paracaidas />}
        eyebrow={t("eyebrow")}
        titulo={nombre}
        acento={ORO}
        derecha={
          <>
            <span className="hidden shrink-0 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold sm:inline">{t("x2")}</span>
            <BotonFranja acento={ORO}>{t("ir")}</BotonFranja>
          </>
        }
      />
    </Link>
  );
}

function Paracaidas() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 transition-transform group-hover:-translate-y-0.5" fill="none" stroke={ORO} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ filter: `drop-shadow(0 0 3px ${ORO})` }}>
      <path d="M3 11a9 7 0 0 1 18 0" />
      <path d="M3 11c1.5-1.2 3-1.2 4.5 0 1.5-1.2 3-1.2 4.5 0 1.5-1.2 3-1.2 4.5 0 1.5-1.2 3-1.2 4.5 0" />
      <path d="M3 11l7.5 7M21 11l-7.5 7M12 11v7" />
      <rect x="9.5" y="18" width="5" height="3.5" rx="0.8" />
    </svg>
  );
}
