// Проверка состава ланча и динамические уведомления перед отправкой формы.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const validLunchCombinations = [
    ["soup", "main", "salad", "drink"],
    ["soup", "main", "drink"],
    ["soup", "salad", "drink"],
    ["main", "salad", "drink"],
    ["main", "drink"]
  ];

  const fieldNames = {
    soup: "soup",
    main: "main_dish",
    salad: "salad",
    drink: "drink",
    dessert: "dessert"
  };

  function getSelectedCategories(form) {
    return Object.fromEntries(
      Object.entries(fieldNames).map(([category, fieldName]) => {
        const field = form.elements.namedItem(fieldName);
        return [category, Boolean(field && field.value.trim())];
      })
    );
  }

  function getNotificationMessage(selected) {
    const categories = Object.keys(selected);
    const hasAnySelection = categories.some((category) => selected[category]);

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
      .filter((category) => selected[category]);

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

  function showNotification(message, returnFocusElement) {
    const oldOverlay = document.querySelector(".order-notification-overlay");
    if (oldOverlay) {
      oldOverlay.remove();
    }

    const overlay = document.createElement("div");
    overlay.className = "order-notification-overlay";

    const dialog = document.createElement("section");
    dialog.className = "order-notification";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "order-notification-message");

    const messageElement = document.createElement("p");
    messageElement.className = "order-notification-message";
    messageElement.id = "order-notification-message";
    messageElement.textContent = message;

    const button = document.createElement("button");
    button.className = "order-notification-button";
    button.type = "button";
    button.textContent = "Окей 👌";

    function closeNotification() {
      document.removeEventListener("keydown", handleKeydown);
      overlay.remove();
      if (returnFocusElement) {
        returnFocusElement.focus();
      }
    }

    function handleKeydown(event) {
      if (event.key === "Escape") {
        closeNotification();
      }
    }

    button.addEventListener("click", closeNotification);
    dialog.append(messageElement, button);
    overlay.append(dialog);
    document.body.append(overlay);

    document.addEventListener("keydown", handleKeydown);
    button.focus();
  }

  function initValidation() {
    const form = document.querySelector(".order-form");
    if (!form) {
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", (event) => {
      const selected = getSelectedCategories(form);
      const message = getNotificationMessage(selected);

      if (message) {
        event.preventDefault();
        showNotification(message, submitButton);
        return;
      }

      // novalidate allows the lunch-combination message to appear first.
      // If the combination is correct, keep the browser's required-field checks.
      if (!form.checkValidity()) {
        event.preventDefault();
        form.reportValidity();
      }
    });
  }

  app.getLunchNotificationMessage = getNotificationMessage;
  app.initValidation = initValidation;
})(window.FoodConstruct);

window.FoodConstruct.initValidation();
