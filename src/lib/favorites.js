export const recipeId = recipe => recipe.uri || recipe.label;

export function getFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem("favorites") || "[]");
    return Array.isArray(saved) ? saved.filter(r => r && typeof r.label === "string") : [];
  } catch { return []; }
}
