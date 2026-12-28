// On a real phone, localhost is the phone itself: use your computer's address or a deployed URL
export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5001/api";

// Without a Clerk key the app still works: no login, favorites stay on the device
export const HAS_ACCOUNTS = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);
