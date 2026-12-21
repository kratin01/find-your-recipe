import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const url = "http://127.0.0.1:4173";
  const button = name => page.getByRole("button", { name, exact: true });
  const cards = page.locator(".recipe-card");
  async function viewport(width) {
    await page.setViewportSize({ width, height: 880 });
    await page.waitForTimeout(90);
    const size = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(size <= width, "Horizontal overflow at " + width + "px, width " + size);
  }
  const meal = {
    idMeal: "12345", strMeal: "Bean curry", strArea: "India", strInstructions: "Stir. Serve.",
    strIngredient1: "Beans", strMeasure1: "1 cup", strYoutube: "https://www.youtube.com/watch?v=IO0issT0Rmc",
  };
  // Keep UI checks reproducible when the public catalogue changes.
  let unavailable = false;
  let largeFeed = false;
  const batch = (start, length) => Array.from({ length }, (_, i) => ({
    ...meal, idMeal: String(start + i), strMeal: "Meal " + (start + i),
  }));
  await page.route("https://www.themealdb.com/api/json/v1/1/**", route => {
    const request = new URL(route.request().url());
    if (unavailable) return route.fulfill({ status: 503 });
    if (largeFeed && request.searchParams.has("f")) {
      return route.fulfill({ json: { meals: batch(24, 20) } });
    }
    if (largeFeed && request.searchParams.get("s") === "") {
      return route.fulfill({ json: { meals: batch(1, 25) } });
    }
    if (request.searchParams.get("s") === "mix") {
      return route.fulfill({ json: { meals: [meal,
        { ...meal, idMeal: "22", strMeal: "Fried rice", strIngredient2: "Eggs" },
        { ...meal, idMeal: "23", strMeal: "Salad", strIngredient2: "Mayonnaise" },
      ] } });
    }
    const result = request.pathname.endsWith("/filter.php") ? { idMeal: meal.idMeal, strMeal: meal.strMeal } :
      request.pathname.endsWith("/random.php") ? { ...meal, strMeal: "Random curry", strYoutube: "" } :
      request.searchParams.get("s") === "soup" ? { ...meal, strMeal: "Bean soup" } : meal;
    return route.fulfill({ json: { meals: [result] } });
  });
  await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(await cards.count(), 1);
  assert.equal(await page.locator(".watch").getAttribute("href"), meal.strYoutube);
  const search = page.getByRole("searchbox");
  const badges = cards.locator(".diet-badge");
  await search.fill("mix");
  await button("Open Salad").waitFor();
  assert.deepEqual(await badges.allTextContents(), ["Veg", "Non-veg", "Unverified"]);
  await button("Non-veg").click();
  assert.deepEqual(await badges.allTextContents(), ["Non-veg"]);
  assert.equal(new URL(page.url()).searchParams.get("diet"), "non-veg");
  await page.reload();
  await button("Open Fried rice").waitFor();
  await button("Surprise me").click();
  assert.equal(await page.locator("dialog .diet-badge").innerText(), "Non-veg");
  await button("Close recipe").click();
  await button("Veg").click();
  assert.deepEqual(await badges.allTextContents(), ["Veg"]);
  await search.fill("soup");
  await button("Open Bean soup").waitFor();
  unavailable = true;
  await button("Search").click();
  await button("Retry").waitFor();
  unavailable = false;
  await button("Retry").click();
  await button("Open Bean soup").waitFor();
  await button("Indian").click();
  await button("Save to favorites: Bean curry").click();
  assert.deepEqual(await badges.allTextContents(), ["Veg"]);
  assert.equal(await button("Veg").getAttribute("aria-pressed"), "true");
  await page.goto(url + "/fav");
  await button("Non-veg").click();
  await button("Show all diets").click();
  await button("Open Bean curry").click();
  await page.getByText("1 cup Beans", { exact: true }).waitFor();
  assert.equal(await page.locator("dialog .video-action").getAttribute("href"), meal.strYoutube);
  await page.locator("dialog .save").click();
  await button("Add to shopping list").click();
  await page.getByRole("link", { name: "View shopping list" }).click();
  await page.reload();
  await page.getByText("1 cup Beans", { exact: true }).waitFor();
  await button("Remove Bean curry").click();
  console.log("PASS: API search, retry, saved category lookup, video and shopping");
  await page.goto(url);
  await button("Cookbook").click();
  assert.equal(await cards.count(), 12);
  await button("Non-veg").click();
  assert.equal(await cards.count(), 0);
  await button("Veg").click();
  assert.equal(await cards.count(), 12);
  await button("All diets").click();
  console.log("PASS: diet badges, filters, reset, favorites, URL and filtered surprise");
  const imageSize = await page.evaluate(async () => {
    const photo = new Image();
    photo.src = "/cookbook.webp";
    await photo.decode();
    return [photo.naturalWidth, photo.naturalHeight];
  });
  assert.deepEqual(imageSize, [1254, 1254]);
  for (const width of [1440, 1280, 1024, 810, 761, 720, 540, 390, 360, 320]) {
    await viewport(width);
  }
  console.log("PASS: responsive catalogue");
  await search.fill("garlic, tomato");
  assert.equal(await cards.count(), 1);
  await search.fill("missing dish");
  await button("Clear filters").click();
  await page.getByLabel("Sort recipes").selectOption("fast");
  assert.equal(await cards.first().locator(".recipe-name").textContent(), "Mango lassi");
  await button("Save to favorites: Paneer tikka").click();
  await page.locator('nav a[href="/fav"]').click();
  await page.reload();
  await button("Open Paneer tikka").click();
  assert.equal(await cards.count(), 1);
  await button("More servings").click();
  assert.equal(await page.locator("dialog .ingredients label").first().innerText(), "300 g paneer");
  await button("Start cooking").click();
  await button("Next").click();
  await page.getByText("Step 2 of 4").waitFor();
  await button("Previous").click();
  await button("Recipe").click();
  await button("Add to shopping list").click();
  await page.getByRole("link", { name: "View shopping list" }).click();
  await page.getByRole("checkbox").first().check();
  await page.reload();
  assert.equal(await page.getByRole("checkbox").first().isChecked(), true);
  await button("Remove Paneer tikka").click();
  await page.getByText("Your list is empty").waitFor();
  await button("Surprise me").click();
  await page.getByText("Random curry", { exact: true }).waitFor();
  assert.equal(await page.locator("dialog .video-action").innerText(), "Search YouTube");
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({state:"hidden"});
  console.log("PASS: favorites, servings, steps, shopping, reload, surprise");
  await page.goto(url);
  await viewport(1280);
  await button("Explore Indian recipes").click();
  await button("Open Bean curry").click();
  await button("Start cooking").waitFor();
  await button("Close recipe").click();
  await page.evaluate(() => localStorage.setItem("favorites", JSON.stringify([
    {uri: "kitchen:paneer-tikka",label: "Paneer tikka",method: "Old recipe"},
    {uri:"external:recipe",label:"Other recipe",ingredients:[{text:"1 apple"}],yield:1,url:"https://example.org/recipe"}
  ])));
  await page.goto(url + "/fav");
  await button("Open Other recipe").click();
  await page.getByText("1 apple", { exact: true }).waitFor();
  assert.equal(await page.locator('dialog a.primary').getAttribute("href"), "https://example.org/recipe");
  await button("Close recipe").click();
  await button("Open Paneer tikka").click();
  await button("Start cooking").click();
  await page.getByText("Step 1 of 4").waitFor();
  await button("Close recipe").click();
  largeFeed = true;
  await page.goto(url);
  const panel = page.getByRole("region", { name: "Browse recipes" });
  const scrollDown = () => panel.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);
  await button("Open Meal 12").waitFor();
  await page.setViewportSize({ width: 1314, height: 686 });
  const initialHeight = await pageHeight();
  await scrollDown();
  await button("Open Meal 24").waitFor();
  unavailable = true;
  await scrollDown();
  await button("Retry loading more").waitFor();
  assert.equal(await cards.count(), 25);
  unavailable = false;
  await button("Retry loading more").click();
  await button("Open Meal 36").waitFor();
  assert.equal(await cards.count(), 36);
  assert.equal(new Set(await page.locator(".recipe-name").allTextContents()).size, 36);
  assert.equal(await pageHeight(), initialHeight);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  async function checkPanelControls() {
    const top = await button("Back to top").boundingBox();
    const grid = await panel.boundingBox();
    assert.ok(top.y + top.height <= grid.y, "Top must stay clear of recipe images");
    assert.ok(await pageHeight() <= page.viewportSize().height, "Recipe panel should fit the viewport");
  }
  await checkPanelControls();
  await button("Back to top").click();
  await page.waitForFunction(() => document.querySelector(".recipe-panel").scrollTop === 0);
  await viewport(390);
  await scrollDown();
  await button("Back to top").waitFor();
  await checkPanelControls();
  await button("Veg").click();
  assert.equal(await panel.evaluate(el => el.scrollTop), 0);
  await search.fill("soup");
  await button("Open Bean soup").waitFor();
  assert.equal(await cards.count(), 1);
  assert.equal(await button("Show more recipes").count(), 0);
  console.log("PASS: panel scrolling, stable page height, API expansion, retry, top and filter reset");
  assert.deepEqual(errors, []);
  console.log("PASS: previous favorites, online ingredient format, source link, no page errors");
} finally {
  await browser.close();
}
