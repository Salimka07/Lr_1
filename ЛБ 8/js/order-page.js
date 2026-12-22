// Страница оформления заказа: загрузка выбранных ID, удаление, сумма и POST /orders.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const STORAGE_KEY = "foodConstructSelectedDishIds";
  const categoryOrder = ["soup", "main", "salad", "drink", "dessert"];
  const emptyLabels = {
    soup: "Не выбран",
    main: "Не выбрано",
    salad: "Не выбран",
    drink: "Не выбран",
    dessert: "Не выбран"
  };

  function formatPrice(price) {
    return new Intl.NumberFormat("ru-RU").format(price);
  }

  function readSelectedIds() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(stored)) {
        return [];
      }
      return [...new Set(stored.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
    } catch (error) {
      console.warn("Не удалось прочитать корзину из localStorage.", error);
      return [];
    }
  }

  function saveSelectedIds(selectedDishes) {
    const ids = categoryOrder
      .map((category) => selectedDishes[category])
      .filter(Boolean)
      .map((dish) => Number(dish.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function showNotice(message, type = "error") {
    const status = document.getElementById("checkout-status");
    if (!status) {
      window.alert(message);
      return;
    }
    status.hidden = false;
    status.className = `checkout-status ${type}`;
    status.textContent = message;
  }

  function getSelectedFlags(selectedDishes) {
    return Object.fromEntries(
      categoryOrder.map((category) => [category, Boolean(selectedDishes[category])])
    );
  }

  function getFallbackImage(category, index) {
    const images = {
      soup: ["soup-pumpkin.jpg", "soup-borscht.jpg", "soup-chicken-noodle.jpg", "soup-ukha.jpg", "soup-carrot-cream.jpg", "soup-seafood-tomato.jpg"],
      main: ["main-teriyaki.jpg", "main-salmon.jpg", "main-cutlet.jpg", "main-cod.jpg", "main-mushroom-stroganoff.jpg", "main-ratatouille.jpg"],
      salad: ["salad-greek.jpg", "salad-caprese.jpg", "salad-tuna.jpg", "salad-chicken.jpg", "salad-avocado.jpg", "salad-beet.jpg"],
      drink: ["drink-berry-mors.jpg", "drink-lemonade.jpg", "drink-orange-juice.jpg", "drink-cappuccino.jpg", "drink-black-tea.jpg", "drink-hot-berry-tea.jpg"],
      dessert: ["dessert-cheesecake.jpg", "dessert-macarons.jpg", "dessert-napoleon.jpg", "dessert-panna-cotta.jpg", "dessert-strudel.jpg", "dessert-truffles.jpg"]
    };
    const list = images[category] || [];
    return list.length ? `./assets/dishes/${list[index % list.length]}` : "./assets/favicon.svg";
  }

  function createOrderCard(dish, index) {
    const card = document.createElement("article");
    card.className = "dish-card order-dish-card";
    card.dataset.dishId = String(dish.id);
    card.dataset.category = dish.category;

    const image = document.createElement("img");
    image.src = new URL(dish.image, app.apiBaseUrl).href;
    image.alt = dish.name;
    image.width = 800;
    image.height = 800;
    image.loading = "lazy";
    image.addEventListener("error", function handleImageError() {
      image.removeEventListener("error", handleImageError);
      image.src = getFallbackImage(dish.category, index);
    });

    const price = document.createElement("p");
    price.className = "dish-price";
    price.textContent = `${formatPrice(dish.price)} ₽`;

    const name = document.createElement("p");
    name.className = "dish-name";
    name.textContent = dish.name;

    const count = document.createElement("p");
    count.className = "dish-weight";
    count.textContent = dish.count;

    const button = document.createElement("button");
    button.className = "remove-button";
    button.type = "button";
    button.dataset.action = "remove-dish";
    button.textContent = "Удалить";
    button.setAttribute("aria-label", `Удалить: ${dish.name}`);

    card.append(image, price, name, count, button);
    return card;
  }

  function setCurrentTimeConstraints(timeInput) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const nextFiveMinutes = Math.ceil(currentMinutes / 5) * 5;
    const minMinutes = Math.max(7 * 60, nextFiveMinutes);
    const maxMinutes = 23 * 60;

    timeInput.min = `${String(Math.floor(minMinutes / 60)).padStart(2, "0")}:${String(minMinutes % 60).padStart(2, "0")}`;
    timeInput.max = "23:00";
    timeInput.step = "300";

    return minMinutes <= maxMinutes;
  }

  function timeIsValid(value, timeInput) {
    if (!value) {
      return false;
    }

    const parts = value.split(":").map(Number);
    if (parts.length !== 2 || parts.some((part) => !Number.isFinite(part))) {
      return false;
    }

    const minutes = parts[0] * 60 + parts[1];
    const min = timeInput.min.split(":").map(Number);
    const minMinutes = min[0] * 60 + min[1];

    return minutes >= minMinutes &&
      minutes <= 23 * 60 &&
      parts[1] % 5 === 0;
  }

  function initPage(dishes) {
    const list = document.getElementById("order-dishes-list");
    const emptyState = document.getElementById("order-empty-state");
    const form = document.getElementById("checkout-form");
    const timeField = document.getElementById("delivery-time-field");
    const timeInput = document.getElementById("delivery-time");
    const byTimeRadio = document.getElementById("delivery-by-time");
    const submitButton = document.getElementById("submit-order");
    const loadStatus = document.getElementById("order-load-status");

    if (!list || !emptyState || !form || !timeField || !timeInput) {
      return;
    }

    const selectedIds = new Set(readSelectedIds());
    const selectedDishes = {
      soup: null,
      main: null,
      salad: null,
      drink: null,
      dessert: null
    };

    dishes.forEach((dish) => {
      if (selectedIds.has(dish.id)) {
        selectedDishes[dish.category] = dish;
      }
    });

    saveSelectedIds(selectedDishes);

    function updateSummary() {
      let total = 0;

      categoryOrder.forEach((category) => {
        const dish = selectedDishes[category];
        const nameElement = document.querySelector(`[data-order-line="${category}"]`);
        const priceElement = document.querySelector(`[data-order-price="${category}"]`);

        if (nameElement) {
          nameElement.textContent = dish ? dish.name : emptyLabels[category];
        }
        if (priceElement) {
          priceElement.textContent = dish ? `${formatPrice(dish.price)} ₽` : "—";
        }
        if (dish) {
          total += dish.price;
        }
      });

      const totalElement = document.getElementById("checkout-summary-total");
      if (totalElement) {
        totalElement.textContent = formatPrice(total);
      }

      return total;
    }

    function renderSelectedDishes() {
      list.replaceChildren();
      const chosen = categoryOrder
        .map((category) => selectedDishes[category])
        .filter(Boolean);

      emptyState.hidden = chosen.length > 0;
      list.hidden = chosen.length === 0;

      chosen.forEach((dish, index) => {
        list.append(createOrderCard(dish, index));
      });

      updateSummary();
      saveSelectedIds(selectedDishes);
    }

    list.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const button = target.closest('[data-action="remove-dish"]');
      if (!button) {
        return;
      }

      const card = button.closest(".order-dish-card");
      if (!card) {
        return;
      }

      const dishId = Number(card.dataset.dishId);
      const category = card.dataset.category;

      if (selectedDishes[category] && selectedDishes[category].id === dishId) {
        selectedDishes[category] = null;
      }

      renderSelectedDishes();
    });

    function updateTimeField() {
      const byTime = byTimeRadio.checked;
      timeField.hidden = !byTime;
      timeInput.required = byTime;
      timeInput.disabled = !byTime;
      if (byTime) {
        setCurrentTimeConstraints(timeInput);
      }
    }

    form.querySelectorAll('input[name="delivery_type"]').forEach((radio) => {
      radio.addEventListener("change", updateTimeField);
    });

    form.addEventListener("reset", () => {
      window.setTimeout(updateTimeField, 0);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const selectedFlags = getSelectedFlags(selectedDishes);
      const comboMessage = app.getLunchNotificationMessage(selectedFlags);

      if (comboMessage) {
        showNotice(comboMessage, "error");
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (byTimeRadio.checked) {
        setCurrentTimeConstraints(timeInput);
        if (!timeIsValid(timeInput.value, timeInput)) {
          showNotice("Укажите время доставки с 07:00 до 23:00, с шагом 5 минут и не раньше текущего времени.", "error");
          timeInput.focus();
          return;
        }
      }

      try {
        app.getApiKey();
      } catch (error) {
        showNotice(error.message, "error");
        return;
      }

      const payload = {
        full_name: form.elements.full_name.value.trim(),
        email: form.elements.email.value.trim(),
        subscribe: form.elements.subscribe.checked ? 1 : 0,
        phone: form.elements.phone.value.trim(),
        delivery_address: form.elements.delivery_address.value.trim(),
        delivery_type: form.elements.delivery_type.value,
        comment: form.elements.comment.value.trim()
      };

      if (byTimeRadio.checked) {
        payload.delivery_time = timeInput.value;
      }

      if (selectedDishes.soup) {
        payload.soup_id = selectedDishes.soup.id;
      }
      if (selectedDishes.main) {
        payload.main_course_id = selectedDishes.main.id;
      }
      if (selectedDishes.salad) {
        payload.salad_id = selectedDishes.salad.id;
      }
      if (selectedDishes.drink) {
        payload.drink_id = selectedDishes.drink.id;
      }
      if (selectedDishes.dessert) {
        payload.dessert_id = selectedDishes.dessert.id;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Отправляем…";

      try {
        const response = await fetch(app.getApiUrl("orders", true), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });

        const responseData = await response.json().catch(() => ({}));

        if (!response.ok || responseData.error) {
          throw new Error(responseData.error || `Сервер вернул ошибку HTTP ${response.status}.`);
        }

        localStorage.removeItem(STORAGE_KEY);
        categoryOrder.forEach((category) => {
          selectedDishes[category] = null;
        });

        renderSelectedDishes();
        form.reset();
        updateTimeField();

        const orderNumber = responseData.id ? ` Номер заказа: ${responseData.id}.` : "";
        showNotice(`Заказ успешно оформлен!${orderNumber} Данные корзины удалены.`, "success");
      } catch (error) {
        console.error("Ошибка оформления заказа:", error);
        showNotice(`Не удалось оформить заказ. ${error.message} Ваш выбор сохранён, можно попробовать ещё раз.`, "error");
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Отправить заказ <span aria-hidden="true">↗</span>';
      }
    });

    renderSelectedDishes();
    updateTimeField();

    if (loadStatus) {
      loadStatus.hidden = true;
      loadStatus.replaceChildren();
    }
  }

  async function startOrderPage() {
    const status = document.getElementById("order-load-status");

    try {
      if (window.location.protocol === "file:") {
        throw new Error("Откройте сайт через start-local.bat или Live Server.");
      }

      const dishes = await app.loadDishes();
      app.dishes = dishes;
      initPage(dishes);
    } catch (error) {
      console.error("Ошибка загрузки заказа:", error);
      if (status) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = `Не удалось загрузить данные заказа. ${error.message}`;
      }
    }
  }

  startOrderPage();
})(window.FoodConstruct);
