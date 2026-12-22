/* <!-- ========== IDF-GEM - 22-12-26-25B ========= --> */
/* FoodWise starter content.
   Health information below is deliberately brief placeholder copy.
   Verify every health statement against current authoritative sources before publication. */
(function () {
  const STORAGE_KEY = "foodwise_ingredients_data_v1";

  const DEFAULT_INGREDIENTS = [
    // Keep all 8 items from your ingredients.js here (turmeric, green-tea, honey, ginger, garlic, oats, dark-chocolate, almonds)
  ];

  function loadIngredients() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn("FoodWise ingredients storage read failed:", err);
    }
    return DEFAULT_INGREDIENTS;
  }

  window.FOODWISE_INGREDIENTS_KEY = STORAGE_KEY;
  window.FOODWISE_INGREDIENTS_DEFAULT = DEFAULT_INGREDIENTS;
  window.FOODWISE_INGREDIENTS = loadIngredients();
  window.getFoodWiseIngredients = loadIngredients;
})();
/* <!-- ========== IDF-GEM - 22-12-26-25B ========= --> */
