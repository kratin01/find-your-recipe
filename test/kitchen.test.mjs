import test from "node:test";
import assert from "node:assert/strict";
import { cookbook, searchKitchen, chooseRecipes, ingredientLines } from "../src/lib/kitchen.js";
import { recipeId, toggleFavorite } from "../src/lib/favorites.js";
import { addRecipe, toggleItem } from "../src/lib/shopping.js";

test("search combines dish, cuisine and ingredients regardless of order", () => {
  assert.equal(searchKitchen("  TIKKA paneer ").length, 2);
  assert.equal(searchKitchen("pasta").length, 2);
  assert.equal(searchKitchen("no such dish").length, 0);
  assert.equal(searchKitchen("garlic, tomato").length, 1);
  assert.equal(searchKitchen("yogurt mango")[0].recipe.label, "Mango lassi");
});

test("the cookbook has stable unique IDs and a photo and directions for each dish", () => {
  const recipes = searchKitchen("").map(({recipe}) => recipe);
  assert.equal(recipes.length, 12);
  assert.equal(new Set(recipes.map(recipeId)).size, recipes.length);
  assert.equal(new Set(recipes.map(recipe => recipe.tile)).size, recipes.length);
  assert.ok(recipes.every(r => r.steps.length && r.items.length && r.totalTime > 0));
  assert.equal(recipeId(recipes[0]), "kitchen:paneer-tikka");
});

test("filters exclude recipes with unknown times and sorting leaves the original order intact", () => {
  const quick = chooseRecipes([...cookbook, { label: "Unknown" }], "Quick", "fast");
  assert.ok(quick.every(r => r.totalTime > 0 && r.totalTime <= 20));
  assert.equal(quick[0].label, "Mango lassi");
  assert.equal(cookbook[0].label, "Paneer tikka");
  assert.equal(chooseRecipes(cookbook, "Indian").length, 6);
});

test("servings scale common fractions and leave external quantities unchanged", () => {
  assert.equal(ingredientLines(cookbook[0], 3)[0], "300 g paneer");
  assert.equal(ingredientLines(cookbook[2], 1)[3], "⅜ cup milk");
  assert.equal(ingredientLines(cookbook[2], 4)[3], "1½ cups milk");
  assert.equal(ingredientLines(cookbook[1], 1)[2], "1 garlic clove");
  assert.deepEqual(ingredientLines({ ingredients: [{ text: "2 apples" }] }), ["2 apples"]);
  assert.deepEqual(ingredientLines({ ingredientLines: ["4 pears"] }), ["4 pears"]);
});

test("favorite toggles use stable IDs even across recipe versions", () => {
  const recipe = cookbook[0];
  const saved = toggleFavorite([], recipe);
  assert.deepEqual(toggleFavorite(saved, { ...recipe, label: "New title" }), []);
});

test("shopping list updates in place and reopens changed quantities", () => {
  const recipe = cookbook[0];
  const saved = addRecipe([], recipe, 2);
  const marked = toggleItem(saved, recipeId(recipe), 0);
  assert.deepEqual(saved[0].checked, []);
  assert.deepEqual(addRecipe(marked, recipe, 2)[0].checked, [0]);
  const resized = addRecipe(marked, recipe, 4);
  assert.equal(resized.length, 1);
  assert.equal(resized[0].lines[0], "400 g paneer");
  assert.deepEqual(resized[0].checked, []);
});
