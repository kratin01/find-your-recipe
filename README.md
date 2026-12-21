# Find Your Recipe

[Open the app](https://k-find-your-recipe.netlify.app/) and try [pizza](https://k-find-your-recipe.netlify.app/?q=pizza) or [Indian recipes](https://k-find-your-recipe.netlify.app/?topic=Indian).

## Live recipe search

The homepage, search box, category filters and Surprise me button fetch recipes from [TheMealDB](https://www.themealdb.com/api.php). This educational project uses its shared v1 test key. No local credentials are required. Check the provider’s terms before a commercial or app store release.

- The scrollable recipe panel starts with up to 12 dishes. Scroll near the bottom or use Show more recipes. The Top button returns to the first row. Changing a search, category, diet or sort resets the panel.
- The homepage starts with a selection from TheMealDB and fetches more dishes by first letter as needed. Duplicate meal IDs are skipped. Searches and categories keep their own results. If a batch fails, retry without losing the dishes already shown.
- Typing searches by name after a short pause. Press Enter to search immediately.
- If the name has no matches, the app tries a single ingredient. For some longer queries, it also suggests related recipes and labels them as suggestions.
- Categories and ingredient searches return short listings. The app fetches details by meal ID for the current page, with up to three requests running at once.
- Watch opens the YouTube tutorial supplied in the recipe’s `strYoutube` field. Search YouTube opens search results for a dish when you want more options or the recipe has no video. The app does not call the YouTube Data API.

The API client is in `src/lib/meals.js`. Pending searches are cancelled when you change the query. If a request fails, you can retry. The Cookbook tab contains twelve built-in recipes, also available as a labelled fallback when the service is unreachable or there are no online matches.

## Diet filters

Choose [Veg](https://k-find-your-recipe.netlify.app/?diet=veg), [Non-veg](https://k-find-your-recipe.netlify.app/?diet=non-veg) or All diets. The choice stays in the URL as you search or change categories. Favorites have the same controls. With a filter selected, Surprise me picks from matching results.

Badges are estimates based on recipe names, categories and listed ingredients. Eggs, meat, seafood and gelatin count as non-veg. Dairy is allowed in veg dishes. Recipes with missing ingredients or certain ambiguous ingredients appear as Unverified and stay out of both filtered views. Always check ingredients if you have strict dietary requirements.

Category and ingredient results are checked in batches. Choose Check more recipes to check the next batch. Search for “vegetarian” to browse TheMealDB’s original category, which can include eggs.

## Cooking and shopping

- Open a dish to see ingredients and directions. Start cooking shows one step at a time.
- API recipes keep the amounts provided by the source. Built-in recipes support 1 to 12 servings, with estimated times and AI-generated serving suggestions.
- Add a recipe to the shopping list and check off ingredients as you go. Adding the same recipe again updates its group.
- Favorites and shopping progress stay in the current browser. Previously saved cookbook and Edamam recipes remain accessible.

## Development

Use Node.js 20 or 22. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check and build the app, run

```sh
node --test
npm run lint
npm run build
```

The browser checks in `checks/browser.mjs` use Chrome, playwright-core and a Vite preview on port 4173. They simulate API responses to make the checks reproducible. For a live check, search for a dish, open a category result and try Surprise me with the network panel open.

## Hosting

Deploy the built `dist` folder. Netlify rewrites for the favorites and shopping list pages are included in `public/_redirects`.
