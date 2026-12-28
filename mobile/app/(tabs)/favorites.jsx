import { View, Text, Alert, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAccount } from "../../hooks/useAccount";
import { listFavorites } from "../../services/favorites";
import { favoritesStyles } from "../../assets/styles/favorites.styles";
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import RecipeCard from "../../components/RecipeCard";
import NoFavoritesFound from "../../components/NoFavoritesFound";
import LoadingSpinner from "../../components/LoadingSpinner";

const FavoritesScreen = () => {
  const account = useAccount();
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Runs each time the tab opens, so a recipe saved a moment ago is there
  useFocusEffect(
    useCallback(() => {
      listFavorites(account)
        .then((favorites) => setFavoriteRecipes(favorites.map((item) => ({ ...item, id: item.recipeId }))))
        .catch((error) => {
          console.log("Error loading favorites", error);
          Alert.alert("Error", "Failed to load favorites");
        })
        .finally(() => setLoading(false));
    }, [account.isSignedIn])
  );

  const handleSignOut = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => account.signOut() },
    ]);
  };

  if (loading) return <LoadingSpinner message="Loading your favorites..." />;

  return (
    <View style={favoritesStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={favoritesStyles.header}>
          <Text style={favoritesStyles.title}>Favorites</Text>
          {account.isSignedIn && (
            <TouchableOpacity
              style={favoritesStyles.logoutButton}
              onPress={handleSignOut}
              accessibilityLabel="Log out"
            >
              <Ionicons name="log-out-outline" size={22} color={COLORS.text} />
            </TouchableOpacity>
          )}
        </View>

        <View style={favoritesStyles.recipesSection}>
          <FlatList
            data={favoriteRecipes}
            renderItem={({ item }) => <RecipeCard recipe={item} />}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={favoritesStyles.row}
            contentContainerStyle={favoritesStyles.recipesGrid}
            scrollEnabled={false}
            ListEmptyComponent={<NoFavoritesFound />}
          />
        </View>
      </ScrollView>
    </View>
  );
};
export default FavoritesScreen;
