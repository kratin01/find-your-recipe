import PropTypes from "prop-types";
import { diets, recipeDiet } from "../lib/diet";

export default function DietBadge({ recipe }) {
  const diet = recipeDiet(recipe);
  return (
    <span className={"diet-badge " + diet} title="Based on listed ingredients. Eggs count as non-veg.">
      {diet !== "unknown" && <span className="diet-mark" aria-hidden="true" />}
      {diets[diet] || (recipe.checking ? "Checking…" : "Unverified")}
    </span>
  );
}

DietBadge.propTypes = { recipe: PropTypes.object.isRequired };
