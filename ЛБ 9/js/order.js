// Выбор блюд, сохранение только ID в localStorage и sticky-панель оформления.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const STORAGE_KEY = "foodConstructSelectedDishIds";

  function readSelectedIds() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(stored)) {
        return [];
      }
      return [...new Set(stored.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
    } catch (error) {
      console.warn("Не удалось прочитать выбранные ID из localStorage.", error);
      return [];
    }
  }

  function saveSelectedIds(dishesByCategory) {
    const ids = Object.values(dishesByCategory)
      .filter(Boolean)
      .map((dish) => Number(dish.id))
      .filter((id) => Number.isInteger(id) && id > 0);

    // В localStorage сохраняются только числовые идентификаторы блюд.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function formatPrice(price) {
    return new Intl.NumberFormat("ru-RU").format(price);
  }

  function getSelectedFlags(selectedDishes) {
    return Object.fromEntries(
      Object.entries(selectedDishes).map(([category, dish]) => [category, Boolean(dish)])
    );
  }

  function getCartCountWord(count) {
    if (count === 1) {
      return "блюдо";
    }
    if (count > 1 && count < 5) {
      return "блюда";
    }
    return "блюд";
  }

  app.storageKey = STORAGE_KEY;
  app.readSelectedIds = readSelectedIds;

  app.initOrder = function initOrder(dishes) {
    const menu = document.querySelector(".lunch-main");
    const checkoutPanel = document.getElementById("checkout-panel");

    if (!menu || !checkoutPanel) {
      return;
    }

    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("checkout-total");
    const checkoutLink = document.getElementById("checkout-link");
    const checkoutHint = document.getElementById("checkout-hint");
    const cartMessage = document.getElementById("cart-message");

    const selectedDishes = {
      soup: null,
      main: null,
      salad: null,
      drink: null,
      dessert: null
    };

    const selectedIds = new Set(readSelectedIds());

    dishes.forEach((dish) => {
      if (selectedIds.has(dish.id)) {
        selectedDishes[dish.category] = dish;
      }
    });

    saveSelectedIds(selectedDishes);

    function updateCardStates() {
      menu.querySelectorAll(".dish-card[data-dish]").forEach((card) => {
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

    function updateCheckoutPanel() {
      const selectedItems = Object.values(selectedDishes).filter(Boolean);
      const count = selectedItems.length;
      const total = selectedItems.reduce((sum, dish) => sum + dish.price, 0);
      const hasSelection = count > 0;
      const isValid = app.isValidLunchCombination(getSelectedFlags(selectedDishes));

      checkoutPanel.hidden = !hasSelection;

      if (cartCount) {
        cartCount.textContent = `${count} ${getCartCountWord(count)}`;
      }
      if (cartTotal) {
        cartTotal.textContent = `${formatPrice(total)} ₽`;
      }
      if (cartMessage) {
        cartMessage.textContent = hasSelection
          ? "Выбранные блюда сохранены"
          : "Выберите блюда из меню";
      }
      if (checkoutLink) {
        checkoutLink.classList.toggle("is-disabled", !isValid);
        checkoutLink.setAttribute("aria-disabled", String(!isValid));
        checkoutLink.tabIndex = isValid ? 0 : -1;
      }
      if (checkoutHint) {
        checkoutHint.textContent = isValid
          ? "Состав ланча подходит для оформления"
          : "Добавьте необходимые блюда, чтобы перейти к оформлению";
      }

      saveSelectedIds(selectedDishes);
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

      // В каждой категории может быть выбрано только одно блюдо.
      selectedDishes[selectedDish.category] = selectedDish;
      updateCheckoutPanel();
    });

    if (checkoutLink) {
      checkoutLink.addEventListener("click", (event) => {
        if (checkoutLink.getAttribute("aria-disabled") === "true") {
          event.preventDefault();
        }
      });
    }

    updateCheckoutPanel();
  };
})(window.FoodConstruct);
