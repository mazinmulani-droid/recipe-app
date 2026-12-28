import { View, Text, Alert, Linking, ScrollView, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useAccount } from "../../hooks/useAccount";
import { addFavorite, listFavorites, removeFavorite } from "../../services/favorites";
import { MealAPI } from "../../services/mealAPI";
import LoadingSpinner from "../../components/LoadingSpinner";
import { Image } from "expo-image";

import { recipeDetailStyles } from "../../assets/styles/recipe-detail.styles";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../../constants/colors";

import { Ionicons } from "@expo/vector-icons";

const RecipeDetailScreen = () => {
  const { id: recipeId } = useLocalSearchParams();
  const router = useRouter();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [ticked, setTicked] = useState({}); // e.g. { "ingredient-0": true, "step-2": true }
  const account = useAccount();

  useEffect(() => {
    MealAPI.getMealById(recipeId).then((meal) => {
      setRecipe(MealAPI.transformMealData(meal));
      setLoading(false);
    });
    listFavorites(account)
      .then((favorites) => setIsSaved(favorites.some((item) => item.recipeId === Number(recipeId))))
      .catch((error) => console.error("Error checking favorites:", error));
  }, [recipeId, account.isSignedIn]);

  const toggleTick = (key) => setTicked((current) => ({ ...current, [key]: !current[key] }));

  const handleToggleSave = async () => {
    setIsSaving(true);
    try {
      if (isSaved) await removeFavorite(account, recipeId);
      else await addFavorite(account, recipe);
      setIsSaved(!isSaved);
    } catch (error) {
      console.error("Error toggling recipe save:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading recipe details..." />;

  if (!recipe) {
    return (
      <View style={recipeDetailStyles.notFound}>
        <Text style={recipeDetailStyles.sectionTitle}>Recipe not found</Text>
        <TouchableOpacity onPress={() => router.replace("/")}>
          <Text style={recipeDetailStyles.link}>Back to recipes</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={recipeDetailStyles.container}>
      <ScrollView>
        {/* HEADER */}
        <View style={recipeDetailStyles.headerContainer}>
          <View style={recipeDetailStyles.imageContainer}>
            <Image
              source={{ uri: recipe.image }}
              style={recipeDetailStyles.headerImage}
              contentFit="cover"
            />
          </View>

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.9)"]}
            style={recipeDetailStyles.gradientOverlay}
          />

          <View style={recipeDetailStyles.floatingButtons}>
            <TouchableOpacity
              style={recipeDetailStyles.floatingButton}
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              accessibilityLabel="Back"
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                recipeDetailStyles.floatingButton,
                { backgroundColor: isSaving ? COLORS.gray : COLORS.primary },
              ]}
              onPress={handleToggleSave}
              disabled={isSaving}
              accessibilityLabel={isSaved ? "Remove from favorites" : "Add to favorites"}
            >
              <Ionicons
                name={isSaving ? "hourglass" : isSaved ? "bookmark" : "bookmark-outline"}
                size={24}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>

          {/* Title Section */}
          <View style={recipeDetailStyles.titleSection}>
            {recipe.category && (
              <View style={recipeDetailStyles.categoryBadge}>
                <Text style={recipeDetailStyles.categoryText}>{recipe.category}</Text>
              </View>
            )}
            <Text style={recipeDetailStyles.recipeTitle}>{recipe.title}</Text>
            {recipe.area && (
              <View style={recipeDetailStyles.locationRow}>
                <Ionicons name="location" size={16} color={COLORS.white} />
                <Text style={recipeDetailStyles.locationText}>{recipe.area} Cuisine</Text>
              </View>
            )}
          </View>
        </View>

        <View style={recipeDetailStyles.contentSection}>
          {/* QUICK STATS */}
          <View style={recipeDetailStyles.statsContainer}>
            <View style={recipeDetailStyles.statCard}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primary]}
                style={recipeDetailStyles.statIconContainer}
              >
                <Ionicons name="list" size={20} color={COLORS.white} />
              </LinearGradient>
              <Text style={recipeDetailStyles.statValue}>{recipe.ingredients.length}</Text>
              <Text style={recipeDetailStyles.statLabel}>Ingredients</Text>
            </View>

            <View style={recipeDetailStyles.statCard}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primary]}
                style={recipeDetailStyles.statIconContainer}
              >
                <Ionicons name="footsteps" size={20} color={COLORS.white} />
              </LinearGradient>
              <Text style={recipeDetailStyles.statValue}>{recipe.instructions.length}</Text>
              <Text style={recipeDetailStyles.statLabel}>Steps</Text>
            </View>
          </View>

          {recipe.youtubeUrl && (
            <TouchableOpacity
              style={recipeDetailStyles.videoButton}
              onPress={() => Linking.openURL(recipe.youtubeUrl)}
              accessibilityRole="link"
            >
              <Ionicons name="logo-youtube" size={22} color="#CC0000" />
              <Text style={recipeDetailStyles.videoButtonText}>Watch on YouTube</Text>
            </TouchableOpacity>
          )}

          {/* INGREDIENTS SECTION */}
          <View style={recipeDetailStyles.sectionContainer}>
            <View style={recipeDetailStyles.sectionTitleRow}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primary + "80"]}
                style={recipeDetailStyles.sectionIcon}
              >
                <Ionicons name="list" size={16} color={COLORS.white} />
              </LinearGradient>
              <Text style={recipeDetailStyles.sectionTitle}>Ingredients</Text>
              <View style={recipeDetailStyles.countBadge}>
                <Text style={recipeDetailStyles.countText}>{recipe.ingredients.length}</Text>
              </View>
            </View>

            <View style={recipeDetailStyles.ingredientsGrid}>
              {recipe.ingredients.map((ingredient, index) => (
                <TouchableOpacity
                  key={index}
                  style={[recipeDetailStyles.ingredientCard, ticked[`ingredient-${index}`] && recipeDetailStyles.ticked]}
                  onPress={() => toggleTick(`ingredient-${index}`)}
                  accessibilityRole="checkbox"
                  aria-checked={Boolean(ticked[`ingredient-${index}`])}
                >
                  <View style={recipeDetailStyles.ingredientNumber}>
                    <Text style={recipeDetailStyles.ingredientNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={recipeDetailStyles.ingredientText}>{ingredient}</Text>
                  <Ionicons
                    name={ticked[`ingredient-${index}`] ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* INSTRUCTIONS SECTION */}
          <View style={recipeDetailStyles.sectionContainer}>
            <View style={recipeDetailStyles.sectionTitleRow}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primary]}
                style={recipeDetailStyles.sectionIcon}
              >
                <Ionicons name="book" size={16} color={COLORS.white} />
              </LinearGradient>
              <Text style={recipeDetailStyles.sectionTitle}>Instructions</Text>
              <View style={recipeDetailStyles.countBadge}>
                <Text style={recipeDetailStyles.countText}>{recipe.instructions.length}</Text>
              </View>
            </View>

            <View style={recipeDetailStyles.instructionsContainer}>
              {recipe.instructions.map((instruction, index) => (
                <TouchableOpacity
                  key={index}
                  style={[recipeDetailStyles.instructionCard, ticked[`step-${index}`] && recipeDetailStyles.ticked]}
                  onPress={() => toggleTick(`step-${index}`)}
                  accessibilityRole="checkbox"
                  aria-checked={Boolean(ticked[`step-${index}`])}
                >
                  <LinearGradient
                    colors={[COLORS.primary, COLORS.primary + "CC"]}
                    style={recipeDetailStyles.stepIndicator}
                  >
                    <Text style={recipeDetailStyles.stepNumber}>{index + 1}</Text>
                  </LinearGradient>
                  <View style={recipeDetailStyles.instructionContent}>
                    <Text style={recipeDetailStyles.instructionText}>{instruction}</Text>
                    <View style={recipeDetailStyles.instructionFooter}>
                      <Text style={recipeDetailStyles.stepLabel}>Step {index + 1}</Text>
                      <Ionicons
                        name={ticked[`step-${index}`] ? "checkmark-circle" : "ellipse-outline"}
                        size={22}
                        color={COLORS.primary}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={recipeDetailStyles.primaryButton}
            onPress={handleToggleSave}
            disabled={isSaving}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primary + "CC"]}
              style={recipeDetailStyles.buttonGradient}
            >
              <Ionicons name="heart" size={20} color={COLORS.white} />
              <Text style={recipeDetailStyles.buttonText}>
                {isSaved ? "Remove from Favorites" : "Add to Favorites"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default RecipeDetailScreen;
