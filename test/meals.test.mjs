import test from "node:test";
import assert from "node:assert/strict";
import { directions, extendMeals, fetchRecipe, findMeals, toRecipe, youtubeLink } from "../src/lib/meals.js";
import { addRecipe } from "../src/lib/shopping.js";

const summary = { idMeal: "12345", strMeal: "Bean curry " };
const curry = {
  ...summary, strInstructions: "STEP 1\r\nSimmer.\r\nStep 2\r\nServe.",
  strIngredient1: " Beans ", strMeasure1: "1 cup ", strIngredient2: " ", strIngredient3: "Salt",
  strYoutube: "https://youtu.be/IO0issT0Rmc?t=1",
};

test("meal amounts, directions and stable IDs carry through to the shopping list", () => {
  const recipe = toRecipe(curry);
  assert.equal(recipe.label, "Bean curry");
  assert.equal(recipe.summary, false);
  assert.equal(toRecipe(summary).summary, true);
  assert.deepEqual(recipe.steps, ["Simmer.", "Serve."]);
  assert.deepEqual(directions("Heat to 180.5 degrees. Serve."), ["Heat to 180.5 degrees.", "Serve."]);
  const [shopping] = addRecipe([], recipe);
  assert.equal(shopping.id, "mealdb:12345");
  assert.deepEqual(shopping.lines, ["1 cup Beans", "Salt"]);
  assert.equal(shopping.servings, undefined);
});

test("only real YouTube video URL formats produce a watch link", () => {
  const url = "https://www.youtube.com/watch?v=IO0issT0Rmc";
  for (const value of [url, curry.strYoutube, "https://youtube.com/shorts/IO0issT0Rmc"]) {
    assert.equal(youtubeLink(value), url);
  }
  for (const value of [null, "", "https://example.com/watch?v=IO0issT0Rmc", "https://youtube.com/watch?v=123"]) {
    assert.equal(youtubeLink(value), "");
  }
});

function mockApi(t, responses) {
  const paths = [];
  t.mock.method(globalThis, "fetch", async url => {
    paths.push(url.split("/1/")[1]);
    return Response.json(responses.shift());
  });
  return paths;
}

test("dish searches stop after a name match and ingredients load details on demand", async t => {
  const paths = mockApi(t, [{ meals: [curry] }, { meals: null }, { meals: [summary] }, { meals: [curry] }]);
  const dish = await findMeals(" Bean   Curry ", "All recipes");
  assert.ok(dish.hits[0].video);
  const result = await findMeals("black beans", "All recipes");
  assert.equal(result.hits[0].summary, true);
  const recipe = await fetchRecipe(result.hits[0].mealId);
  assert.deepEqual(recipe, dish.hits[0]);
  assert.deepEqual(paths, ["search.php?s=bean%20curry", "search.php?s=black%20beans",
    "filter.php?i=black_beans", "lookup.php?i=12345"]);
});

test("empty results, related dishes and malformed API responses are distinct", async t => {
  mockApi(t, [{ meals: null }, { meals: [] }, { meals: [curry] }, { meals: null }, { meals: [] }, {}, { meals: null }]);
  const suggestions = await findMeals("curry bowl");
  assert.equal(suggestions.related, "curry");
  assert.deepEqual(await findMeals("missing"), { hits: [] });
  await assert.rejects(findMeals(""), /Invalid recipe response/);
  await assert.rejects(fetchRecipe("12345"), /unavailable/);
});

test("catalogue batches preserve existing recipes, skip duplicates and stop after Z", async t => {
  const another = { ...curry, idMeal: "45678", strMeal: "Apple pie" };
  const paths = mockApi(t, [{ meals: [curry, another, another] }, { meals: null }]);
  const first = toRecipe(curry);
  const next = await extendMeals([first], 0);
  assert.equal(next[0], first);
  assert.deepEqual(next.map(item => item.label), ["Bean curry", "Apple pie"]);
  assert.deepEqual(await extendMeals(next, 25), next);
  assert.equal(await extendMeals(next, 26), next);
  assert.deepEqual(paths, ["search.php?f=a", "search.php?f=z"]);
});
