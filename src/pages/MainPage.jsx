import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { ArrowUpRight, Clock3, Heart, Search, X, ChevronDown, SlidersHorizontal } from "lucide-react";
import ReCard from "../components/ReCard";
import RecipeImage from "../components/RecipeImage";
import { chooseRecipes, cookbook, matches, searchKitchen } from "../lib/kitchen";
import { recipeId } from "../lib/favorites";
import useSearch from "../lib/useSearch";

const topics = ["All recipes", "Quick", "Indian", "Breakfast", "Pasta"];

export default function MainPage({ favorites, savedOnly, onOpen, onSave }) {
  const [dish, setDish] = useState("");
  const [query, setQuery] = useState("");
  const [attempt, retry] = useState(0);
  const [topic, setTopic] = useState(topics[0]);
  const [order, setOrder] = useState("default");
  const input = useRef(null);
  const results = useRef(null);
  const { hits, loading, failed, query: onlineQuery } = useSearch(savedOnly ? "" : query, attempt);
  const local = savedOnly ? favorites.filter(recipe => matches(recipe, dish)) :
    searchKitchen(dish).map(item => item.recipe);
  const recipes = new Map(local.map(recipe => [recipeId(recipe), recipe]));
  if (query && onlineQuery === query) {
    for (const recipe of hits) recipes.set(recipeId(recipe), recipe);
  }
  const visible = chooseRecipes([...recipes.values()], topic, order);
  const emptyFavorites = savedOnly && !favorites.length;

  function search(event) {
    event.preventDefault();
    setQuery(dish.trim());
    retry(n => n + 1);
    results.current.focus();
    results.current.scrollIntoView({ block: "nearest" });
  }

  function reset() {
    setDish("");
    setQuery("");
    setTopic(topics[0]);
    input.current?.focus();
  }

  const searchBox = (
    <form role="search" className="search-box" onSubmit={search}>
      <Search aria-hidden="true" />
      <input type="search" name="dish" aria-label="Search recipes" ref={input} value={dish}
        placeholder={savedOnly ? "Search favorites" : "Search by dish or ingredient"}
        onChange={event => { setDish(event.target.value); setQuery(""); }} />
      {dish && <button type="button" className="clear" onClick={reset} aria-label="Clear search"><X /></button>}
      <button className="primary" aria-label="Search" type="submit"><span>Search</span><Search /></button>
    </form>
  );

  return (
    <>
      {savedOnly ? (
        <section className="saved-heading">
          <h1>My favorites</h1>
          {!emptyFavorites && searchBox}
        </section>
      ) : (
        <section className="hero">
          <div className="hero-copy">
            <h1>What’s cooking <em>today?</em></h1>
            <p>Find a recipe for the ingredients you have on hand.</p>
            {searchBox}
          </div>
          <button className="hero-photo" onClick={() => onOpen(cookbook[0])} aria-label="View featured paneer tikka">
            <RecipeImage recipe={cookbook[0]} />
            <span className="caption">Paneer tikka <ArrowUpRight /></span>
          </button>
        </section>
      )}
      <section className="results" tabIndex={-1} ref={results} aria-label="Recipe results">
        {!emptyFavorites && (
          <div className="filters">
            <div className="topics" role="group" aria-label="Recipe filters">
              {topics.map(name => (
                <button key={name} aria-pressed={topic === name} onClick={() => setTopic(name)}>
                  {name === "Quick" ? <><Clock3 /> 20 min or less</> : name}
                </button>
              ))}
            </div>
            <label className="sort">
              <SlidersHorizontal />
              <select value={order} aria-label="Sort recipes" onChange={event => setOrder(event.target.value)}>
                <option value="default">Recommended</option>
                <option value="fast">Quickest first</option>
                <option value="name">Name A–Z</option>
              </select>
              <ChevronDown />
            </label>
          </div>
        )}
        <div role="status" className="status">
          {loading ? "Looking for more recipes…" : failed ? (
            <>Online search is unavailable. Showing cookbook matches. <button onClick={() => retry(n => n + 1)}>Retry</button></>
          ) : <span className="sr-only">{visible.length} recipes</span>}
        </div>
        {visible.length ? (
          <div className="recipe-grid">
            {visible.map(recipe => (
              <ReCard key={recipeId(recipe)} recipe={recipe} onOpen={onOpen} onSave={onSave}
                saved={favorites.some(item => recipeId(item) === recipeId(recipe))} />
            ))}
          </div>
        ) : emptyFavorites ? (
          <div className="empty">
            <Heart /><h2>No favorites yet</h2>
            <p>Tap the heart on any dish to save it in this browser.</p>
            <Link to="/" className="primary">Explore recipes</Link>
          </div>
        ) : !loading && (
          <div className="empty">
            <Search /><h2>No matching recipes</h2>
            <p>Try a different ingredient or clear your filters.</p>
            <button className="primary" onClick={reset}>Clear filters</button>
          </div>
        )}
      </section>
    </>
  );
}

MainPage.propTypes = {
  favorites: PropTypes.array.isRequired,
  savedOnly: PropTypes.bool.isRequired,
  onOpen: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};
