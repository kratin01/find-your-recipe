import DietBadge from "./DietBadge";
import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, ExternalLink, Minus, Plus, ShoppingBasket, X, Youtube } from "lucide-react";
import { Link } from "react-router-dom";
import { youtubeSearch } from "../lib/meals";
import { ingredientLines } from "../lib/kitchen";
import { SaveButton } from "./ReCard";
import RecipeImage from "./RecipeImage";

export default function Details({ recipe, saved, onSave, onClose, onAdd, group, children }) {
  const dialog = useRef(null);
  const [servings, setServings] = useState(group?.servings || recipe.yield);
  const [step, setStep] = useState(null);
  const [checked, setChecked] = useState([]);
  const lines = ingredientLines(recipe, servings);
  const steps = recipe.steps || (recipe.method ? [recipe.method] : []);
  const added = group && group.servings === servings;
  const video = recipe.video || youtubeSearch(recipe.label);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  function changeStep(value) {
    setStep(value);
    dialog.current.scrollTop = 0;
  }
  function resize(amount) {
    setServings(amount);
    setChecked([]);
  }

  return (
    <dialog ref={dialog} aria-labelledby="dish-heading" onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div className="inside">
        <div className="tools">
          <SaveButton recipe={recipe} saved={saved} onSave={onSave} />
          <button className="circle" aria-label="Close recipe" onClick={onClose}><X /></button>
        </div>
        {children}
        <div className="detail-head">
          <span className="frame"><RecipeImage recipe={recipe} /></span>
          <div>
            <h2 id="dish-heading">{recipe.label}</h2>
            <div className="meta">
              <DietBadge recipe={recipe} />
              {recipe.totalTime > 0 && <span><Clock3 /> {recipe.totalTime} min</span>}
              {recipe.cuisineType?.[0] && <span className="tag">{recipe.cuisineType[0]}</span>}
              {recipe.category && recipe.category !== "Vegetarian" && <span>{recipe.category}</span>}
            </div>
            <a className="video-action" target="_blank" rel="noopener noreferrer" href={video}>
              <Youtube /> {recipe.video ? "Watch on YouTube" : "Search YouTube"}
            </a>
          </div>
        </div>
        {step !== null ? (
          <section className="cooking">
            <p>Step {step + 1} of {steps.length}</p>
            <progress value={step + 1} max={steps.length} aria-label="Cooking progress" />
            <h3 aria-live="polite">{steps[step]}</h3>
            <div className="row">
              <button className="light" onClick={() => changeStep(step > 0 ? step - 1 : null)}>
                <ArrowLeft /> {step > 0 ? "Previous" : "Recipe"}
              </button>
              <button className="primary" onClick={() => changeStep(step + 1 < steps.length ? step + 1 : null)}>
                {step + 1 < steps.length ? <>Next <ArrowRight /></> : <>Finish <Check /></>}
              </button>
            </div>
            <details><summary>Ingredients{servings > 0 && (" for " + servings + (servings === 1 ? " serving" : " servings"))}</summary>
              <ul>{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </details>
          </section>
        ) : (
          <>
            {lines.length > 0 && <>
              <div className="row ingredient-heading">
                <h3>Ingredients</h3>
                {recipe.items ? (
                  <div className="stepper">
                    <button aria-label="Fewer servings" disabled={servings <= 1} onClick={() => resize(servings - 1)}><Minus /></button>
                    <span aria-live="polite">{servings} {servings === 1 ? "serving" : "servings"}</span>
                    <button aria-label="More servings" disabled={servings >= 12} onClick={() => resize(servings + 1)}><Plus /></button>
                  </div>
                ) : servings > 0 && <span>{servings} servings</span>}
              </div>
              <div className="ingredients">
                {lines.map((line, i) => (
                  <label key={i}>
                    <input type="checkbox" checked={checked.includes(i)}
                      onChange={() => setChecked(prev => prev.includes(i) ? prev.filter(n => n !== i) : [...prev, i])} />
                    <span>{line}</span>
                  </label>
                ))}
              </div>
              <div className="buttons">
                {steps.length > 0 && <button className="primary" onClick={() => changeStep(0)}>Start cooking <ArrowRight /></button>}
                {added ? <Link className="light" to="/shopping" onClick={onClose}><Check /> View shopping list</Link> :
                  <button className="light" onClick={() => onAdd(recipe, servings)}><ShoppingBasket /> {group ? "Update list" : "Add to shopping list"}</button>}
              </div>
            </>}
            {steps.length > 0 && <section>
              <h3>Directions</h3>
              <ol className="directions">{steps.map((text, i) => <li key={i}>{text}</li>)}</ol>
            </section>}
            {recipe.healthLabels?.length > 0 && <p className="labels">{recipe.healthLabels.slice(0, 4).join(" · ")}</p>}
            <div className="buttons">
              {/^https?:\/\//i.test(recipe.url) && <a href={recipe.url} className="primary" target="_blank" rel="noopener noreferrer">
                {recipe.mealId ? "Recipe on TheMealDB" : "Full recipe" + (recipe.source ? " at " + recipe.source : "")} <ExternalLink />
              </a>}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

Details.propTypes = {
  recipe: PropTypes.object.isRequired,
  saved: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
  group: PropTypes.object,
  children: PropTypes.node,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
};
