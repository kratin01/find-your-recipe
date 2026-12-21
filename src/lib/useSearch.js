import { useEffect, useState } from "react";
import { findMeals } from "./meals";

export default function useSearch({ enabled, query, topic, attempt, immediate }) {
  const [result, setResult] = useState(null);
  const key = JSON.stringify([query, topic, attempt]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let current = true;
    let timeout;
    const delay = setTimeout(async () => {
      timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const data = await findMeals(query, topic, controller.signal);
        if (current) setResult({ key, ...data });
      } catch {
        if (current) setResult({ key, hits: [], failed: true });
      } finally {
        clearTimeout(timeout);
      }
    }, immediate || !query ? 0 : 450);
    return () => {
      current = false;
      clearTimeout(delay);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [enabled, key, query, topic, immediate]);

  if (!enabled) return { hits: [] };
  return result?.key === key ? result : { loading: true, hits: [] };
}
