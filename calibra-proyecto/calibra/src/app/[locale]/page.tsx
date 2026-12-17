import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import VisitanteLanding from "@/components/landing/VisitanteLanding";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Presentacion.metadata");
  return { title: t("title"), description: t("description") };
}

// «/» es siempre la presentación (2026-12-17: «quiero que esté allí»). Con sesión, sus
// botones llevan al inicio de jugador, que vive en /inicio.
export default async function PresentacionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return <VisitanteLanding conSesion={!!user} />;
}
