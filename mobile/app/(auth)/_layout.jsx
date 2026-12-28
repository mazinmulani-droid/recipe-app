import { Redirect, Stack } from "expo-router";
import { HAS_ACCOUNTS } from "../../constants/api";
import { useAccount } from "../../hooks/useAccount";

export default function AuthRoutesLayout() {
  const { isSignedIn } = useAccount();

  if (isSignedIn || !HAS_ACCOUNTS) return <Redirect href={"/"} />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
