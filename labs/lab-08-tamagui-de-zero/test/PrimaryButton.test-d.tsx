// Oracle de TYPES du lab 08 DS : ENDROIT 1 (contrat typé de PrimaryButton) et typage de la config.
import { expectTypeOf, test } from "vitest";
import { PrimaryButton, type PrimaryButtonProps } from "@lab/PrimaryButton";
import type config from "@lab/tamagui.config";

test("ton fermé, booléens, enfant texte", () => {
  expectTypeOf<NonNullable<PrimaryButtonProps["tone"]>>().toEqualTypeOf<"primary" | "secondary" | "ghost">();
  expectTypeOf<PrimaryButtonProps["loading"]>().toEqualTypeOf<boolean | undefined>();
  expectTypeOf<PrimaryButtonProps["disabled"]>().toEqualTypeOf<boolean | undefined>();
  expectTypeOf<PrimaryButtonProps["children"]>().toEqualTypeOf<string>();
  expectTypeOf<NonNullable<PrimaryButtonProps["type"]>>().toEqualTypeOf<"button" | "submit" | "reset">();
  expectTypeOf<PrimaryButtonProps["onPress"]>().toEqualTypeOf<(() => void) | undefined>();
});

test("le compilateur refuse ce qui n'est pas dans le contrat", () => {
  // @ts-expect-error "danger" n'est pas un ton
  <PrimaryButton tone="danger">x</PrimaryButton>;
  // @ts-expect-error loading est un booléen
  <PrimaryButton loading="true">x</PrimaryButton>;
  // @ts-expect-error pas de style en vrac : tout passe par les tokens du composant
  <PrimaryButton backgroundColor="red">x</PrimaryButton>;
  // @ts-expect-error le libellé est obligatoire
  <PrimaryButton />;
  <PrimaryButton tone="ghost" loading disabled aria-label="ok" data-testid="b" onPress={() => {}}>x</PrimaryButton>;
});

test("la config est typée : les thèmes light et dark existent", () => {
  type Themes = (typeof config)["themes"];
  expectTypeOf<keyof Themes>().toEqualTypeOf<"light" | "dark">();
});
