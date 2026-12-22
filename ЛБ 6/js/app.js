// Запуск динамического меню, фильтров и формы заказа.
(function () {
  const foodConstruct = window.FoodConstruct;

  if (
    !foodConstruct ||
    !Array.isArray(foodConstruct.dishes) ||
    typeof foodConstruct.renderDishes !== "function" ||
    typeof foodConstruct.initFilters !== "function" ||
    typeof foodConstruct.initOrder !== "function"
  ) {
    const intro = document.querySelector(".lunch-intro");
    if (intro) {
      const message = document.createElement("p");
      message.className = "noscript-message";
      message.textContent = "Не удалось загрузить меню. Проверьте, что папки js и assets находятся рядом с файлом lunch.html.";
      intro.append(message);
    }
    console.error("Food Construct: не удалось загрузить все JavaScript-файлы меню.");
    return;
  }

  foodConstruct.renderDishes(foodConstruct.dishes);
  foodConstruct.initFilters();
  foodConstruct.initOrder(foodConstruct.dishes);
})();
