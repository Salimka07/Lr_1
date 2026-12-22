// Динамическое создание карточек всех пяти категорий через DOM.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const categoryContainers = {
    soup: "soup-list",
    main: "main-list",
    salad: "salad-list",
    drink: "drink-list",
    dessert: "dessert-list"
  };

  function createDishCard(dish) {
    const card = document.createElement("article");
    card.className = "dish-card";
    card.dataset.dish = dish.keyword;
    card.dataset.category = dish.category;
    card.dataset.kind = dish.kind;

    const image = document.createElement("img");
    image.src = `./${dish.image}`;
    image.alt = dish.name;
    image.width = 800;
    image.height = 800;
    image.loading = "lazy";

    const price = document.createElement("p");
    price.className = "dish-price";
    price.textContent = `${dish.price} ₽`;

    const name = document.createElement("p");
    name.className = "dish-name";
    name.textContent = dish.name;

    const count = document.createElement("p");
    count.className = "dish-weight";
    count.textContent = dish.count;

    const button = document.createElement("button");
    button.className = "add-button";
    button.type = "button";
    button.dataset.action = "add-dish";
    button.textContent = "Добавить";
    button.setAttribute("aria-label", `Добавить: ${dish.name}`);
    button.setAttribute("aria-pressed", "false");

    card.append(image, price, name, count, button);
    return card;
  }

  app.renderDishes = function renderDishes(dishes) {
    Object.entries(categoryContainers).forEach(([category, containerId]) => {
      const container = document.getElementById(containerId);
      if (!container) {
        return;
      }

      const sortedDishes = dishes
        .filter((dish) => dish.category === category)
        .sort((firstDish, secondDish) => firstDish.name.localeCompare(secondDish.name, "ru"));

      sortedDishes.forEach((dish) => {
        container.append(createDishCard(dish));
      });
    });
  };
})(window.FoodConstruct);
