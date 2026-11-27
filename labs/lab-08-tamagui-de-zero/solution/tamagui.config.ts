// tamagui.config.ts : SOLUTION DE REFERENCE (commentee). Ne l'ouvre pas avant ton GREEN.
// Source unique des tokens TribuZen, lue à l'identique par le web et par React Native.
import { createFont, createTamagui, createTokens } from "@tamagui/core";

// ENDROIT 2 (a) : les tokens, valeurs brutes sans sémantique. Aucune clé `true` (refusée par Tamagui 3).
// Les 500 sont les couleurs de marque ; les 700 et 300 existent parce que le 500 ne passe PAS 4,5:1
// avec du blanc (blanc sur sauge500 = 4,36 ; blanc sur terracotta500 = 3,40).
export const tokens = createTokens({
  color: {
    white: "#FFFFFF",
    chaud100: "#F8F5F0",
    anthracite: "#2C2C2C",
    gris300: "#A9B3A9",
    gris600: "#5B6660",
    sauge200: "#C2D1C2",
    sauge300: "#A9BBA9",
    sauge500: "#6B7E6B",
    sauge700: "#4A5A4A",
    sauge800: "#3A483A",
    terracotta300: "#E0A58C",
    terracotta500: "#C4785A",
    terracotta700: "#9A4A2E",
    nuit900: "#1A1F1A",
    nuit100: "#E8ECE8",
  },
  space: { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 },
  // 44 = cible tactile WCAG 2.5.5 / Apple HIG ; 48 = Material (Android).
  size: { 1: 36, 2: 44, 3: 48 },
  radius: { 1: 4, 2: 8, 3: 12, 4: 16, round: 1000 },
  zIndex: { 1: 100, 2: 200, 3: 300 },
});

// Typographies : `face` n'a de sens que sur natif (poids vers fichier chargé).
const heading = createFont({
  family: "Fraunces, Georgia, serif",
  size: { 3: 15, 4: 18, 5: 22, 6: 28 },
  lineHeight: { 3: 22, 4: 26, 5: 30, 6: 36 },
  weight: { 4: "400", 7: "700" },
  letterSpacing: { 4: 0 },
  face: { 400: { normal: "Fraunces-Regular" }, 700: { normal: "Fraunces-Bold" } },
});

const body = createFont({
  family: "Inter, Helvetica, Arial, sans-serif",
  size: { 2: 14, 3: 15, 4: 16 },
  lineHeight: { 2: 20, 3: 22, 4: 24 },
  weight: { 4: "400", 6: "600" },
  letterSpacing: { 4: 0 },
  face: { 400: { normal: "Inter-Regular" }, 600: { normal: "Inter-SemiBold" } },
});

// ENDROIT 2 (b) : les thèmes, la couche sémantique. Un composant ne cite jamais `sauge700`, il cite `primary`.
// ENDROIT 4 : les paires texte/fond passent 4,5:1 dans les DEUX thèmes (l'oracle le calcule).
const light = {
  background: tokens.color.chaud100,
  color: tokens.color.anthracite,
  colorMuted: tokens.color.gris600,
  primary: tokens.color.sauge700,
  primaryHover: tokens.color.sauge800,
  onPrimary: tokens.color.white,
  secondary: tokens.color.sauge700,
  accent: tokens.color.terracotta700,
  borderColor: tokens.color.sauge200,
  focusRing: tokens.color.sauge700,
};

const dark = {
  background: tokens.color.nuit900,
  color: tokens.color.nuit100,
  colorMuted: tokens.color.gris300,
  primary: tokens.color.sauge300,
  primaryHover: tokens.color.sauge200,
  onPrimary: tokens.color.nuit900,
  secondary: tokens.color.sauge300,
  accent: tokens.color.terracotta300,
  borderColor: tokens.color.gris600,
  focusRing: tokens.color.sauge300,
};

const config = createTamagui({
  tokens,
  themes: { light, dark },
  fonts: { heading, body },
  settings: { allowedStyleValues: "somewhat-strict" },
});

// Typage : sans ceci, `backgroundColor="primary"` n'est pas vérifié.
type AppConfig = typeof config;
declare module "@tamagui/core" {
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config;
