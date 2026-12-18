import { LinearGradient } from "expo-linear-gradient";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { fuente } from "~/tema";
import Texto, { SobreOscuro } from "../Texto";

// La forma única de los avisos del Inicio (imagen parte 4, igual que la web,
// calibra/src/components/temas/franjaAviso.tsx): tarjetas casi cuadradas, oscuras, con
// borde de tubo neón del color del aviso, en una cuadrícula de tres columnas.

const GAP = 8;
const RELLENO = 10;

// El ancho de cada tarjeta: lo mide la cuadrícula. Fuera de ella es null.
export const AnchoAviso = createContext<number | null>(null);
export const useAnchoAviso = () => useContext(AnchoAviso);

export function GrillaAvisos({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [ancho, setAncho] = useState<number | null>(null);
  function medir(e: LayoutChangeEvent) {
    const w = e.nativeEvent.layout.width - RELLENO * 2;
    const tarjeta = Math.floor((w - GAP * 2) / 3);
    if (tarjeta > 0 && tarjeta !== ancho) setAncho(tarjeta);
  }
  return (
    <View onLayout={medir} style={styles.grilla}>
      <Texto style={styles.tituloGrilla}>{titulo.toUpperCase()}</Texto>
      <View style={styles.fila}>{ancho != null && <AnchoAviso.Provider value={ancho}>{children}</AnchoAviso.Provider>}</View>
    </View>
  );
}

export function TarjetaAviso({
  icono,
  eyebrow,
  titulo,
  acento,
  colores,
  borde,
  marca,
  esquina,
  abajo,
  onPress,
  etiqueta,
}: {
  icono: ReactNode;
  eyebrow: string;
  titulo: string;
  acento: string;
  colores?: readonly [string, string, ...string[]];
  borde?: string;
  marca?: boolean;
  esquina?: ReactNode;
  abajo?: ReactNode;
  onPress: () => void;
  etiqueta?: string;
}) {
  const ancho = useAnchoAviso();
  return (
    <SobreOscuro>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={etiqueta ?? titulo}
        style={({ pressed }) => [
          styles.tarjeta,
          { width: ancho ?? "100%", borderColor: borde ?? `${acento}66`, boxShadow: `0px 0px 16px ${acento}55` },
          pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        <LinearGradient colors={colores ?? [`${acento}33`, "#0B0A1A"]} start={{ x: 0, y: 0 }} end={{ x: 0.9, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
        <View style={styles.arriba}>
          <View style={styles.icono}>
            {icono}
            {marca && <View style={[styles.punto, { backgroundColor: acento }]} />}
          </View>
          {esquina}
        </View>
        <View style={{ marginTop: "auto" }}>
          <Texto numberOfLines={1} style={{ fontFamily: fuente.cuerpoBold, fontSize: 9, letterSpacing: 1.4, color: acento }}>
            {eyebrow.toUpperCase()}
          </Texto>
          <Texto numberOfLines={2} style={{ fontFamily: fuente.display, fontSize: 13.5, lineHeight: 17 }}>
            {titulo}
          </Texto>
        </View>
        {abajo}
      </Pressable>
    </SobreOscuro>
  );
}

// Botón o pastilla de abajo, en el color del aviso.
export function PastillaAviso({ acento, children, relleno = false }: { acento: string; children: ReactNode; relleno?: boolean }) {
  return (
    <View style={[styles.pastilla, relleno ? { borderWidth: 1, borderColor: `${acento}aa`, backgroundColor: `${acento}1f` } : { backgroundColor: "rgba(255,255,255,0.1)" }]}>
      <Texto numberOfLines={1} style={{ fontFamily: fuente.cuerpoBold, fontSize: relleno ? 12 : 10, color: relleno ? acento : "rgba(255,255,255,0.9)" }}>
        {children}
      </Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  grilla: { borderRadius: 22, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", backgroundColor: "rgba(255,255,255,0.015)", padding: RELLENO, gap: 8 },
  tituloGrilla: { fontFamily: fuente.cuerpoBold, fontSize: 10, letterSpacing: 2.4, color: "#8892b0", paddingHorizontal: 2 },
  fila: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  tarjeta: { minHeight: 122, gap: 6, padding: 9, borderRadius: 16, borderWidth: 1, backgroundColor: "#0B0A1A" },
  arriba: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  icono: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(5,6,15,0.55)" },
  punto: { position: "absolute", top: -4, right: -4, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: "#05060F" },
  pastilla: { alignSelf: "flex-start", maxWidth: "100%", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
});
