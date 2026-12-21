import { useEffect, useRef, useState } from "react";
import { fetchRecipe } from "./meals";

// Filter endpoints only send summaries. Check one page at a time with bounded
// concurrency, reusing details across diet changes and discarding stale requests.
export default function useRecipeDetails(recipes, limit) {
  const loaded = useRef(new Set());
  const [details, setDetails] = useState({});
  const ids = recipes.slice(0, limit).filter(item => item.summary && item.mealId)
    .map(item => item.mealId).join(",");

  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    const queue = ids.split(",").filter(id => !loaded.current.has(id));
    async function worker() {
      while (!controller.signal.aborted && queue.length) {
        const id = queue.shift();
        let result = null;
        try {
          const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]);
          result = await fetchRecipe(id, signal);
        } catch {
          // A failed lookup stays unverified. Opening the card retries it.
        }
        if (!controller.signal.aborted) {
          if (result) loaded.current.add(id);
          setDetails(prev => ({ ...prev, [id]: result }));
        }
      }
    }
    const count = Math.min(3, queue.length);
    for (let i = 0; i < count; i++) worker();
    return () => controller.abort();
  }, [ids]);

  return recipes.map(recipe => {
    if (!recipe.summary || !recipe.mealId) return recipe;
    return details[recipe.mealId] || { ...recipe, checking: !(recipe.mealId in details) };
  });
}
