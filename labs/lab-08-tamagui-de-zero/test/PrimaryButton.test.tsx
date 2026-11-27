// Oracle RUNTIME du lab 08 DS, partie 2 : PrimaryButton sur la cible WEB (jsdom). Ne pas modifier.
// Le rendu natif iOS / Android n'est PAS testé ici (voir README, « Ce que l'oracle ne voit pas »).
import { describe, it, expect, vi, afterEach } from "vitest";
import type { ReactNode } from "react";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { TamaguiProvider } from "@tamagui/core";
import { composeStories } from "@storybook/react-vite";
import config from "@lab/tamagui.config";
import { PrimaryButton, PrimaryButtonFrame } from "@lab/PrimaryButton";
import * as stories from "@lab/PrimaryButton.stories";
import { contrastRatio, declarationsFor, varName } from "./contrast";

afterEach(cleanup);

type Theme = "light" | "dark";
const themed = (ui: ReactNode, theme: Theme = "light") => (
  <TamaguiProvider config={config} defaultTheme={theme}>
    {ui}
  </TamaguiProvider>
);
const themes = config.themes as unknown as Record<Theme, Record<string, { val: string }>>;
const tokens = config.tokens as unknown as Record<string, Record<string, { val: number }>>;

/** Valeur CSS d'une propriété sur l'élément, hors règles d'état (:hover, :focus-visible, aria-disabled). */
function base(el: Element, property: string): string | undefined {
  return declarationsFor(el).find((d) => d.property === property && !/:(hover|focus|focus-visible)|aria-disabled/.test(d.selector))?.value;
}
function state(el: Element, property: string, pseudo: string): string | undefined {
  return declarationsFor(el).find((d) => d.property === property && d.selector.includes(pseudo))?.value;
}
/** Résout `var(--primary)` vers l'hexadécimal du thème, ou échoue. */
function resolve(value: string | undefined, theme: Theme): string {
  const name = varName(value);
  expect(name, `"${value}" doit être une variable de thème, pas une valeur en dur`).toBeDefined();
  const entry = themes[theme][name as string];
  expect(entry, `la variable --${name} doit exister dans le thème ${theme}`).toBeDefined();
  return entry.val;
}
const label = (el: HTMLElement) => el.querySelector("span") as HTMLElement;

describe("ENDROITS 1 + 3 : contrat et hygiène DOM", () => {
  it("rend un vrai <button type=\"button\"> par défaut, type=\"submit\" respecté", () => {
    const { rerender } = render(themed(<PrimaryButton>Enregistrer</PrimaryButton>));
    const el = screen.getByRole("button", { name: "Enregistrer" });
    expect(el.tagName).toBe("BUTTON");
    expect(el).toHaveAttribute("type", "button");
    rerender(themed(<PrimaryButton type="submit">Enregistrer</PrimaryButton>));
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("tone, loading et les clauses de plateforme ne fuient pas vers le DOM ; data-* passe", () => {
    render(themed(<PrimaryButton tone="secondary" loading data-testid="btn">Envoyer</PrimaryButton>));
    const el = screen.getByTestId("btn");
    for (const attr of ["tone", "loading", "onpress", "onPress", "elevation", "hoverstyle", "name", "render"]) {
      expect(el, `attribut ${attr}`).not.toHaveAttribute(attr);
    }
    for (const a of Array.from(el.attributes)) expect(a.value, `attribut ${a.name}`).not.toMatch(/\b(ios|android|web):/);
  });

  it("aucun console.error ni console.warn pendant le rendu de toutes les variantes", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      themed(
        <>
          <PrimaryButton>a</PrimaryButton>
          <PrimaryButton tone="secondary">b</PrimaryButton>
          <PrimaryButton tone="ghost">c</PrimaryButton>
          <PrimaryButton loading>d</PrimaryButton>
          <PrimaryButton disabled>e</PrimaryButton>
        </>,
        "dark",
      ),
    );
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    err.mockRestore();
    warn.mockRestore();
  });
});

describe("ENDROIT 2 : le mapping prop vers style, par les tokens (règles CSS réellement injectées)", () => {
  it("primary : fond = variable de thème primary, survol = primaryHover, texte = onPrimary", () => {
    render(themed(<PrimaryButton>Enregistrer</PrimaryButton>));
    const el = screen.getByRole("button");
    expect(varName(base(el, "background-color"))).toBe("primary");
    expect(varName(state(el, "background-color", ":hover"))).toBe("primaryHover");
    expect(varName(base(label(el), "color"))).toBe("onPrimary");
  });

  it("secondary : fond transparent, bordure = secondary ; ghost : transparent sans bordure colorée", () => {
    const { unmount } = render(themed(<PrimaryButton tone="secondary">Annuler</PrimaryButton>));
    const sec = screen.getByRole("button");
    expect(base(sec, "background-color")).toBe("transparent");
    expect(varName(base(sec, "border-color"))).toBe("secondary");
    expect(varName(base(label(sec), "color"))).toBe("secondary");
    unmount();
    render(themed(<PrimaryButton tone="ghost">Plus tard</PrimaryButton>));
    const ghost = screen.getByRole("button");
    expect(base(ghost, "background-color")).toBe("transparent");
    expect(base(ghost, "border-color")).toBe("transparent");
  });

  it("aucune couleur ni taille en dur sur le bouton : tout passe par var(--…)", () => {
    render(themed(<PrimaryButton>Enregistrer</PrimaryButton>));
    const el = screen.getByRole("button");
    const decls = declarationsFor(el);
    expect(decls.length).toBeGreaterThan(0);
    for (const d of decls) {
      expect(d.value, `${d.property} (${d.selector})`).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(/);
    }
    for (const property of ["padding-inline", "padding-block", "border-radius", "min-height", "min-width", "gap"]) {
      const value = base(el, property);
      expect(value, `${property} doit être un token`).toMatch(/^var\(--t-/);
    }
  });

  it("changer de thème change les valeurs sans toucher au composant : mêmes classes, thème différent", () => {
    const { unmount } = render(themed(<PrimaryButton>Ok</PrimaryButton>, "light"));
    const lightClasses = screen.getByRole("button").className;
    unmount();
    const { container } = render(themed(<PrimaryButton>Ok</PrimaryButton>, "dark"));
    expect(screen.getByRole("button").className).toBe(lightClasses);
    expect(container.innerHTML).toContain("t_dark");
  });

  it("style conditionnel par plateforme : web = cursor pointer ; la cible Android (48) est déclarée mais pas appliquée sur web", () => {
    render(themed(<PrimaryButton>Ok</PrimaryButton>));
    const el = screen.getByRole("button");
    expect(base(el, "cursor")).toBe("pointer");
    // sur web : la hauteur minimale est le token size 2 (44), pas le token size 3 (48)
    expect(base(el, "min-height")).toBe("var(--t-size-2)");
    const defaults = (PrimaryButtonFrame as unknown as { staticConfig: { defaultProps: Record<string, unknown> } }).staticConfig.defaultProps;
    expect(String(defaults.cursor)).toMatch(/\bweb:/);
    expect(String(defaults.minHeight)).toMatch(/\bandroid:/);
    expect(tokens.size["2"].val).toBeGreaterThanOrEqual(44);
    expect(tokens.size["3"].val).toBeGreaterThanOrEqual(48);
  });
});

describe("ENDROIT 4 : accessibilité (cible web)", () => {
  it("cible de 44 px minimum : min-height ET min-width résolus depuis le token size", () => {
    render(themed(<PrimaryButton>Ok</PrimaryButton>));
    const el = screen.getByRole("button");
    for (const property of ["min-height", "min-width"]) {
      const name = varName(base(el, property));
      expect(name, property).toMatch(/^t-size-\d+$/);
      const key = (name as string).replace("t-size-", "");
      expect(tokens.size[key].val, property).toBeGreaterThanOrEqual(44);
    }
  });

  it("contraste de bout en bout : couleur du texte résolue sur le fond résolu >= 4,5:1, dans les deux thèmes, pour chaque ton", () => {
    for (const theme of ["light", "dark"] as const) {
      for (const tone of ["primary", "secondary", "ghost"] as const) {
        const { unmount } = render(themed(<PrimaryButton tone={tone}>Texte</PrimaryButton>, theme));
        const el = screen.getByRole("button");
        const fg = resolve(base(label(el), "color"), theme);
        const bgValue = base(el, "background-color");
        const bg = bgValue === "transparent" ? themes[theme].background.val : resolve(bgValue, theme);
        expect(contrastRatio(fg, bg), `${tone} en ${theme}`).toBeGreaterThanOrEqual(4.5);
        if (tone === "primary") {
          const hover = resolve(state(el, "background-color", ":hover"), theme);
          expect(contrastRatio(fg, hover), `${tone} survolé en ${theme}`).toBeGreaterThanOrEqual(4.5);
        }
        unmount();
      }
    }
  });

  it("focus visible : anneau en token de thème, au clavier", async () => {
    const onPress = vi.fn();
    render(themed(<PrimaryButton onPress={onPress}>Ok</PrimaryButton>));
    const el = screen.getByRole("button");
    expect(varName(state(el, "outline-color", ":focus-visible"))).toBe("focusRing");
    expect(state(el, "outline-width", ":focus-visible")).toBeDefined();
    await userEvent.tab();
    expect(el).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("onPress se déclenche au clic", async () => {
    const onPress = vi.fn();
    render(themed(<PrimaryButton onPress={onPress}>Ok</PrimaryButton>));
    await userEvent.click(screen.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("disabled : attribut réel, aucun onPress, style désactivé déclaré", async () => {
    const onPress = vi.fn();
    render(themed(<PrimaryButton disabled onPress={onPress}>Envoyer</PrimaryButton>));
    const el = screen.getByRole("button", { name: "Envoyer" });
    expect(el).toBeDisabled();
    await userEvent.click(el);
    expect(onPress).not.toHaveBeenCalled();
    expect(declarationsFor(el).some((d) => d.property === "opacity" && d.selector.includes("aria-disabled"))).toBe(true);
  });

  it("loading : désactivé, aria-busy, spinner décoratif, nom accessible intact, onPress muet", async () => {
    const onPress = vi.fn();
    render(themed(<PrimaryButton loading onPress={onPress}>Enregistrer</PrimaryButton>));
    const el = screen.getByRole("button", { name: "Enregistrer" });
    expect(el).toBeDisabled();
    expect(el).toHaveAttribute("aria-busy", "true");
    const spinner = el.querySelector("[data-spinner]");
    expect(spinner).not.toBeNull();
    expect(spinner).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(el);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("sans loading : ni aria-busy ni spinner", () => {
    render(themed(<PrimaryButton>Ok</PrimaryButton>));
    const el = screen.getByRole("button");
    expect(el).not.toHaveAttribute("aria-busy");
    expect(el.querySelector("[data-spinner]")).toBeNull();
  });

  it("aucune violation axe, thèmes clair et sombre, tous états", async () => {
    for (const theme of ["light", "dark"] as const) {
      const { container, unmount } = render(
        themed(
          <main>
            <h1>Routine du matin</h1>
            <PrimaryButton>Enregistrer</PrimaryButton>
            <PrimaryButton tone="secondary">Annuler</PrimaryButton>
            <PrimaryButton tone="ghost">Plus tard</PrimaryButton>
            <PrimaryButton loading>Chargement</PrimaryButton>
            <PrimaryButton disabled>Indisponible</PrimaryButton>
            <PrimaryButton aria-label="Supprimer la routine">Supprimer</PrimaryButton>
          </main>,
          theme,
        ),
      );
      expect(await axe(container)).toHaveNoViolations();
      unmount();
    }
  });
});

describe("ENDROIT 5 : le catalogue Storybook", () => {
  const composed = composeStories(stories);

  it("meta.component est PrimaryButton, title renseigné, stories minimales présentes", () => {
    expect(stories.default.component).toBe(PrimaryButton);
    expect(typeof stories.default.title).toBe("string");
    expect(Object.keys(composed)).toEqual(expect.arrayContaining(["Primary", "Secondary", "Ghost", "Loading", "Disabled", "Dark"]));
  });

  it("chaque story est rendue DANS un provider (tokens résolus) avec un bouton nommé", () => {
    for (const [name, Story] of Object.entries(composed)) {
      const { unmount } = render(<Story />);
      const el = screen.getByRole("button");
      expect(el.textContent?.trim().length, `story ${name}`).toBeGreaterThan(0);
      expect(varName(base(el, "min-height")), `story ${name}`).toMatch(/^t-size-/);
      unmount();
    }
  });

  it("Loading est aria-busy, Disabled est désactivée, Dark rend le thème sombre", () => {
    const { unmount: u1 } = render(<composed.Loading />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    u1();
    const { unmount: u2 } = render(<composed.Disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
    u2();
    const { container } = render(<composed.Dark />);
    expect(container.innerHTML).toContain("t_dark");
  });
});
