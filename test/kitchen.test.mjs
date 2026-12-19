import test from "node:test";
import assert from "node:assert/strict";
import { searchKitchen } from "../src/lib/kitchen.js";
import { recipeId } from "../src/lib/favorites.js";

test("local cookbook supports multiword searches and unique saved cards", () => {
  assert.equal(searchKitchen("  TIKKA paneer ").length, 2);
  assert.equal(searchKitchen("pasta").length, 2);
  assert.equal(searchKitchen("no such dish").length, 0);
  const ids = searchKitchen("").map(({recipe}) => {
    assert(recipe.ingredients && recipe.method);
    return recipeId(recipe);
  });
  assert.equal(new Set(ids).size, 10);
});
