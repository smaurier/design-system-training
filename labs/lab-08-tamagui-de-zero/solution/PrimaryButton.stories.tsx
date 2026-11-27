// PrimaryButton.stories.tsx : SOLUTION DE REFERENCE. ENDROIT 5 : un état, une story, dans le bon thème.
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TamaguiProvider } from "@tamagui/core";
import config from "./tamagui.config";
import { PrimaryButton } from "./PrimaryButton";

// Le décorateur branche la config : une story sans provider ne résout aucun token.
// La story Dark ré-enveloppe dans un provider sombre : le provider le plus proche gagne.
const meta = {
  title: "TribuZen/PrimaryButton",
  component: PrimaryButton,
  args: { children: "Enregistrer la routine" },
  argTypes: {
    tone: { control: "select", options: ["primary", "secondary", "ghost"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <TamaguiProvider config={config} defaultTheme="light">
        <Story />
      </TamaguiProvider>
    ),
  ],
} satisfies Meta<typeof PrimaryButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { tone: "secondary" } };
export const Ghost: Story = { args: { tone: "ghost" } };
export const Loading: Story = { args: { loading: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Dark: Story = {
  decorators: [
    (Story) => (
      <TamaguiProvider config={config} defaultTheme="dark">
        <Story />
      </TamaguiProvider>
    ),
  ],
};
