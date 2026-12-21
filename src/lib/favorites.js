import { cookbook } from "./kitchen.js";

export const recipeId = recipe => recipe.uri || recipe.label;

export function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function getFavorites() {
  const saved = readList("favorites").filter(recipe => typeof recipe?.label === "string");
  // Previously saved cards only had a method paragraph. Refresh those by stable ID.
  return saved.map(recipe => cookbook.find(item => item.uri === recipe.uri) || recipe);
}

export function toggleFavorite(saved, recipe) {
  const different = saved.filter(item => recipeId(item) !== recipeId(recipe));
  return different.length < saved.length ? different : [recipe, ...saved];
}
