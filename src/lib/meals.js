// TheMealDB publishes the shared v1 key for educational projects.
const endpoint = "https://www.themealdb.com/api/json/v1/1/";
export const topics = {
  Indian: "filter.php?a=India",
  Vegetarian: "filter.php?c=Vegetarian",
  Breakfast: "filter.php?c=Breakfast",
  Pasta: "filter.php?c=Pasta",
  Desserts: "filter.php?c=Dessert",
};

export function youtubeSearch(name) {
  return "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " recipe");
}

// Keep only an actual video ID, including links returned as YouTube Shorts.
export function youtubeLink(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^(www|m)\./, "");
    if (host !== "youtube.com" && host !== "youtu.be") return "";
    const id = host === "youtu.be" ? url.pathname.slice(1) :
      url.pathname === "/watch" ? url.searchParams.get("v") :
      url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
    return /^[\w-]{11}$/.test(id || "") ? "https://www.youtube.com/watch?v=" + id : "";
  } catch {
    return "";
  }
}

export function directions(text) {
  const clean = text?.trim().replace(/\r/g, "");
  if (!clean) return [];
  const lines = clean.split(/\n+/).map(line => line.trim())
    .filter(line => line && !/^(?:step\s*)?\d+[.:)]?$/i.test(line));
  if (lines.length !== 1) return lines;
  return lines[0].split(/(?<=[.!?])\s+(?=[A-Z])/);
}

export function toRecipe(meal) {
  const id = String(meal.idMeal);
  const ingredientLines = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal["strIngredient" + i]?.trim();
    const amount = meal["strMeasure" + i]?.trim();
    if (name) ingredientLines.push([amount, name].filter(Boolean).join(" "));
  }
  return {
    uri: "mealdb:" + id,
    mealId: id,
    label: meal.strMeal.trim(),
    image: meal.strMealThumb,
    category: meal.strCategory,
    cuisineType: [meal.strArea || meal.strCountry].filter(Boolean),
    ingredientLines,
    steps: directions(meal.strInstructions),
    video: youtubeLink(meal.strYoutube),
    source: "TheMealDB",
    url: "https://www.themealdb.com/meal/" + id,
    // Category and ingredient endpoints return summaries. Fetch only opened dishes.
    summary: !meal.strInstructions?.trim(),
  };
}

async function request(path, signal) {
  const response = await fetch(endpoint + path, { signal });
  if (!response.ok) throw new Error("Recipe service unavailable");
  const data = await response.json();
  if (data?.meals === null) return [];
  if (!Array.isArray(data?.meals)) throw new Error("Invalid recipe response");
  return data.meals.filter(meal => /^\d+$/.test(meal?.idMeal) && meal.strMeal?.trim()).map(toRecipe);
}

export async function fetchRecipe(mealId, signal) {
  const path = mealId ? "lookup.php?i=" + encodeURIComponent(mealId) : "random.php";
  const [recipe] = await request(path, signal);
  if (!recipe || recipe.summary) throw new Error("Recipe details unavailable");
  return recipe;
}

function byName(name, signal) {
  return request("search.php?s=" + encodeURIComponent(name), signal);
}

// The homepage response has no page cursor. The first-letter endpoint returns
// additional full recipes, including the ingredients needed for diet filters.
export const initials = "abcdefghijklmnopqrstuvwxyz";

export async function extendMeals(hits, index, signal) {
  const letter = initials[index];
  if (!letter) return hits;
  const batch = await request("search.php?f=" + letter, signal);
  const unique = new Map(hits.map(recipe => [recipe.uri, recipe]));
  for (const recipe of batch) {
    if (!unique.has(recipe.uri)) unique.set(recipe.uri, recipe);
  }
  return [...unique.values()];
}

export async function findMeals(query, topic, signal) {
  if (topics[topic]) return { hits: await request(topics[topic], signal) };
  const term = query.toLowerCase().trim().replace(/\s+/g, " ");
  if (!term) return { hits: await byName("", signal) };

  const category = Object.keys(topics).find(key => key.toLowerCase() === term);
  if (category || term === "dessert") return { hits: await request(topics[category || "Desserts"], signal) };

  // Full name results already include instructions and any video. Avoid another round trip.
  const named = await byName(term, signal);
  if (named.length) return { hits: named };

  const ingredient = term === "potato" ? "potatoes" : term;
  const hits = await request("filter.php?i=" + encodeURIComponent(ingredient.replaceAll(" ", "_")), signal);
  if (!hits.length && term.includes(" ")) {
    const words = term.split(" ");
    const related = words.find(word => /^(chicken|paneer|rice|pizza|pasta|cake|potato|fish|bread)$/.test(word)) || words[0];
    const suggestions = await byName(related, signal);
    if (suggestions.length) return { hits: suggestions, related };
  }
  return { hits };
}
