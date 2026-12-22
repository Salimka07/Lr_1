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

  const fallbackImages = {
    soup: [
      "soup-pumpkin.jpg",
      "soup-borscht.jpg",
      "soup-chicken-noodle.jpg",
      "soup-ukha.jpg",
      "soup-carrot-cream.jpg",
      "soup-seafood-tomato.jpg"
    ],
    main: [
      "main-teriyaki.jpg",
      "main-salmon.jpg",
      "main-cutlet.jpg",
      "main-cod.jpg",
      "main-mushroom-stroganoff.jpg",
      "main-ratatouille.jpg"
    ],
    salad: [
      "salad-greek.jpg",
      "salad-caprese.jpg",
      "salad-tuna.jpg",
      "salad-chicken.jpg",
      "salad-avocado.jpg",
      "salad-beet.jpg"
    ],
    drink: [
      "drink-berry-mors.jpg",
      "drink-lemonade.jpg",
      "drink-orange-juice.jpg",
      "drink-cappuccino.jpg",
      "drink-black-tea.jpg",
      "drink-hot-berry-tea.jpg"
    ],
    dessert: [
      "dessert-cheesecake.jpg",
      "dessert-macarons.jpg",
      "dessert-napoleon.jpg",
      "dessert-panna-cotta.jpg",
      "dessert-strudel.jpg",
      "dessert-truffles.jpg"
    ]
  };

  function getDishImageUrl(imagePath) {
    return new URL(imagePath, app.apiBaseUrl).href;
  }

  function getFallbackImage(category, index) {
    const images = fallbackImages[category] || [];
    if (images.length === 0) {
      return "./assets/favicon.svg";
    }
    return `./assets/dishes/${images[index % images.length]}`;
  }

  function addImageFallback(image, fallbackUrl) {
    image.addEventListener("error", function handleImageError() {
      image.removeEventListener("error", handleImageError);
      image.src = fallbackUrl;
    });
  }

  function createDishCard(dish, index) {
    const card = document.createElement("article");
    card.className = "dish-card";
    card.dataset.dish = dish.keyword;
    card.dataset.dishId = String(dish.id);
    card.dataset.category = dish.category;
    card.dataset.kind = dish.kind;

    const image = document.createElement("img");
    const fallbackUrl = getFallbackImage(dish.category, index);
    addImageFallback(image, fallbackUrl);
    image.src = getDishImageUrl(dish.image);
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

  app.renderLunchPreviews = function renderLunchPreviews(dishes) {
    const previewImages = document.querySelectorAll("[data-preview-category]");

    previewImages.forEach((image) => {
      const category = image.dataset.previewCategory;
      const categoryDishes = dishes.filter((dish) => dish.category === category);

      if (categoryDishes.length === 0) {
        return;
      }

      const fallbackUrl = image.dataset.fallbackSrc || image.getAttribute("src");
      image.dataset.fallbackSrc = fallbackUrl;

      const requestedIndex = Number(image.dataset.previewIndex) || 0;
      const dish = categoryDishes[requestedIndex % categoryDishes.length];

      addImageFallback(image, fallbackUrl);
      image.src = getDishImageUrl(dish.image);
      image.alt = dish.name;
      image.hidden = false;
    });
  };

  app.renderDishes = function renderDishes(dishes) {
    Object.entries(categoryContainers).forEach(([category, containerId]) => {
      const container = document.getElementById(containerId);
      if (!container) {
        return;
      }

      container.replaceChildren();

      const sortedDishes = dishes
        .filter((dish) => dish.category === category)
        .sort((firstDish, secondDish) => firstDish.name.localeCompare(secondDish.name, "ru"));

      sortedDishes.forEach((dish, index) => {
        container.append(createDishCard(dish, index));
      });
    });
  };
})(window.FoodConstruct);
