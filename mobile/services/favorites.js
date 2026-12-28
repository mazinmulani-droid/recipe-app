import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../constants/api";

const KEY = "favorites";
const readDevice = async () => JSON.parse((await AsyncStorage.getItem(KEY)) || "[]");
const writeDevice = (favorites) => AsyncStorage.setItem(KEY, JSON.stringify(favorites));

const callServer = async (account, path = "", options = {}) => {
  const response = await fetch(`${API_URL}/favorites${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await account.getToken()}`,
    },
  });
  if (!response.ok) throw new Error(`Favorites request failed: ${response.status}`);
  return response.json();
};

// Signed in: favorites live on the server. Guest: on this device.
export const listFavorites = (account) => (account.isSignedIn ? callServer(account) : readDevice());

export const addFavorite = async (account, { id, title, image }) => {
  const favorite = { recipeId: Number(id), title, image };
  if (account.isSignedIn) {
    return callServer(account, "", { method: "POST", body: JSON.stringify(favorite) });
  }
  const others = (await readDevice()).filter((item) => item.recipeId !== favorite.recipeId);
  return writeDevice([favorite, ...others]);
};

export const removeFavorite = async (account, id) => {
  if (account.isSignedIn) return callServer(account, `/${id}`, { method: "DELETE" });
  return writeDevice((await readDevice()).filter((item) => item.recipeId !== Number(id)));
};
