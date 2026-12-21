import { readList, recipeId } from "./favorites.js";
import { ingredientLines } from "./kitchen.js";

export const shoppingKey = "recipe-shopping-v1";

export function getShopping() {
  return readList(shoppingKey).filter(group =>
    typeof group?.id === "string" && typeof group.label === "string" &&
    Array.isArray(group.lines) && group.lines.every(line => typeof line === "string") &&
    Array.isArray(group.checked)
  );
}

export function addRecipe(groups, recipe, servings) {
  const id = recipeId(recipe);
  const lines = ingredientLines(recipe, servings);
  const previous = groups.find(group => group.id === id);
  const checked = previous?.checked.filter(i => lines[i] === previous.lines[i]) || [];
  return [{ id, label: recipe.label, servings, lines, checked }, ...groups.filter(group => group.id !== id)];
}

export function toggleItem(groups, id, index) {
  return groups.map(group => {
    if (group.id !== id) return group;
    const checked = group.checked.includes(index)
      ? group.checked.filter(i => i !== index)
      : [...group.checked, index];
    return { ...group, checked };
  });
}
