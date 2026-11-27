# Lab 08 : Tamagui de zéro, la config TribuZen et un `PrimaryButton` cross-platform

> **Outcome :** à la fin, tu as construit seul le socle Tamagui de TribuZen : une config `createTamagui` (tokens sauge / terracotta / blanc chaud, Fraunces + Inter, espacements, rayons, thèmes clair et sombre dont les contrastes passent 4,5:1, **calculés**), et un `PrimaryButton` fait avec `styled()` : trois tons, cible d'au moins 44 px, états désactivé et chargement accessibles, style conditionnel par plateforme, story, oracle vert. Troisième passage sur les six endroits, avec cette fois une config partagée web + natif en plus du composant.
> **Vrai outil :** `@tamagui/core` 3.3.3 + React 19 + TypeScript 7 + Storybook 10 (`composeStories`) + vitest 5 / Testing Library / user-event / jest-axe. Les tests tournent sur la **cible web** (jsdom).
> **Feedback :** `npm run lab:08` depuis `21-design-system/labs` : RED tant que `src/` ne satisfait pas l'oracle. Au GREEN, le correcteur-labs tranche. `npm run solution:08` prouve l'oracle ; tu ne l'ouvres pas avant ton GREEN.

## Pourquoi un bouton plutôt que la `RoutineCard`

La `RoutineCard` a déjà été construite de zéro au lab 05 (états chargement / erreur / vide). Le `PrimaryButton` concentre ce qui est **propre à un design system cross-platform** : une cible tactile qui n'est pas la même partout (44 sur web et iOS, 48 sur Android), un survol qui n'existe pas au toucher, un focus clavier qui n'existe que sur web, trois tons qui doivent chacun passer le contraste dans deux thèmes. Une carte aurait surtout redonné du layout.

## Lire avant (une lecture bornée)

- DS, module [`09-tamagui.md`](../../modules/09-tamagui.md) §2.2 à 2.5 (config, `createTokens`, thèmes, `createFont`), §2.7 (`styled()` et variants), §2.8 (différences plateforme), §2.10 (`TamaguiProvider`).
- DS, module [`08-accessibilite.md`](../../modules/08-accessibilite.md) §2.2 (contraste des tokens), §2.3 (focus visible), §2.4 (cibles tactiles).
- DS, module [`07-storybook.md`](../../modules/07-storybook.md) §2.2 à 2.4 (CSF3, `args`, `argTypes`) et la notion de décorateur.

⛔ Pas les Worked examples avant ton GREEN (l'exemple 1 du module 09 est une config complète, et celui du module 07 un catalogue de `PrimaryButton`).

**⚠️ La syntaxe a changé.** Le module 09 est écrit pour Tamagui 1 et 2. La version installée ici est la **3.3.3** (rédaction fin novembre 2026), qui casse plusieurs choses que le module montre. Tu les découvres par les messages d'erreur, c'est voulu, mais sache que : (1) `Stack` n'existe plus dans `@tamagui/core`, la primitive est `View` ; (2) une clé `true` dans `space`, `size` ou `radius` est refusée par `createTokens` ; (3) `hoverStyle`, `pressStyle`, `focusStyle` et les clés `"$platform-web"` sont retirés : les conditions s'écrivent dans la valeur (`"primary hover:primaryHover"`, `"web:pointer"`, `"android:3"`) ; (4) les références de tokens et de thème s'écrivent sans `$` (`backgroundColor="primary"`) ; (5) l'option `name` de `styled()` est recopiée dans l'attribut HTML `name` : utilise `displayName`. Source : https://tamagui.dev/docs (section Core, `styled` et `configuration`).

## Énoncé

TribuZen partage son design entre l'app web et l'app mobile. Il manque la source unique et son premier composant. Tu construis, dans `src/`, trois fichiers :

1. `tamagui.config.ts` : tokens, polices, thèmes `light` et `dark`, `createTamagui`, déclaration de type.
2. `PrimaryButton.tsx` : le bouton, avec `styled()`.
3. `PrimaryButton.stories.tsx` : une story par état, dans un `TamaguiProvider`.

**Le piège que le lab te fait toucher.** Les couleurs de marque du module sont `sauge500 #6B7E6B` et `terracotta500 #C4785A`. Aucune des deux ne passe 4,5:1 avec du texte blanc. Le contraste n'est pas une question d'œil : tu le **calcules** (formule WCAG, luminance relative), tu constates que la marque brute échoue, et tu crées les teintes qui passent, dans les deux thèmes. L'oracle fait le même calcul et n'écoute pas tes commentaires.

## Étapes (en friction)

1. `tamagui.config.ts`, les tokens d'abord : `createTokens` avec `color` (les trois couleurs de marque **exactement** `#6B7E6B`, `#C4785A`, `#F8F5F0`, plus ce qu'il te faut), `space`, `radius`, `size` (la clé `2` vaut au moins 44, la clé `3` au moins 48), `zIndex`.
2. Deux `createFont` : `heading` (famille qui commence par `Fraunces`) et `body` (famille qui commence par `Inter`). Renseigne `size`, `lineHeight`, `weight`, `letterSpacing`.
3. Les thèmes `light` et `dark`, avec **au moins** : `background`, `color`, `colorMuted`, `primary`, `primaryHover`, `onPrimary`, `secondary`, `borderColor`, `focusRing`. Calcule les contrastes avant d'écrire les valeurs, pas après.
4. `createTamagui({ tokens, themes, fonts, settings })`, export par défaut, puis le `declare module "@tamagui/core"` qui type la config. Sans lui, `backgroundColor="primary"` n'est pas vérifié par le compilateur.
5. `PrimaryButton.tsx` : le cadre avec `styled(View, { render: "button", … })` exporté sous le nom `PrimaryButtonFrame`, un variant `tone`, un libellé en `Text`. Rien en dur : que des tokens et des clés de thème.
6. Les comportements : `disabled` réel ; `loading` désactive, annonce `aria-busy`, montre un spinner **décoratif** et garde le nom accessible ; `type="button"` par défaut ; `onPress` muet quand le bouton est inactif.
7. Le style conditionnel par plateforme : web = curseur pointeur ; Android = cible de 48 au lieu de 44, déclarée par une clause `android:`. Vérifie dans le navigateur ou dans les tests que la clause Android ne produit rien sur web et ne fuit pas dans le DOM.
8. `PrimaryButton.stories.tsx` : `Primary`, `Secondary`, `Ghost`, `Loading`, `Disabled`, `Dark`, chacune dans un `TamaguiProvider` (décorateur).
9. `npm run lab:08` : lis l'endroit qui échoue, corrige, relance.

## Vérifier

```bash
cd 21-design-system/labs
npm install
npm run lab:08
npm run check:08
```

**Contrat attendu par l'oracle**

Fichiers : `src/tamagui.config.ts` (export par défaut = résultat de `createTamagui`), `src/PrimaryButton.tsx` (exporte `PrimaryButton`, `PrimaryButtonProps`, `PrimaryButtonFrame`), `src/PrimaryButton.stories.tsx`.

- Config : tokens `color.sauge500`, `color.terracotta500`, `color.chaud100` exacts ; `size.2 >= 44`, `size.3 >= 48` ; au moins 5 entrées dans `space`, 3 dans `radius` ; aucune clé `true`. Polices `heading` (Fraunces) et `body` (Inter). Thèmes `light` et `dark` avec les neuf clés ci-dessus, **chacune en `#RRGGBB`**.
- Contrastes calculés, dans chaque thème : `color` / `background`, `colorMuted` / `background`, `onPrimary` / `primary`, `onPrimary` / `primaryHover`, `secondary` / `background` : chacun au moins 4,5:1 ; `focusRing` / `background` au moins 3:1.
- `PrimaryButtonProps` : `tone?: "primary" | "secondary" | "ghost"`, `loading?: boolean`, `disabled?: boolean`, `onPress?: () => void`, `type?: "button" | "submit" | "reset"`, `children: string`, `aria-label?: string`, `data-testid?: string`. Pas de props de style en vrac.
- Rendu (cible web) : un vrai `<button type="button">` par défaut ; `loading` donne `disabled` + `aria-busy="true"` + un élément `[data-spinner][aria-hidden="true"]` ; sans `loading`, ni `aria-busy` ni spinner.
- Stories : `meta.component === PrimaryButton`, `title` string, au minimum `Primary`, `Secondary`, `Ghost`, `Loading`, `Disabled`, `Dark` ; chaque story rend un bouton nommé dont la hauteur minimale est un token.

**Ce que l'oracle vérifie**

- **Config** : les couleurs de marque exactes, les échelles, les polices, la présence et le format des clés de thème, et les **contrastes calculés** (formule WCAG sur les hexadécimaux résolus), clair et sombre, hover compris.
- **Types** : `tone` fermé ; `loading="true"`, `tone="danger"`, `backgroundColor="red"` et l'absence de libellé refusés ; la config typée expose `light` et `dark`.
- **Mapping par les tokens** : l'oracle lit les **règles CSS réellement injectées** par Tamagui dans jsdom. Fond = variable de thème `primary`, survol = `primaryHover`, texte = `onPrimary` ; `secondary` = fond transparent + bordure `secondary` ; aucune couleur hexadécimale ni `rgb()` dans les règles du bouton ; padding, rayon, hauteur et largeur minimales, `gap` = variables de tokens.
- **Contraste de bout en bout** : la couleur de texte et le fond **résolus depuis le thème**, pour chaque ton, dans les deux thèmes, au moins 4,5:1.
- **Hygiène DOM** : ni `tone`, ni `loading`, ni `name`, ni `elevation`, ni clause `ios:` / `android:` / `web:` dans les attributs ; `data-testid` passe ; aucun `console.error` ni `console.warn` pendant le rendu de toutes les variantes, en thème sombre.
- **a11y (web)** : cible de 44 px au moins (`min-height` et `min-width` résolus depuis le token `size`) ; anneau de focus en `focusRing` sur `:focus-visible`, Tab puis Entrée et Espace déclenchent `onPress` ; `disabled` réel et inerte ; `loading` désactivé, `aria-busy`, spinner décoratif, nom accessible intact ; axe propre en clair et en sombre sur tous les états.
- **Plateforme** : `cursor: pointer` sur web ; la hauteur minimale web est le token `size.2` ; la clause `web:` du curseur et la clause `android:` de la hauteur existent dans la définition de `PrimaryButtonFrame`.
- **Storybook** : chaque story rendue via `composeStories`, **dans un provider**, avec un bouton nommé ; `Loading` est `aria-busy`, `Disabled` est désactivée, `Dark` rend le thème sombre.

**Ce que l'oracle ne voit pas**

- **Le rendu natif.** Rien ne tourne sur iOS ni sur Android : ni React Native, ni Expo, ni `StyleSheet`. Les clauses `android:` et `ios:` ne sont vérifiées que comme **texte** de la définition (et leur absence côté web). Que le bouton fasse réellement 48 dp sur un Android, que `onPress` se déclenche au toucher, que `aria-busy` devienne `accessibilityState.busy`, que la police `Fraunces-Bold` soit chargée : **non testé**.
- **Les lecteurs d'écran réels** (VoiceOver, TalkBack, NVDA). axe est statique ; il ne dit pas ce qu'on entend, ni si « chargement » est annoncé au bon moment.
- **Le rendu visuel.** jsdom n'a pas de moteur de mise en page : l'oracle lit des déclarations CSS, pas des pixels. Un bouton dont les règles sont correctes mais masqué par un autre style passerait. Aucune capture, aucun test visuel.
- **Le compilateur optimisant** de Tamagui : ici c'est le mode runtime. Le CSS atomique extrait à la compilation (plugin Next ou Vite) n'est pas exercé.
- **Les polices.** On vérifie la famille déclarée, pas que Fraunces ou Inter soient chargées ou aient l'air bien.
- **La qualité de tes choix de teintes** au-delà du seuil : 4,5:1 est un plancher, pas une garantie de lisibilité (un texte blanc cassé sur sauge à 4,6:1 passe).
- **Les animations.** Le spinner du lab est statique : l'animation demande un pilote d'animation Tamagui que le lab n'installe pas.
- **Les états `press`** (tactile, souris appuyée) : non vérifiés, seul le clic l'est.

## Variante J+30 (fading)

Refais `tamagui.config.ts` et `PrimaryButton` de mémoire en 45 min, avec en plus un ton `danger` : terracotta (jamais rouge, choix TribuZen) qui passe 4,5:1 avec du blanc dans les deux thèmes. L'oracle du lab doit rester vert, et la story `Danger` doit exister.

## Application TribuZen

`packages/ui/src/tamagui.config.ts` et `packages/ui/src/PrimaryButton.tsx`, consommés à l'identique par l'app web (Next.js, `TamaguiProvider` dans `app/providers.tsx`) et l'app mobile (Expo, `_layout.tsx`). Commit : `feat(ui): config Tamagui + PrimaryButton, tokens contrastés, stories, tests`.
