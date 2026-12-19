import PropTypes from "prop-types";
import { HeartPulse, Soup, Heart, ChefHat } from "lucide-react";
import React from "react";

import { recipeId, getFavorites } from "../lib/favorites";

const ReCard = ({ recipe, bg, badge, onChange }) => {
  const healthLabels = (recipe.healthLabels || []).slice(0, 2);
  const [failed, setFailed] = React.useState(false);
  const [imageFailed, setImageFailed] = React.useState(false);
  const matches = item => recipeId(item) === recipeId(recipe);
  const [isFavorite, setIsFavorite] = React.useState(() => getFavorites().some(matches));
  const toggle = () => {
    const favorites = getFavorites();
    const next = favorites.some(matches) ? favorites.filter(item => !matches(item)) : [...favorites, recipe];
    try {
      localStorage.setItem("favorites", JSON.stringify(next));
      setIsFavorite(next.some(matches));
      setFailed(false);
      onChange?.(next);
    } catch { setFailed(true); }
  };
  return (
    <div>
      <div
        className={`flex flex-col rounded-md ${bg}  overflow-hidden p-3 relative`}
      >
        <a
          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.label + " recipe")}`}
          target="_blank" rel="noopener noreferrer" aria-label={"Watch recipes for " + recipe.label}
          className="relative h-32"
        >
          {recipe.image && !imageFailed ? (
            <img src={recipe.image} alt="" className="rounded-md w-full h-full object-cover" onError={() => setImageFailed(true)} />
          ) : (
            <div className={`rounded-md h-full flex items-center justify-center ${badge}`}>
              <ChefHat size={50} strokeWidth={1.2} className="opacity-60" />
              <span className="absolute right-3 bottom-3 text-xs font-semibold">Video search ↗</span>
            </div>
          )}

          <div className=" absolute bottom-2 left-2 bg-white rounded-full p-1 cursor-pointer flex items-center gap-1 text-sm">
            <Soup size={16} /> {recipe.yield} Servings
          </div>
        </a>
        <button type="button" className="absolute top-5 right-5 bg-white rounded-full p-2"
          aria-label={(isFavorite ? "Remove from favorites: " : "Save to favorites: ") + recipe.label}
          aria-pressed={isFavorite} onClick={toggle}>
          <Heart size={20} className={isFavorite ? "fill-red-500 text-red-500" : ""}/>
        </button>
        {failed && <p role="alert">Could not save. Check browser storage.</p>}

        <div className=" flex mt-1">
          <p className=" font-bold  tracking-wide">{recipe.label}</p>
        </div>
        <p className=" my-2 ">
          {recipe.cuisineType?.[0] || "Recipe"}
        </p>

        {recipe.method && (
          <details className="mb-2 text-sm leading-relaxed">
            <summary className="cursor-pointer font-semibold">Ingredients and steps</summary>
            <p className="my-2">{recipe.ingredients}</p>
            <p>{recipe.method}</p>
          </details>
        )}
        <div className=" flex flex-wrap gap-2 mt-auto">
          {healthLabels.map((label, idx) => (
            <div
              key={idx}
              className={`flex gap-1 ${badge} items-center p-1 rounded-md`}
            >
              <HeartPulse size={16} />
              <span className="text-sm tracking-tighter font-semibold">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

ReCard.propTypes = {
  recipe: PropTypes.shape({
    uri: PropTypes.string,
    label: PropTypes.string.isRequired,
    image: PropTypes.string,
    method: PropTypes.string,
    ingredients: PropTypes.string,
    healthLabels: PropTypes.arrayOf(PropTypes.string),
    cuisineType: PropTypes.arrayOf(PropTypes.string),
    yield: PropTypes.number
  }).isRequired,
  bg: PropTypes.string,
  badge: PropTypes.string,
  onChange: PropTypes.func
};

export default ReCard;
