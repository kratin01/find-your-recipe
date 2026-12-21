import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PropTypes from "prop-types";
import { ArrowUpRight, Heart, Search, X, ChevronDown, SlidersHorizontal, Youtube, BookOpen } from "lucide-react";
import ReCard from "../components/ReCard";
import RecipeImage from "../components/RecipeImage";
import { chooseRecipes, cookbook, matches, searchKitchen } from "../lib/kitchen";
import { recipeId } from "../lib/favorites";
import { topics, youtubeSearch } from "../lib/meals";
import useSearch from "../lib/useSearch";

const categories = ["All recipes", ...Object.keys(topics), "Cookbook"];
const pageSize = 12;

export default function MainPage({ favorites, savedOnly, onOpen, onSave }) {
  const [params, setParams] = useSearchParams();
  const dish = params.get("q") || "";
  const query = dish.trim();
  const topic = categories.find(name => name === params.get("topic")) || categories[0];
  const localOnly = !savedOnly && topic === "Cookbook";
  const [attempt, retry] = useState(0);
  const [immediate, setImmediate] = useState(false);
  const [order, setOrder] = useState("default");
  const [limit, setLimit] = useState(pageSize);
  const input = useRef(null);
  const results = useRef(null);
  const { hits, loading, failed, related } = useSearch({
    enabled: !savedOnly && !localOnly, query, topic, attempt, immediate,
  });
  const local = searchKitchen(query).map(item => item.recipe);
  const fallback = !savedOnly && !localOnly && !loading && (failed || (query && !hits.length && local.length > 0));
  const list = savedOnly ? favorites.filter(recipe => matches(recipe, query)) :
    localOnly || fallback ? local : hits;
  const visible = chooseRecipes(list, "All", order);
  const emptyFavorites = savedOnly && !favorites.length;

  function change(value, name = categories[0]) {
    const next = {};
    if (value) next.q = value;
    if (name !== categories[0]) next.topic = name;
    setParams(next, { replace: true });
    setLimit(pageSize);
    setOrder("default");
  }

  function search(event) {
    event.preventDefault();
    setImmediate(true);
    retry(n => n + 1);
    results.current.focus({ preventScroll: true });
  }

  function selectTopic(name) {
    setImmediate(true);
    change("", name);
  }

  function reset() {
    change("", localOnly ? "Cookbook" : categories[0]);
    input.current?.focus();
  }

  const searchBox = (
    <form role="search" className="search-box" onSubmit={search}>
      <Search aria-hidden="true" />
      <input type="search" name="dish" aria-label="Search recipes" ref={input} value={dish}
        placeholder={savedOnly ? "Search favorites" : localOnly ? "Search built-in recipes" : "Search by dish or ingredient"}
        onChange={event => {
          setImmediate(false);
          change(event.target.value, localOnly ? "Cookbook" : categories[0]);
        }} />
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
            <p>Search recipes, follow the steps or watch on YouTube.</p>
            {searchBox}
          </div>
          <button className="hero-photo" onClick={() => selectTopic("Indian")} aria-label="Explore Indian recipes">
            <RecipeImage recipe={cookbook[0]} />
            <span className="caption">Indian recipes <ArrowUpRight /></span>
          </button>
        </section>
      )}
      <section className="results" tabIndex={-1} ref={results} aria-label="Recipe results">
        {!emptyFavorites && (
          <div className="filters">
            {!savedOnly && <div className="topics" role="group" aria-label="Recipe filters">
              {categories.map(name => (
                <button key={name} aria-pressed={topic === name} onClick={() => selectTopic(name)}>
                  {name === "Cookbook" && <BookOpen />}{name}
                </button>
              ))}
            </div>}
            <label className="sort">
              <SlidersHorizontal />
              <select value={order} aria-label="Sort recipes" onChange={event => setOrder(event.target.value)}>
                <option value="default">Recommended</option>
                {list.some(recipe => recipe.video) && <option value="videos">Videos first</option>}
                {(savedOnly || localOnly) && <option value="fast">Quickest first</option>}
                <option value="name">Name A–Z</option>
              </select>
              <ChevronDown />
            </label>
          </div>
        )}
        {!savedOnly && <div className="feed-info">
          <div role="status">
            {loading ? "Finding recipes…" : failed ? (
              <>Couldn’t reach TheMealDB. Showing cookbook matches. <button onClick={() => retry(n => n + 1)}>Retry</button></>
            ) : localOnly ? "Built-in recipes with adjustable servings" :
              fallback ? "No exact match on TheMealDB. Showing cookbook matches." :
              <>{related ? "No exact match. Related recipes for “" + related + "”" :
                visible.length + (visible.length === 1 ? " recipe" : " recipes")} from <a href="https://www.themealdb.com/" target="_blank" rel="noopener noreferrer">TheMealDB</a></>}
          </div>
          {query && <a className="video-action" target="_blank" rel="noopener noreferrer" href={youtubeSearch(query)}>
            <Youtube /> Search YouTube
          </a>}
        </div>}
        {loading ? (
          <div className="recipe-grid" aria-hidden="true">
            {[1, 2, 3, 4].map(id => <div key={id} className="frame placeholder" />)}
          </div>
        ) : visible.length ? (
          <>
            <div className="recipe-grid">
              {visible.slice(0, limit).map(recipe => (
                <ReCard key={recipeId(recipe)} recipe={recipe} onOpen={onOpen} onSave={onSave}
                  saved={favorites.some(item => recipeId(item) === recipeId(recipe))} />
              ))}
            </div>
            {limit < visible.length &&
              <button className="light more" onClick={() => setLimit(n => n + pageSize)}>Show more recipes</button>}
          </>
        ) : emptyFavorites ? (
          <div className="empty">
            <Heart /><h2>No favorites yet</h2>
            <p>Tap the heart on any dish to save it in this browser.</p>
            <Link to="/" className="primary">Explore recipes</Link>
          </div>
        ) : (
          <div className="empty">
            <Search /><h2>No matching recipes</h2>
            <p>Try a different dish or ingredient.</p>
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
