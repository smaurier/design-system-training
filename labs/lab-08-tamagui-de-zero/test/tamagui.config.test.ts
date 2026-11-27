// Oracle RUNTIME du lab 08 DS, partie 1 : la config (tokens, thèmes, contrastes CALCULÉS). Ne pas modifier.
import { describe, it, expect } from "vitest";
import config from "@lab/tamagui.config";
import { contrastRatio } from "./contrast";

type Themed = Record<string, { val: string }>;
const themes = config.themes as unknown as Record<"light" | "dark", Themed>;
const val = (theme: "light" | "dark", key: string): string => {
  const entry = themes[theme][key];
  expect(entry, `le thème ${theme} doit définir "${key}"`).toBeDefined();
  return entry.val;
};

describe("ENDROIT 2a : les tokens", () => {
  const tokens = config.tokens as unknown as Record<string, Record<string, { val: string | number }>>;

  it("couleurs de marque exactes (sauge, terracotta, blanc chaud)", () => {
    expect(String(tokens.color.sauge500?.val).toLowerCase()).toBe("#6b7e6b");
    expect(String(tokens.color.terracotta500?.val).toLowerCase()).toBe("#c4785a");
    expect(String(tokens.color.chaud100?.val).toLowerCase()).toBe("#f8f5f0");
  });

  it("échelles d'espacement, de rayons et de tailles présentes ; cible tactile >= 44", () => {
    expect(Object.keys(tokens.space).length).toBeGreaterThanOrEqual(5);
    expect(Object.keys(tokens.radius).length).toBeGreaterThanOrEqual(3);
    expect(tokens.size["2"]?.val, "token size 2 = cible tactile").toBeGreaterThanOrEqual(44);
    expect(tokens.size["3"]?.val, "token size 3 = cible Android").toBeGreaterThanOrEqual(48);
  });

  it("aucune clé `true` dans les tokens (réservée par Tamagui 3)", () => {
    for (const category of ["space", "size", "radius", "zIndex"]) expect(Object.keys(tokens[category])).not.toContain("true");
  });

  it("typographies : Fraunces pour les titres, Inter pour le corps", () => {
    const fonts = config.fonts as unknown as Record<string, { family: { val?: string } | string }>;
    const family = (f: { family: { val?: string } | string }) => (typeof f.family === "string" ? f.family : (f.family.val ?? ""));
    expect(family(fonts.heading)).toMatch(/^Fraunces/);
    expect(family(fonts.body)).toMatch(/^Inter/);
  });
});

describe("ENDROIT 2b : les thèmes", () => {
  const required = ["background", "color", "colorMuted", "primary", "primaryHover", "onPrimary", "secondary", "borderColor", "focusRing"];

  it("light et dark existent et exposent toutes les clés sémantiques", () => {
    expect(Object.keys(themes)).toEqual(expect.arrayContaining(["light", "dark"]));
    for (const theme of ["light", "dark"] as const) for (const key of required) expect(val(theme, key)).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it("le thème sombre est vraiment sombre, le clair vraiment clair", () => {
    expect(contrastRatio(val("light", "background"), "#000000")).toBeGreaterThan(contrastRatio(val("light", "background"), "#ffffff"));
    expect(contrastRatio(val("dark", "background"), "#ffffff")).toBeGreaterThan(contrastRatio(val("dark", "background"), "#000000"));
  });
});

describe("ENDROIT 4 : contrastes calculés (WCAG 1.4.3 : 4,5:1 sur le texte)", () => {
  const textPairs: Array<[string, string]> = [
    ["color", "background"],
    ["colorMuted", "background"],
    ["onPrimary", "primary"],
    ["onPrimary", "primaryHover"],
    ["secondary", "background"],
  ];

  for (const theme of ["light", "dark"] as const) {
    for (const [fg, bg] of textPairs) {
      it(`${theme} : ${fg} sur ${bg} >= 4,5:1`, () => {
        expect(contrastRatio(val(theme, fg), val(theme, bg))).toBeGreaterThanOrEqual(4.5);
      });
    }
    it(`${theme} : l'anneau de focus (non-texte) >= 3:1 sur le fond (WCAG 1.4.11)`, () => {
      expect(contrastRatio(val(theme, "focusRing"), val(theme, "background"))).toBeGreaterThanOrEqual(3);
    });
  }
});
