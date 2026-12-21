import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChefHat, Heart, Compass, ShoppingBasket, Shuffle, X } from "lucide-react";
import Details from "./components/Details";
import MainPage from "./pages/MainPage";
import Shopping from "./pages/Shopping";
import RecipeLoader from "./components/RecipeLoader";
import { getFavorites, recipeId, toggleFavorite } from "./lib/favorites";
import { addRecipe, getShopping, shoppingKey } from "./lib/shopping";

export default function App() {
  const { pathname } = useLocation();
  const picks = useRef(null);
  const [favorites, setFavorites] = useState(getFavorites);
  const [shopping, setShopping] = useState(getShopping);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");
  const remaining = shopping.reduce((sum, group) => sum + group.lines.length - group.checked.length, 0);

  useEffect(() => {
    setSelected(null);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    function sync(event) {
      if (!event.key || event.key === "favorites") setFavorites(getFavorites());
      if (!event.key || event.key === shoppingKey) setShopping(getShopping());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function persist(key, value, update) {
    update(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setNotice("Browser storage is unavailable. Changes will last for this visit only.");
    }
  }

  function save(recipe) {
    persist("favorites", toggleFavorite(favorites, recipe), setFavorites);
  }

  function updateShopping(value) {
    persist(shoppingKey, value, setShopping);
  }

  function surprise() {
    if (picks.current) {
      if (!picks.current.length) {
        setNotice("No matching recipes yet. Try a different search or diet filter.");
        return;
      }
      setSelected(picks.current[Math.floor(Math.random() * picks.current.length)]);
      return;
    }
    setSelected({ uri: "random", summary: true });
  }

  const message = notice && (
    <div className="notice" role="alert">
      {notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X /></button>
    </div>
  );

  return (
    <>
      <header className="site-head shell">
        <Link className="brand" to="/"><span><ChefHat /></span>Find Your Recipe</Link>
        <nav aria-label="Main">
          <NavLink end to="/"><Compass /> Explore</NavLink>
          <NavLink to="/fav"><Heart /> Favorites{favorites.length > 0 && <b>{favorites.length}</b>}</NavLink>
          <NavLink to="/shopping"><ShoppingBasket /> Shopping list{remaining > 0 && <b>{remaining}</b>}</NavLink>
        </nav>
        <button className="surprise" onClick={surprise}><Shuffle /> Surprise me</button>
      </header>
      <main className="shell">
        {!selected && message}
        {pathname === "/shopping" ? (
          <Shopping groups={shopping} update={updateShopping} />
        ) : (
          <MainPage key={pathname} picks={picks} favorites={favorites} savedOnly={pathname === "/fav"} onOpen={setSelected} onSave={save} />
        )}
      </main>
      {selected && (
        <RecipeLoader key={recipeId(selected)} selection={selected} onClose={() => setSelected(null)}>
          {recipe => (
            <Details recipe={recipe} onSave={save}
              saved={favorites.some(item => recipeId(item) === recipeId(recipe))}
              group={shopping.find(group => group.id === recipeId(recipe))}
              onAdd={(dish, servings) => updateShopping(addRecipe(shopping, dish, servings))}
              onClose={() => setSelected(null)}>{message}</Details>
          )}
        </RecipeLoader>
      )}
    </>
  );
}
