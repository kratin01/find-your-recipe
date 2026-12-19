// Original, small recipes that work when the search service is offline.
const dishes = [
  ["Paneer tikka", "Indian", "200 g paneer, 1 bell pepper, 3 tbsp thick curd, 1 tsp tikka masala, lemon", "Mix the curd and spice. Toss with cubes of paneer and pepper. Sear in a lightly oiled skillet until golden on each side, then squeeze over the lemon."],
  ["Paneer tikka wraps", "Indian", "2 rotis, 150 g cooked paneer tikka, 1 cucumber, 2 tbsp mint chutney", "Warm the rotis and spread with chutney. Add the hot paneer and thinly sliced cucumber, fold in the ends and roll up."],
  ["Tomato basil pasta", "Italian", "160 g pasta, 3 tomatoes, 2 garlic cloves, 1 tbsp olive oil, fresh basil", "Cook the pasta until just tender, saving a cup of its water. Soften chopped garlic and tomatoes in the oil. Toss with the pasta, a splash of cooking water and torn basil."],
  ["Lemon garlic pasta", "Italian", "160 g spaghetti, 1 lemon, 2 garlic cloves, 2 tbsp olive oil, black pepper", "Boil the spaghetti and save some cooking water. Gently warm the sliced garlic in oil. Off the heat, toss in the pasta with lemon zest, juice, pepper and a splash of the water."],
  ["Vegetable fried rice", "Chinese inspired", "2 cups freshly cooked rice, 1 cup chopped carrots and peas, 2 spring onions, soy sauce, oil", "Stir-fry the vegetables in hot oil until tender. Add the rice and soy sauce and toss until steaming. Finish with sliced spring onions."],
  ["Chana masala", "Indian", "2 cups cooked chickpeas, 2 tomatoes, 1 onion, 1 tsp garam masala, oil", "Soften the chopped onion in oil. Add diced tomatoes and spices and cook down. Stir in chickpeas and half a cup of water, then simmer for 10 minutes."],
  ["Masala oats", "Indian", "1 cup rolled oats, 1 chopped tomato, half a cup of peas, cumin, turmeric, oil", "Toast the cumin in oil. Add tomato, peas and a pinch of turmeric. Pour in 2 cups of water and stir in the oats. Simmer until creamy."],
  ["Cucumber yoghurt sandwich", "Indian", "4 slices of bread, 1 cucumber, 4 tbsp thick yoghurt, mint, salt", "Pat the cucumber slices dry. Mix chopped mint and salt into the yoghurt. Spread on the bread, layer with cucumber and close the sandwiches."],
  ["Banana pancakes", "Breakfast", "1 ripe banana, 1 cup flour, 1 tsp baking powder, ¾ cup milk, butter", "Mash the banana. Stir in milk, flour and baking powder. Spoon small rounds onto a buttered pan over medium heat. Flip when bubbly and cook until the centres are set."],
  ["Tomato soup", "Soup", "5 ripe tomatoes, 1 onion, 1 cup vegetable stock, 1 tbsp butter, black pepper", "Soften the chopped onion in butter. Add chopped tomatoes and stock. Simmer until soft, then take off the heat, purée with a stick blender and season with pepper."]
].map(([label, cuisine, ingredients, method]) => ({
  recipe: {
    uri: "kitchen:" + label.toLowerCase().replaceAll(" ", "-"),
    label, cuisineType: [cuisine], yield: 2, ingredients, method
  }
}));

export function searchKitchen(query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return dishes.filter(({ recipe }) => {
    const text = [recipe.label, recipe.cuisineType[0], recipe.ingredients].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
}
