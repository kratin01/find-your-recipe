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
  await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(await cards.count(), 12);
  for (const width of [1440, 1280, 1024, 810, 761, 720, 540, 390, 360, 320]) {
    await viewport(width);

  }

  const webp = await page.evaluate(async () => {
    const photo = new Image();
    photo.src = "/cookbook.png";
    await photo.decode();
    const canvas = document.createElement("canvas");
    canvas.width = photo.naturalWidth;
    canvas.height = photo.naturalHeight;
    canvas.getContext("2d").drawImage(photo, 0, 0);
    return canvas.toDataURL("image/webp", .84).split(",")[1];
  });
  for (let i = 0; i < webp.length; i += 16000) console.log("CookbookWebP " + webp.slice(i, i + 16000));
  console.log("PASS: responsive catalogue");
  await button("Indian").click();
  assert.equal(await cards.count(), 6);
  await button("All recipes").click();
  const search = page.getByRole("searchbox");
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
  await page.locator("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({state:"hidden"});
  console.log("PASS: favorites, servings, steps, shopping, reload, surprise");
  await page.goto(url);
  await viewport(1280);
  await button("View featured paneer tikka").click();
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
  assert.deepEqual(errors, []);
  console.log("PASS: previous favorites, online ingredient format, source link, no page errors");
} finally {
  await browser.close();
}
