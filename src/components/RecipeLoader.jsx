import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { fetchRecipe, youtubeSearch } from "../lib/meals";

// A random pick and a filter result both need a full recipe before cooking.
export default function RecipeLoader({ selection, onClose, children }) {
  const [recipe, setRecipe] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const dialog = useRef(null);

  useEffect(() => {
    if (!selection.summary) return;
    const node = dialog.current;
    node.showModal();
    const controller = new AbortController();
    let current = true;
    const timeout = setTimeout(() => controller.abort(), 12000);
    fetchRecipe(selection.mealId, controller.signal)
      .then(data => { if (current) setRecipe(data); })
      .catch(() => { if (current) setFailed(true); })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
      node.close();
    };
  }, [selection, attempt]);

  if (!selection.summary) return children(selection);
  if (recipe) return children(recipe);
  return (
    <dialog className="loading-recipe" ref={dialog} onCancel={onClose} aria-label="Recipe details">
      <div className="row">
        <h2>{selection.label || "Surprise me"}</h2>
        <button className="circle" onClick={onClose} aria-label="Close recipe"><X /></button>
      </div>
      {failed ? <>
        <p role="alert">Couldn’t load the recipe. Please try again.</p>
        <div className="buttons">
          <button className="primary" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Retry</button>
          {selection.label && <a className="light" href={youtubeSearch(selection.label)} target="_blank" rel="noopener noreferrer">Search YouTube</a>}
        </div>
      </> : <p role="status">Loading recipe…</p>}
    </dialog>
  );
}

RecipeLoader.propTypes = {
  selection: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};
