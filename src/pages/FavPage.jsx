import { useState } from "react";
import { getFavorites, recipeId } from "../lib/favorites";
import ReCard from "../components/ReCard";
import { getRandomColor } from "../lib/utils";

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState(getFavorites);

  return (
    <div className="bg-[#faf9fb] flex-1 p-10 min-h-screen">
      <div className="max-w-screen-lg mx-auto">
        <p className="font-bold text-3xl md:text-5xl my-4">My Favorites</p>

        {favorites.length === 0 && (
          <div className="h-[80vh] flex flex-col items-center gap-4">
            <img src="/404.svg" className="h-3/4" alt="No saved recipes yet" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((recipe) => (
            <ReCard key={recipeId(recipe)} onChange={setFavorites} recipe={recipe} {...getRandomColor()} />
          ))}
        </div>
      </div>
    </div>
  );
};
export default FavoritesPage;
