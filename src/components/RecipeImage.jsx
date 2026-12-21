import PropTypes from "prop-types";
import { ChefHat } from "lucide-react";
import { useState } from "react";

export default function RecipeImage({ recipe }) {
  const [failed, setFailed] = useState(false);
  const tile = recipe.tile;
  if (Number.isInteger(tile) && tile >= 0 && tile < 12) {
    const x = (tile % 3) * 50;
    const y = Math.floor(tile / 3) * 100 / 3;
    return <span aria-hidden="true" className="food-photo" style={{ backgroundPosition: x + "% " + y + "%" }} />;
  }
  return recipe.image && !failed
    ? <img alt="" className="food-photo" loading="lazy" src={recipe.image} onError={() => setFailed(true)} />
    : <ChefHat size={46} aria-hidden="true" />;
}

RecipeImage.propTypes = { recipe: PropTypes.object.isRequired };
