import { useAuth } from "@clerk/clerk-expo";
import { HAS_ACCOUNTS } from "../constants/api";

const GUEST = { isLoaded: true, isSignedIn: false };

// HAS_ACCOUNTS never changes while the app runs, so React always sees the same hook
export const useAccount = HAS_ACCOUNTS ? useAuth : () => GUEST;
