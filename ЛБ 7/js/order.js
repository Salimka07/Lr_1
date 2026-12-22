// Выбор блюд, вывод состава заказа и подсчёт стоимости для пяти категорий.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const categoryLabels = {
    soup: "Суп не выбран",
    main: "Блюдо не выбрано",
    salad: "Салат или стартер не выбран",
    drink: "Напиток не выбран",
    dessert: "Десерт не выбран"
  };

  const hiddenInputIds = {
    soup: "selected-soup",
    main: "selected-main",
    salad: "selected-salad",
    drink: "selected-drink",
    dessert: "selected-dessert"
  };

  function formatPrice(price) {
    return new Intl.NumberFormat("ru-RU").format(price);
  }

  app.initOrder = function initOrder(dishes) {
    const menu = document.querySelector(".lunch-main");
    const form = document.querySelector(".order-form");
    const emptyMessage = document.getElementById("order-empty");
    const summaryCategories = document.querySelectorAll("[data-summary-category]");
    const totalBlock = document.getElementById("order-total");
    const totalValue = document.getElementById("order-total-value");
    const cartCount = document.getElementById("cart-count");
    const cartCountWord = document.getElementById("cart-count-word");
    const cartMessage = document.getElementById("cart-message");

    if (!menu || !form || !emptyMessage || !totalBlock || !totalValue) {
      return;
    }

    const selectedDishes = {
      soup: null,
      main: null,
      salad: null,
      drink: null,
      dessert: null
    };

    function updateCardStates() {
      const cards = menu.querySelectorAll(".dish-card[data-dish]");
      cards.forEach((card) => {
        const category = card.dataset.category;
        const selectedDish = selectedDishes[category];
        const isSelected = Boolean(selectedDish && selectedDish.keyword === card.dataset.dish);
        const button = card.querySelector(".add-button");

        card.classList.toggle("is-selected", isSelected);
        if (button) {
          button.classList.toggle("is-added", isSelected);
          button.textContent = isSelected ? "Выбрано" : "Добавить";
          button.setAttribute("aria-pressed", String(isSelected));
        }
      });
    }

    function updateHiddenInputs() {
      Object.entries(hiddenInputIds).forEach(([category, inputId]) => {
        const input = document.getElementById(inputId);
        const selectedDish = selectedDishes[category];
        if (input) {
          input.value = selectedDish ? selectedDish.keyword : "";
          input.disabled = !selectedDish;
        }
      });
    }

    function updateSummary() {
      const selectedItems = Object.values(selectedDishes).filter(Boolean);
      const hasSelection = selectedItems.length > 0;

      emptyMessage.hidden = hasSelection;

      summaryCategories.forEach((categoryBlock) => {
        const category = categoryBlock.dataset.summaryCategory;
        const selectedDish = selectedDishes[category];
        const value = categoryBlock.querySelector("[data-summary-value]");

        categoryBlock.hidden = !hasSelection;
        if (value) {
          value.textContent = selectedDish
            ? `${selectedDish.name} ${formatPrice(selectedDish.price)} ₽`
            : categoryLabels[category];
        }
      });

      const total = selectedItems.reduce((sum, dish) => sum + dish.price, 0);
      totalBlock.hidden = !hasSelection;
      totalValue.textContent = formatPrice(total);

      if (cartCount) {
        cartCount.textContent = String(selectedItems.length);
      }
      if (cartCountWord) {
        const count = selectedItems.length;
        cartCountWord.textContent = count === 1 ? "позиция" : count > 1 && count < 5 ? "позиции" : "позиций";
      }
      if (cartMessage) {
        cartMessage.textContent = hasSelection
          ? "Вы можете заменить блюдо в любой категории"
          : "Выберите блюда из меню";
      }

      updateHiddenInputs();
      updateCardStates();
    }

    menu.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const button = target.closest('[data-action="add-dish"]');
      if (!button) {
        return;
      }

      const card = button.closest(".dish-card[data-dish]");
      if (!card) {
        return;
      }

      const selectedDish = dishes.find((dish) => dish.keyword === card.dataset.dish);
      if (!selectedDish) {
        return;
      }

      selectedDishes[selectedDish.category] = selectedDish;
      updateSummary();
    });

    form.addEventListener("reset", () => {
      Object.keys(selectedDishes).forEach((category) => {
        selectedDishes[category] = null;
      });
      updateSummary();
    });

    updateSummary();
  };
})(window.FoodConstruct);
