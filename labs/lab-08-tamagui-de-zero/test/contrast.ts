// Aides de l'oracle (pas un test) : contraste WCAG 2.x calculé, et lecture des règles CSS réellement injectées.
// Le contraste est CALCULÉ ici : l'oracle ne fait confiance à aucune valeur annoncée par la solution.

export function hexToRgb(hex: string): [number, number, number] {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`couleur attendue au format #RRGGBB, reçu "${hex}"`);
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export type Declaration = { selector: string; property: string; value: string };

function flatten(rules: CSSRuleList, out: CSSStyleRule[] = []): CSSStyleRule[] {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) out.push(rule);
    else if ("cssRules" in rule) flatten((rule as CSSGroupingRule).cssRules, out);
  }
  return out;
}

/** Toutes les déclarations des règles dont le sélecteur cible une des classes de l'élément. */
export function declarationsFor(el: Element): Declaration[] {
  const classes = Array.from(el.classList);
  const found: Declaration[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of flatten(sheet.cssRules)) {
      const hit = classes.some((c) => new RegExp(`\\.${c}(?![\\w-])`).test(rule.selectorText));
      if (!hit || /\.is_(View|Text|DOM)/.test(rule.selectorText)) continue; // règles de base du moteur, pas les tiennes
      for (const property of Array.from(rule.style)) {
        found.push({ selector: rule.selectorText, property, value: rule.style.getPropertyValue(property) });
      }
    }
  }
  return found;
}

/** `var(--primary)` donne `primary`. */
export function varName(value: string | undefined): string | undefined {
  return value?.match(/^var\(--([\w-]+)\)$/)?.[1];
}
