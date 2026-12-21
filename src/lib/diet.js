import { ingredientLines } from "./kitchen.js";

export const diets = { all: "All diets", veg: "Veg", "non-veg": "Non-veg" };

// TheMealDB's Vegetarian category includes egg dishes. Use the ingredient list too.
const animal = [
  /\b(?:eggs?|yolks?|eggwhites?|eggnog|omelett?e?s?|meringues?|gelatine?|lard|tallow|suet|isinglass)\b/i,
  /\b(?:meats?|mincemeat|meatballs?|beef|veal|steaks?|brisket|oxtail|pork|bacon|pancetta|ham|prosciutto|salami|chorizo|pepperoni|sausages?|frankfurters?|lamb|mutton|goat|venison|rabbit|liver|tripe|offal|game|bone marrow|kielbasa|morcilla|jam[oó]n|chuck roast|kabanos|hind shank|shanks?|pigs?|frogs? legs|black pudding|lardons?|sirloin|tenderloin)\b/i,
  /\b(?:chickens?|hen|poultry|turkey|duck|goose|quail|pheasant|pigeon)\b/i,
  /\b(?:seafood|shellfish|fish|salmon|tuna|sardines?|anchov(?:y|ies)|cod|haddock|trout|tilapia|herring|mackerel|halibut|hake|sea bass|carp|snapper|pollock|sole|pomfret|barramundi|codfish|pilchards?|conchs?|bonito|roe|caviar|\w+fish)\b/i,
  /\b(?:prawns?|shrimps?|crabs?|lobsters?|scallops?|mussels?|oysters?|clams?|squid|calamari|octopus|surimi|belacan)\b/i,
];

function normalize(value) {
  return value.toLowerCase().replace(/[-_]/g, " ").replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/\b(?:goat(?:'s|s)? (?:milk|cheese|yogh?urt)|egg plants?|oyster mushrooms?|beefsteak tomato(?:es)?|chicken of the woods|cream of tartar|egg (?:free|replacer)|(?:vegetable|veggie|vegan) (?:broth|stock)|(?:vegan|vegetarian|plant based|mock) (?:fish sauce|oyster sauce|sausages?|chicken|beef|bacon|meat|eggs?))\b/g, " ");
}

export function recipeDiet(recipe) {
  if (recipe.summary) return "unknown";
  const lines = ingredientLines(recipe);
  const category = recipe.category || "";
  const ingredients = normalize(lines.join(" | "));
  const text = [category, normalize(recipe.label || ""), ingredients].join(" | ");
  if (animal.some(pattern => pattern.test(text))) return "non-veg";
  if (!lines.some(line => line.trim())) return "unknown";
  if (/\b(?:broth|stock|bouillon|worcestershire|mayonnaise|mayo|shortening|rennet|dashi|dripping|gravy|marshmallows?|custard|parmesan|parmigiano|pecorino)\b/i.test(ingredients)) return "unknown";
  return "veg";
}
