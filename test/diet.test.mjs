import test from "node:test";
import assert from "node:assert/strict";
import { recipeDiet } from "../src/lib/diet.js";
import { cookbook } from "../src/lib/kitchen.js";
import { toRecipe } from "../src/lib/meals.js";

test("the built-in cookbook and plant foods with misleading names are veg", () => {
  for (const recipe of cookbook) assert.equal(recipeDiet(recipe), "veg", recipe.label);
  for (const food of ["Eggplant", "Egg Plants", "Oyster mushrooms", "Goat cheese", "Paneer", "Vegetable Stock", "Chickpeas", "Egg-free pasta"]) {
    assert.equal(recipeDiet({ ingredients: [{ text: food }] }), "veg", food);
  }
});

test("meat, seafood, egg and animal derivatives override vegetarian category labels", () => {
  for (const food of ["Egg Yolks", "2eggs", "beef stock", "shrimp", "tuna", "prawns", "fish sauce", "Gelatine", "chicken breast", "mutton", "Chorizo", "Pork"]) {
    const dish = toRecipe({ idMeal: "21", strMeal: "Special", strCategory: "Vegetarian",
      strInstructions: "Cook.", strIngredient1: "Salt", strIngredient20: food });
    assert.equal(recipeDiet(dish), "non-veg", food);
  }
  assert.equal(recipeDiet({ category: "Seafood", ingredientLines: ["Rice"] }), "non-veg");
});

test("summaries, incomplete favorites and ambiguous ingredients stay unverified", () => {
  for (const recipe of [{ summary: true, label: "Chicken curry" }, { label: "Salad" }, { ingredientLines: [""] },
    { ingredients: "stock, potatoes" }, { ingredientLines: ["1 tbsp mayonnaise"] }]) {
    assert.equal(recipeDiet(recipe), "unknown");
  }
});
