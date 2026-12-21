import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ShoppingBasket, Trash2, Check } from "lucide-react";
import { toggleItem } from "../lib/shopping";

export default function Shopping({ groups, update }) {
  const total = groups.reduce((sum, group) => sum + group.lines.length, 0);
  const done = groups.reduce((sum, group) => sum + group.checked.length, 0);
  return (
    <section className="shopping">
      <h1>Shopping list</h1>
      {!groups.length ? (
        <div className="empty">
          <ShoppingBasket />
          <h2>Your list is empty</h2>
          <p>Open a recipe and select “Add to shopping list” to bring its ingredients here.</p>
          <Link className="primary" to="/">Explore recipes</Link>
        </div>
      ) : (
        <>
          <div className="row">
            <p role="status">{done === total && <Check />} {done} of {total} items picked up</p>
            <Link className="light" to="/">Add recipes</Link>
          </div>
          <progress value={done} max={total} aria-label="Shopping progress" />
          {groups.map(group => (
            <section className="groceries" key={group.id}>
              <div className="row">
                <div>
                  <h2>{group.label}</h2>
                  {group.servings > 0 && <p>{group.servings} {group.servings === 1 ? "serving" : "servings"}</p>}
                </div>
                <button className="circle" aria-label={"Remove " + group.label} onClick={() => update(groups.filter(item => item.id !== group.id))}>
                  <Trash2 />
                </button>
              </div>
              <div className="ingredients">
                {group.lines.map((line, i) => (
                  <label key={i}>
                    <input type="checkbox" checked={group.checked.includes(i)}
                      onChange={() => update(toggleItem(groups, group.id, i))} />
                    <span>{line}</span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </section>
  );
}

Shopping.propTypes = { groups: PropTypes.array.isRequired, update: PropTypes.func.isRequired };
