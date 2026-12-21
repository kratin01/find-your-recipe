// Quantities are for two people. Keep these slugs stable for existing favorites.
const dishes = [
  {
    label: "Paneer tikka", cuisine: "Indian", minutes: 25, tile: 0,
    items: [[200, "g paneer"], [1, "bell pepper"], [3, "tbsp thick curd"], [1, "tsp tikka masala"], [1, "tsp oil"], [0.5, "lemon"]],
    steps: [
      "Cut the paneer and pepper into bite-sized pieces. Stir the tikka masala into the curd.",
      "Coat the paneer and pepper in the spiced curd and leave to marinate for 10 minutes.",
      "Heat the oil in a wide skillet over medium-high heat. Lay the pieces in a single layer and turn until golden on the edges.",
      "Squeeze lemon over the hot paneer and serve."
    ]
  },
  {
    label: "Tomato basil pasta", cuisine: "Italian", minutes: 25, tile: 1,
    items: [[160, "g penne pasta"], [3, "tomatoes"], [2, "garlic cloves"], [1, "tbsp olive oil"], [6, "basil leaves"], [0.5, "tsp salt"]],
    steps: [
      "Boil the penne according to the packet directions. Save a mug of cooking water before draining.",
      "Chop the garlic and dice the tomatoes. Warm the oil in a pan and stir the garlic until fragrant.",
      "Add the tomatoes and salt. Simmer until the tomatoes soften into a sauce.",
      "Toss in the pasta and a splash of the cooking water. Tear the basil over the top."
    ]
  },
  {
    label: "Banana pancakes", cuisine: "Breakfast", minutes: 20, tile: 2,
    items: [[1, "ripe banana"], [1, "cup flour"], [1, "tsp baking powder"], [0.75, "cup milk"], [1, "tbsp butter"]],
    steps: [
      "Mash the banana with a fork and mix in the milk.",
      "Stir the flour and baking powder together. Fold into the banana mixture until no dry streaks remain.",
      "Melt a little butter in a pan over medium heat. Spoon in small rounds of batter, leaving space between them.",
      "When bubbles form and the edges look set, flip and cook until golden and cooked through. Repeat with the remaining batter."
    ]
  },
  {
    label: "Chana masala", cuisine: "Indian", minutes: 30, tile: 3,
    items: [[2, "cups cooked chickpeas"], [2, "tomatoes"], [1, "onion"], [1, "tsp garam masala"], [1, "tbsp oil"], [0.5, "cup water"], [0.5, "tsp salt"]],
    steps: [
      "Chop the onion and tomatoes. Heat the oil in a saucepan and cook the onion until soft and golden.",
      "Stir in the tomatoes, garam masala and salt. Cook down to a thick sauce.",
      "Add the drained chickpeas and water. Simmer for 10 minutes, stirring occasionally.",
      "Mash a few chickpeas against the side of the pan to thicken the sauce and serve warm."
    ]
  },
  {
    label: "Paneer tikka wraps", cuisine: "Indian", minutes: 10, tile: 4,
    items: [[2, "rotis"], [150, "g cooked paneer tikka"], [1, "cucumber"], [2, "tbsp mint chutney"]],
    steps: [
      "Slice the cucumber into thin strips. Heat the cooked paneer tikka in a skillet until steaming hot throughout.",
      "Warm the rotis on both sides in a dry pan. Spread each with mint chutney.",
      "Divide the paneer and cucumber among the rotis. Fold in the ends, roll tightly and slice across the middle."
    ]
  },
  {
    label: "Tomato soup", cuisine: "Soup", minutes: 30, tile: 5,
    items: [[5, "ripe tomatoes"], [1, "onion"], [1, "cup vegetable stock"], [1, "tbsp butter"], [0.5, "tsp black pepper"]],
    steps: [
      "Chop the onion and tomatoes. Melt the butter in a deep pot and cook the onion until soft.",
      "Add the tomatoes and stock. Simmer gently for 15 to 20 minutes until the tomatoes break down.",
      "Take the pot off the heat. Use a stick blender with the head fully submerged to purée the soup, then season with pepper."
    ]
  },
  {
    label: "Vegetable fried rice", cuisine: "Chinese inspired", minutes: 15, tile: 6,
    items: [[2, "cups freshly cooked rice"], [1, "cup chopped carrots and peas"], [2, "spring onions"], [1, "tbsp soy sauce"], [1, "tbsp oil"]],
    steps: [
      "Fluff the cooked rice. Slice the spring onions and keep the green tops separate.",
      "Heat the oil in a wide pan. Stir-fry the spring onion whites, carrots and peas until tender.",
      "Add the rice and soy sauce. Toss until steaming throughout and finish with the green tops."
    ]
  },
  {
    label: "Cucumber yoghurt sandwich", cuisine: "Indian", minutes: 10, tile: 7,
    items: [[4, "slices of bread"], [1, "cucumber"], [4, "tbsp thick yoghurt"], [6, "mint leaves"], [1, "pinch of salt"]],
    steps: [
      "Slice the cucumber thinly and pat dry so the sandwiches stay crisp.",
      "Chop the mint and stir it into the yoghurt with the salt.",
      "Spread the mixture on the bread, layer with cucumber, close the sandwiches and cut into triangles."
    ]
  },
  {
    label: "Lemon garlic pasta", cuisine: "Italian", minutes: 20, tile: 8,
    items: [[160, "g spaghetti pasta"], [1, "lemon"], [2, "garlic cloves"], [2, "tbsp olive oil"], [0.5, "tsp black pepper"]],
    steps: [
      "Boil the spaghetti until just tender. Reserve a mug of cooking water, then drain.",
      "Finely grate the lemon zest and squeeze the juice. Slice the garlic thinly.",
      "Warm the garlic gently in the oil until fragrant. Remove from the heat before the garlic browns.",
      "Add the pasta, zest, pepper and a splash of cooking water. Toss until glossy, adding lemon juice to taste."
    ]
  },
  {
    label: "Masala oats", cuisine: "Indian", minutes: 15, tile: 9,
    items: [[1, "cup rolled oats"], [1, "tomato"], [0.5, "cup peas"], [0.5, "tsp cumin seeds"], [0.25, "tsp turmeric"], [1, "tsp oil"], [2, "cups water"]],
    steps: [
      "Dice the tomato. Heat the oil in a saucepan and toast the cumin seeds until fragrant.",
      "Add the tomato, peas and turmeric. Stir until the tomato softens.",
      "Pour in the water and bring to a simmer. Stir in the oats and cook, stirring often, until creamy and the peas are tender."
    ]
  },
  {
    label: "Avocado toast", cuisine: "Breakfast", minutes: 10, tile: 10,
    items: [[2, "slices of sourdough bread"], [1, "ripe avocado"], [2, "radishes"], [0.5, "lemon"], [1, "pinch of black pepper"]],
    steps: [
      "Toast the sourdough until crisp. Thinly slice the radishes.",
      "Scoop the avocado into a bowl and mash with a squeeze of lemon, leaving a few chunky pieces.",
      "Spread over the toast and top with radish slices and pepper. Serve straight away."
    ]
  },
  {
    label: "Mango lassi", cuisine: "Indian", minutes: 5, tile: 11,
    items: [[1, "cup diced ripe mango"], [1, "cup plain yoghurt"], [0.5, "cup cold milk"], [1, "pinch of ground cardamom"]],
    steps: [
      "Blend the diced mango until smooth.",
      "Add the yoghurt, milk and cardamom. Blend briefly until creamy.",
      "Taste and add a splash more milk if you prefer a lighter drink. Pour into glasses and serve cold."
    ]
  }
];

export const cookbook = dishes.map(({ label, cuisine, minutes, tile, items, steps }) => ({
  uri: "kitchen:" + label.toLowerCase().replaceAll(" ", "-"),
  label, cuisineType: [cuisine], totalTime: minutes, tile, items, steps, yield: 2
}));

export function formatAmount(number) {
  const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
  const eighths = Math.round(number * 8);
  const whole = Math.floor(eighths / 8);
  return (whole || "") + fractions[eighths % 8];
}

const counts = [
  ["bell pepper", "bell peppers"], ["lemon", "lemons"], ["tomato", "tomatoes"],
  ["garlic clove", "garlic cloves"], ["basil leaf", "basil leaves"], ["ripe banana", "ripe bananas"],
  ["onion", "onions"], ["roti", "rotis"], ["cucumber", "cucumbers"], ["ripe tomato", "ripe tomatoes"],
  ["spring onion", "spring onions"], ["mint leaf", "mint leaves"], ["ripe avocado", "ripe avocados"],
  ["radish", "radishes"]
];

function scaledName(name, amount) {
  const unit = counts.find(pair => pair.includes(name));
  if (unit) return unit[amount <= 1 ? 0 : 1];
  return name.replace(/^cups? /, amount <= 1 ? "cup " : "cups ")
    .replace(/^slices of /, amount <= 1 ? "slice of " : "slices of ")
    .replace(/^pinch of /, amount <= 1 ? "pinch of " : "pinches of ");
}

export function ingredientLines(recipe, servings = recipe.yield) {
  if (recipe.items) {
    return recipe.items.map(([quantity, name]) => {
      const amount = quantity * servings / recipe.yield;
      return formatAmount(amount) + " " + scaledName(name, amount);
    });
  }
  if (Array.isArray(recipe.ingredientLines)) return recipe.ingredientLines;
  if (Array.isArray(recipe.ingredients)) {
    return recipe.ingredients.map(item => typeof item === "string" ? item : item?.text).filter(Boolean);
  }
  return typeof recipe.ingredients === "string" ? recipe.ingredients.split(", ") : [];
}

function normalize(value) {
  return value.toLowerCase().replaceAll("yogurt", "yoghurt").replace(/[,\s]+/g, " ").trim();
}

export function matches(recipe, query) {
  const text = normalize([recipe.label, ...(recipe.cuisineType || []), ...ingredientLines(recipe)].join(" "));
  return normalize(query).split(" ").every(word => text.includes(word));
}

export function searchKitchen(query) {
  return cookbook.filter(recipe => matches(recipe, query)).map(recipe => ({ recipe }));
}

export function chooseRecipes(recipes, filter, order) {
  const list = recipes.filter(recipe => {
    if (filter === "Quick") return recipe.totalTime > 0 && recipe.totalTime <= 20;
    if (filter === "Breakfast") {
      return recipe.cuisineType?.includes("Breakfast") || recipe.mealType?.includes("breakfast") || recipe.label === "Masala oats";
    }
    if (filter === "Indian") return recipe.cuisineType?.some(type => type.toLowerCase() === "indian");
    if (filter === "Pasta") return /pasta|spaghetti|penne/i.test(recipe.label);
    return true;
  });
  if (order === "videos") list.sort((a, b) => Number(Boolean(b.video)) - Number(Boolean(a.video)));
  if (order === "fast") list.sort((a, b) => (a.totalTime || Infinity) - (b.totalTime || Infinity));
  if (order === "name") list.sort((a, b) => a.label.localeCompare(b.label));
  return list;
}
