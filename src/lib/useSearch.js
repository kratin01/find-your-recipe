import { useEffect, useState } from "react";
import { extendMeals, findMeals, initials } from "./meals";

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
        if (current) setResult({ key, ...data, index: 0 });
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

  const active = enabled && result?.key === key ? result : null;
  const canExtend = !query && topic === "All recipes" && active?.index < initials.length;

  useEffect(() => {
    if (!active?.fetching) return;
    const controller = new AbortController();
    let current = true;
    const timeout = setTimeout(() => controller.abort(), 12000);
    extendMeals(active.hits, active.index, controller.signal)
      .then(hits => {
        if (current) setResult({ key, hits, index: active.index + 1 });
      })
      .catch(() => {
        if (current) setResult({ ...active, fetching: false, moreFailed: true });
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [active, key]);

  function fetchMore() {
    if (canExtend && !active.fetching) setResult({ ...active, fetching: true, moreFailed: false });
  }

  if (!enabled) return { hits: [] };
  return active ? { ...active, canExtend, fetchMore } : { loading: true, hits: [] };
}
