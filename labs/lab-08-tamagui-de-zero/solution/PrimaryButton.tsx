// PrimaryButton.tsx : SOLUTION DE REFERENCE (commentee). Ne l'ouvre pas avant ton GREEN.
import { styled, Text, View } from "@tamagui/core";
import "./tamagui.config";

// ENDROIT 2 : le mapping prop vers style, par les tokens et le thème. Aucune valeur en dur.
// Syntaxe Tamagui 3 : une valeur de style porte ses conditions ("primary hover:primaryHover").
// Conditionnel par plateforme : `web:`, `ios:`, `android:` dans la valeur.
export const PrimaryButtonFrame = styled(View, {
  displayName: "PrimaryButton", // `name` serait recopié dans l'attribut HTML name (Tamagui 3)
  render: "button", // un vrai <button> sur web : clavier, focus et rôle gratuits (ENDROIT 4)
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "row",
  gap: "2",
  paddingHorizontal: "5",
  paddingVertical: "3",
  borderRadius: "3",
  borderWidth: 1,
  borderColor: "transparent",
  // Cible tactile : 44 partout (token size 2), 48 sur Android (token size 3, Material).
  minHeight: "2 android:3",
  minWidth: "2 android:3",
  cursor: "web:pointer",
  opacity: "1 disabled:0.5",
  outlineStyle: "solid",
  outlineWidth: "focus-visible:2px",
  outlineColor: "focus-visible:focusRing",
  outlineOffset: "focus-visible:2px",
  variants: {
    tone: {
      primary: { backgroundColor: "primary hover:primaryHover" },
      secondary: { backgroundColor: "transparent", borderColor: "secondary" },
      ghost: { backgroundColor: "transparent" },
    },
  } as const,
});

const Label = styled(Text, {
  fontFamily: "body",
  fontSize: "4",
  fontWeight: "600",
  variants: {
    tone: {
      primary: { color: "onPrimary" },
      secondary: { color: "secondary" },
      ghost: { color: "secondary" },
    },
  } as const,
});

// Spinner statique et décoratif : un anneau dont un côté est transparent.
const Spinner = styled(View, {
  width: 16,
  height: 16,
  borderRadius: "round",
  borderWidth: 2,
  borderColor: "onPrimary",
  borderTopColor: "transparent",
});

export type PrimaryButtonTone = "primary" | "secondary" | "ghost";

// ENDROIT 1 : le contrat. Explicite, sans props de style en vrac ; `tone` est une union fermée.
export type PrimaryButtonProps = {
  tone?: PrimaryButtonTone;
  /** Désactive, annonce aria-busy, affiche un spinner décoratif ; le nom accessible reste le texte. */
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  type?: "button" | "submit" | "reset";
  children: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

export function PrimaryButton({
  tone = "primary",
  loading = false,
  disabled = false,
  onPress,
  type = "button", // un <button> sans type soumet le <form> qui le contient
  children,
  ...rest
}: PrimaryButtonProps) {
  // ENDROIT 3 : tone et loading sont consommés ici, ils n'arrivent jamais au DOM.
  const inactive = disabled || loading;
  return (
    <PrimaryButtonFrame
      tone={tone}
      // `type` n'est pas dans les props typées de View (Tamagui 3) mais passe au <button> sur web :
      // on le transmet par un spread, que le compilateur ne contrôle pas.
      {...{ type }}
      disabled={inactive}
      aria-busy={loading || undefined}
      onPress={inactive ? undefined : onPress}
      {...rest}
    >
      {loading && <Spinner aria-hidden={true} data-spinner="" />}
      <Label tone={tone}>{children}</Label>
    </PrimaryButtonFrame>
  );
}
