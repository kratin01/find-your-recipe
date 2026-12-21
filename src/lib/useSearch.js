import { useEffect, useState } from "react";

const appId = import.meta.env.VITE_APP_ID?.trim();
const appKey = import.meta.env.VITE_APP_KEY?.trim();

// Only send deliberate searches to the optional online provider.
export default function useSearch(query, attempt) {
  const [result, setResult] = useState({ hits: [] });
  const enabled = Boolean(query && appId && appKey);

  useEffect(() => {
    if (!enabled) {
      setResult({ hits: [] });
      return;
    }
    let current = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    async function search() {
      setResult({ hits: [], loading: true });
      try {
        const params = new URLSearchParams({ app_id: appId, app_key: appKey, q: query, type: "public" });
        const response = await fetch("https://api.edamam.com/api/recipes/v2?" + params, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const data = await response.json();
        if (!Array.isArray(data.hits)) throw new Error("Invalid response");
        const hits = data.hits.map(hit => hit?.recipe).filter(recipe => recipe?.label);
        if (current) setResult({ hits, query });
      } catch {
        if (current) setResult({ hits: [], failed: true });
      } finally {
        clearTimeout(timeout);
      }
    }
    search();
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [enabled, query, attempt]);

  return enabled ? result : { hits: [] };
}
