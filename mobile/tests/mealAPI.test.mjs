import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The app's files are not marked as ES modules, so load this one from its text
const source = readFileSync(new URL("../services/mealAPI.js", import.meta.url), "utf8");
const { MealAPI } = await import(`data:text/javascript,${encodeURIComponent(source)}`);

test("a meal becomes a recipe with clean ingredients and steps", () => {
  const recipe = MealAPI.transformMealData({
    idMeal: "1",
    strMeal: "Soup",
    strInstructions: "STEP 1\r\nBoil water.\r\n\r\n2.\r\nAdd 2 carrots.",
    strIngredient1: "Carrot",
    strMeasure1: "2",
    strIngredient2: "Salt",
    strMeasure2: " ",
    strIngredient3: "",
  });
  assert.deepEqual(recipe.instructions, ["Boil water.", "Add 2 carrots."]);
  assert.deepEqual(recipe.ingredients, ["2 Carrot", "Salt"]);
  assert.equal("cookTime" in recipe, false); // the source has no times, so we show none
});

test("a missing meal stays missing", () => assert.equal(MealAPI.transformMealData(null), null));
