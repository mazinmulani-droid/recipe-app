import { Slot } from "expo-router";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import SafeScreen from "@/components/SafeScreen";
import { HAS_ACCOUNTS } from "@/constants/api";

export default function RootLayout() {
  const app = (
    <SafeScreen>
      <Slot />
    </SafeScreen>
  );

  return HAS_ACCOUNTS ? <ClerkProvider tokenCache={tokenCache}>{app}</ClerkProvider> : app;
}
