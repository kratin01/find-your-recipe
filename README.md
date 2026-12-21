# Find Your Recipe

Browse twelve built-in recipes, search by dish or ingredients, and save favorites in your browser. Try “tomato garlic” to find a dish that uses both. The built-in collection works without API keys.

## Cooking and shopping

- Open a dish for ingredients, estimated time and directions. Choose from 1 to 12 servings for cookbook recipes. The amounts adjust automatically.
- Start cooking to see one instruction at a time. Ingredients stay available underneath.
- Add a recipe to the shopping list. Adding it again updates the amounts in that recipe’s group.
- Favorites and shopping progress are stored on the current browser. Existing cookbook favorites are recognized by their original IDs.
- Surprise me opens a random cookbook dish. Video links open YouTube search results.

Photos for the built-in dishes are AI-generated serving suggestions. Times are estimates and assume the listed prepared ingredients are available.

## Development

Use Node.js 20 or 22. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To run the checks and build the production site, use

```sh
node --test
npm run lint
npm run build
```

## Optional online search

When the existing Vite variables `VITE_APP_ID` and `VITE_APP_KEY` are configured, submitting a search also requests Edamam results. Typing alone filters the local cookbook. External recipes retain their original amounts and link to the publisher for instructions. If online search fails, local matches stay available.

Vite embeds client variables in the browser bundle. Only use credentials intended for public browser use. Keep private credentials on a server.

## Hosting

Deploy the built `dist` folder. Netlify rewrites for the favorites and shopping list pages are included in `public/_redirects`.
