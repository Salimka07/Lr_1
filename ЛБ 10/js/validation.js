// Общая проверка допустимых сочетаний ланча для меню и оформления заказа.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const validLunchCombinations = [
    ["soup", "main", "salad", "drink"],
    ["soup", "main", "drink"],
    ["soup", "salad", "drink"],
    ["main", "salad", "drink"],
    ["main", "drink"]
  ];

  function getLunchNotificationMessage(selected) {
    const hasAnySelection = Object.values(selected).some(Boolean);

    if (!hasAnySelection) {
      return "Ничего не выбрано. Выберите блюда для заказа";
    }

    if (selected.soup && !selected.main && !selected.salad) {
      return "Выберите главное блюдо/салат/стартер";
    }

    if (selected.salad && !selected.soup && !selected.main) {
      return "Выберите суп или главное блюдо";
    }

    if (
      (selected.drink || selected.dessert) &&
      !selected.soup &&
      !selected.main &&
      !selected.salad
    ) {
      return "Выберите главное блюдо";
    }

    const selectedCoreCategories = ["soup", "main", "salad", "drink"]
      .filter((category) => Boolean(selected[category]));

    const isValidCombination = validLunchCombinations.some((combination) => (
      combination.length === selectedCoreCategories.length &&
      combination.every((category) => selectedCoreCategories.includes(category))
    ));

    if (isValidCombination) {
      return "";
    }

    if (!selected.drink) {
      return "Выберите напиток";
    }

    if (!selected.main && !selected.soup && !selected.salad) {
      return "Выберите главное блюдо";
    }

    if (selected.soup && !selected.main && !selected.salad) {
      return "Выберите главное блюдо/салат/стартер";
    }

    if (selected.salad && !selected.soup && !selected.main) {
      return "Выберите суп или главное блюдо";
    }

    return "Выберите напиток";
  }

  app.getLunchNotificationMessage = getLunchNotificationMessage;
  app.isValidLunchCombination = function isValidLunchCombination(selected) {
    return getLunchNotificationMessage(selected) === "";
  };
})(window.FoodConstruct);
