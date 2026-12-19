import { searchKitchen } from "../lib/kitchen";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import ReCard from "../components/ReCard";
import { getRandomColor } from "../lib/utils";

const appId = import.meta.env.VITE_APP_ID?.trim();
const appKey = import.meta.env.VITE_APP_KEY?.trim();
const useOnline = Boolean(appId && appKey);

export default function MainPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("paneer tikka");
  const [dish, setDish] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!useOnline) {
      setRecipes(searchKitchen(query));
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    let current = true;
    const timer = setTimeout(() => controller.abort(), 15000);
    async function search() {
      setLoading(true);
      setFailed(false);
      setRecipes([]);
      try {
        const params = new URLSearchParams({
          app_id: appId,
          app_key: appKey,
          q: query, type: "public",
        });
        const result = await fetch("https://api.edamam.com/api/recipes/v2?" + params, { signal: controller.signal });
        if (!result.ok) throw new Error("Search unavailable");
        const data = await result.json();
        if (!Array.isArray(data.hits)) throw new Error("Invalid response");
        if (current) setRecipes(data.hits);
      } catch {
        if (current) {
          setRecipes(searchKitchen(query));
          setFailed(true);
        }
      } finally {
        clearTimeout(timer);
        if (current) setLoading(false);
      }
    }
    search();
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [query, attempt]);

  function submit(event) {
    event.preventDefault();
    const value = event.currentTarget.elements.dish.value.trim();
    if (!value) return;
    setQuery(value);
    retry(n => n + 1);
  }

  return <main className="bg-[#faf9fb] p-4 md:p-10 flex-1 min-w-0">
    <div className="max-w-screen-lg mx-auto">
      <form className="flex items-center gap-3 bg-white shadow-md p-2 rounded-xl" onSubmit={submit}>
        <Search size={22} className="ml-2" />
        <input type="search" required value={dish} onChange={event => setDish(event.target.value)} name="dish" aria-label="Dish name" placeholder="What do you feel like cooking?" className="flex-1 min-w-0 py-2" />
        <button type="submit" className="bg-green-800 px-4 py-2 text-white rounded-lg">Search</button>
      </form>
      <h1 className="font-bold text-3xl md:text-5xl mt-8 break-words">Recipes for {query}</h1>
      <div role="status" className="text-slate-600 mt-3 mb-6 text-sm">
        {loading ? "Looking for recipes…" : !useOnline || failed ? <>
          <p>{failed && <>Online search is unavailable. <button className="underline" onClick={() => retry(n => n + 1)}>Retry</button>{" "}</>}
            {recipes.length ? "From the local cookbook. Open a recipe for ingredients and steps." : "No local matches. Try one of these dishes."}
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {["Paneer tikka", "Pasta", "Rice", "Sandwich", "Pancakes", "Soup"].map(name =>
              <button key={name} className="bg-white border rounded-full px-3 py-1 hover:bg-green-50" onClick={() => { setDish(name); setQuery(name.toLowerCase()); }}>{name}</button>
            )}
          </div>
        </> : recipes.length ? "Select a dish for video results, or save it to Favorites." : "No matches. Try a different dish."}
      </div>
      <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map(({ recipe }) => <ReCard key={recipe.uri || recipe.label} recipe={recipe} {...getRandomColor()} />)}
      </div>
    </div>
  </main>;
}
