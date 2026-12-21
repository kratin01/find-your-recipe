import DietBadge from "./DietBadge";
import PropTypes from "prop-types";
import { Clock3, Heart, Users, Youtube } from "lucide-react";
import RecipeImage from "./RecipeImage";

export function SaveButton({ recipe, saved, onSave }) {
  return (
    <button type="button" className="save" aria-pressed={saved}
      aria-label={(saved ? "Remove from favorites: " : "Save to favorites: ") + recipe.label}
      onClick={() => onSave(recipe)}>
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
SaveButton.propTypes = {
  recipe: PropTypes.object.isRequired,
  saved: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default function ReCard({ recipe, saved, onSave, onOpen }) {
  return (
    <article className="recipe-card">
      <div className="frame">
        <RecipeImage recipe={recipe} />
        <DietBadge recipe={recipe} />
        {recipe.video && (
          <a className="watch" href={recipe.video} aria-label={"Watch " + recipe.label + " on YouTube"}
            target="_blank" rel="noopener noreferrer" title="Watch on YouTube"><Youtube /></a>
        )}
      </div>
      <button className="open-card" onClick={() => onOpen(recipe)} aria-label={"Open " + recipe.label}>
        <span className="recipe-name">{recipe.label}</span>
        <span className="meta">
          {recipe.totalTime > 0 && <span><Clock3 /> {recipe.totalTime} min</span>}
          {recipe.yield > 0 && <span><Users /> {recipe.yield} {recipe.yield === 1 ? "serving" : "servings"}</span>}
          {recipe.category && recipe.category !== "Vegetarian" && <span>{recipe.category}</span>}
          {recipe.summary && <span>View recipe</span>}
          {recipe.cuisineType?.[0] && <span className="tag">{recipe.cuisineType[0]}</span>}
        </span>
      </button>
      <SaveButton recipe={recipe} saved={saved} onSave={onSave} />
    </article>
  );
}

ReCard.propTypes = { recipe: PropTypes.object.isRequired,
  saved: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired, onOpen: PropTypes.func.isRequired };
