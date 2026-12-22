// История заказов: просмотр, редактирование и удаление через API Food Construct.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const listElement = document.getElementById("orders-list");
  const emptyElement = document.getElementById("orders-empty");
  const countElement = document.getElementById("orders-count");
  const statusElement = document.getElementById("orders-load-status");
  const modalRoot = document.getElementById("orders-modal-root");
  const toastRegion = document.getElementById("orders-toast-region");

  let dishes = [];
  let orders = [];
  let dishById = new Map();
  let activeModal = null;

  const dishFields = [
    ["soup_id", "Суп"],
    ["main_course_id", "Главное блюдо"],
    ["salad_id", "Салат или стартер"],
    ["drink_id", "Напиток"],
    ["dessert_id", "Десерт"]
  ];

  function formatPrice(value) {
    return new Intl.NumberFormat("ru-RU").format(Number(value) || 0);
  }

  function formatDate(value) {
    if (!value) return "Дата не указана";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function deliveryLabel(order) {
    if (order.delivery_type === "by_time" && order.delivery_time) {
      return `К ${order.delivery_time}`;
    }
    return "Как можно скорее (с 7:00 до 23:00)";
  }

  function selectedDishes(order) {
    return dishFields
      .map(([field, label]) => {
        const id = Number(order[field]);
        if (!id) return null;
        const dish = dishById.get(id);
        return {
          field,
          label,
          id,
          name: dish ? dish.name : `Блюдо #${id}`,
          price: dish ? Number(dish.price) || 0 : 0,
          count: dish ? dish.count : ""
        };
      })
      .filter(Boolean);
  }

  function orderTotal(order) {
    return selectedDishes(order).reduce((sum, item) => sum + item.price, 0);
  }

  async function requestJson(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok || (data && data.error)) {
      throw new Error((data && data.error) || `Ошибка сервера: HTTP ${response.status}.`);
    }
    return data;
  }

  function setLoading(message, isError = false) {
    statusElement.hidden = false;
    statusElement.classList.toggle("is-error", isError);
    statusElement.textContent = message;
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `orders-toast ${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    toastRegion.replaceChildren(toast);

    window.setTimeout(() => {
      if (toast.parentNode === toastRegion) {
        toast.remove();
      }
    }, 5000);
  }

  function createTextElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function createOrderCard(order, index) {
    const card = document.createElement("article");
    card.className = "history-order-card";
    card.dataset.orderId = String(order.id);

    const top = document.createElement("div");
    top.className = "history-order-top";

    const numberGroup = document.createElement("div");
    numberGroup.className = "history-order-number-group";
    numberGroup.append(
      createTextElement("span", "history-order-number", `Заказ ${index + 1}`),
      createTextElement("span", "history-order-id", `ID ${order.id}`)
    );

    const date = createTextElement("time", "history-order-date", formatDate(order.created_at));
    if (order.created_at) date.dateTime = order.created_at;
    top.append(numberGroup, date);

    const composition = document.createElement("div");
    composition.className = "history-order-composition";
    composition.append(createTextElement("span", "history-meta-label", "Состав заказа"));
    composition.append(createTextElement(
      "p",
      "history-order-dishes",
      selectedDishes(order).map((item) => item.name).join(", ") || "Состав не указан"
    ));

    const bottom = document.createElement("div");
    bottom.className = "history-order-bottom";

    const summary = document.createElement("div");
    summary.className = "history-order-summary";

    const total = document.createElement("div");
    total.className = "history-summary-item";
    total.append(
      createTextElement("span", "history-meta-label", "Стоимость"),
      createTextElement("strong", "history-order-total", `${formatPrice(orderTotal(order))} ₽`)
    );

    const delivery = document.createElement("div");
    delivery.className = "history-summary-item";
    delivery.append(
      createTextElement("span", "history-meta-label", "Доставка"),
      createTextElement("strong", "history-order-delivery", deliveryLabel(order))
    );

    summary.append(total, delivery);

    const actions = document.createElement("div");
    actions.className = "history-order-actions";
    actions.append(
      createActionButton("Подробнее", "details", order.id, "button-secondary"),
      createActionButton("Редактирование", "edit", order.id, "button-secondary"),
      createActionButton("Удаление", "delete", order.id, "button-danger")
    );

    bottom.append(summary, actions);
    card.append(top, composition, bottom);
    return card;
  }

  function createActionButton(label, action, id, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `history-action-button ${className}`;
    button.dataset.action = action;
    button.dataset.orderId = String(id);
    button.textContent = label;
    return button;
  }

  function renderOrders() {
    listElement.replaceChildren();

    orders.sort((a, b) => {
      const dateA = new Date(a.created_at || 0).getTime() || 0;
      const dateB = new Date(b.created_at || 0).getTime() || 0;
      return dateB - dateA;
    });

    countElement.textContent = `Заказов: ${orders.length}`;
    emptyElement.hidden = orders.length !== 0;
    listElement.hidden = orders.length === 0;

    orders.forEach((order, index) => {
      listElement.append(createOrderCard(order, index));
    });
  }

  async function loadOrders(showLoading = true) {
    if (showLoading) setLoading("Загружаем историю заказов…");

    try {
      const [loadedDishes, loadedOrders] = await Promise.all([
        app.loadDishes(),
        requestJson(app.getApiUrl("orders", true))
      ]);

      if (!Array.isArray(loadedOrders)) {
        throw new TypeError("Сервер вернул историю заказов в неожиданном формате.");
      }

      dishes = loadedDishes;
      dishById = new Map(dishes.map((dish) => [Number(dish.id), dish]));
      orders = loadedOrders;
      renderOrders();
      statusElement.hidden = true;
      statusElement.textContent = "";
    } catch (error) {
      console.error("Не удалось загрузить историю заказов:", error);
      setLoading(`Не удалось загрузить историю заказов. ${error.message}`, true);
      countElement.textContent = "История заказов недоступна";
      throw error;
    }
  }

  async function getOrderById(id) {
    return requestJson(app.getApiUrl(`orders/${id}`, true));
  }

  function createModal(title, content, actions, onClose) {
    closeModal();

    const overlay = document.createElement("div");
    overlay.className = "history-modal-overlay";

    const dialog = document.createElement("section");
    dialog.className = "history-modal";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "history-modal-title");

    const header = document.createElement("div");
    header.className = "history-modal-header";

    const heading = createTextElement("h2", "history-modal-title", title);
    heading.id = "history-modal-title";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "history-modal-close";
    closeButton.setAttribute("aria-label", "Закрыть окно");
    closeButton.textContent = "×";
    closeButton.addEventListener("click", closeModal);

    header.append(heading, closeButton);

    const body = document.createElement("div");
    body.className = "history-modal-body";
    body.append(content);

    const footer = document.createElement("div");
    footer.className = "history-modal-footer";
    actions.forEach((action) => footer.append(action));

    dialog.append(header, body, footer);
    overlay.append(dialog);

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeModal();
    });

    modalRoot.replaceChildren(overlay);
    activeModal = { overlay, onClose };

    document.addEventListener("keydown", handleModalKeydown);
    closeButton.focus();
    return { overlay, dialog, body, footer };
  }

  function handleModalKeydown(event) {
    if (event.key === "Escape" && activeModal) {
      closeModal();
    }
  }

  function closeModal() {
    if (!activeModal) return;
    document.removeEventListener("keydown", handleModalKeydown);
    if (typeof activeModal.onClose === "function") activeModal.onClose();
    modalRoot.replaceChildren();
    activeModal = null;
  }

  function createModalButton(label, className, handler, type = "button") {
    const button = document.createElement("button");
    button.type = type;
    button.className = `history-modal-button ${className}`;
    button.textContent = label;
    if (handler) button.addEventListener("click", handler);
    return button;
  }

  function addInfoRow(container, label, value) {
    const row = document.createElement("div");
    row.className = "history-detail-row";
    row.append(
      createTextElement("span", "history-detail-label", label),
      createTextElement("span", "history-detail-value", value || "Не указано")
    );
    container.append(row);
  }

  async function openDetails(id) {
    try {
      const order = await getOrderById(id);
      const content = document.createElement("div");
      content.className = "history-details";

      const dishItems = selectedDishes(order);
      const composition = document.createElement("div");
      composition.className = "history-details-section";
      composition.append(createTextElement("h3", "", "Состав заказа"));

      if (dishItems.length) {
        const list = document.createElement("ul");
        list.className = "history-detail-dish-list";
        dishItems.forEach((item) => {
          const li = document.createElement("li");
          li.append(
            createTextElement("span", "", `${item.label}: ${item.name}`),
            createTextElement("strong", "", `${formatPrice(item.price)} ₽`)
          );
          list.append(li);
        });
        composition.append(list);
      } else {
        composition.append(createTextElement("p", "", "Состав не указан."));
      }

      composition.append(createTextElement("p", "history-detail-total", `Итого: ${formatPrice(orderTotal(order))} ₽`));

      const customer = document.createElement("div");
      customer.className = "history-details-section";
      customer.append(createTextElement("h3", "", "Данные получателя"));
      addInfoRow(customer, "Имя", order.full_name);
      addInfoRow(customer, "Email", order.email);
      addInfoRow(customer, "Телефон", order.phone);
      addInfoRow(customer, "Адрес", order.delivery_address);
      addInfoRow(customer, "Подписка на новости", Number(order.subscribe) ? "Да" : "Нет");

      const delivery = document.createElement("div");
      delivery.className = "history-details-section";
      delivery.append(createTextElement("h3", "", "Доставка"));
      addInfoRow(delivery, "Время", deliveryLabel(order));
      addInfoRow(delivery, "Комментарий", order.comment);
      addInfoRow(delivery, "Дата оформления", formatDate(order.created_at));
      addInfoRow(delivery, "Последнее изменение", formatDate(order.updated_at));

      content.append(composition, customer, delivery);

      createModal(
        `Заказ № ${id}`,
        content,
        [createModalButton("Ок", "modal-primary", closeModal)]
      );
    } catch (error) {
      showToast(`Не удалось открыть заказ: ${error.message}`, "error");
    }
  }

  function makeField(labelText, name, value, type = "text", required = false) {
    const wrapper = document.createElement("div");
    wrapper.className = "history-form-field";

    const label = document.createElement("label");
    label.htmlFor = `edit-${name}`;
    label.textContent = labelText;

    const input = document.createElement("input");
    input.id = `edit-${name}`;
    input.name = name;
    input.type = type;
    input.value = value == null ? "" : String(value);
    if (required) input.required = true;
    if (type === "email") input.autocomplete = "email";
    if (name === "phone") input.autocomplete = "tel";
    if (name === "full_name") input.autocomplete = "name";
    if (name === "delivery_address") input.autocomplete = "street-address";

    wrapper.append(label, input);
    return { wrapper, input };
  }

  function makeTextarea(labelText, name, value) {
    const wrapper = document.createElement("div");
    wrapper.className = "history-form-field";
    const label = document.createElement("label");
    label.htmlFor = `edit-${name}`;
    label.textContent = labelText;
    const textarea = document.createElement("textarea");
    textarea.id = `edit-${name}`;
    textarea.name = name;
    textarea.rows = 3;
    textarea.value = value || "";
    wrapper.append(label, textarea);
    return { wrapper, input: textarea };
  }

  function applyTimeLimits(input) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const minMinutes = Math.max(7 * 60, Math.ceil(currentMinutes / 5) * 5);
    input.min = `${String(Math.floor(minMinutes / 60)).padStart(2, "0")}:${String(minMinutes % 60).padStart(2, "0")}`;
    input.max = "23:00";
    input.step = "300";
  }

  async function openEdit(id) {
    try {
      const order = await getOrderById(id);
      const content = document.createElement("form");
      content.className = "history-edit-form";
      content.noValidate = true;

      const fields = {};
      [
        ["Имя", "full_name", order.full_name, "text", true],
        ["Email", "email", order.email, "email", true],
        ["Телефон", "phone", order.phone, "tel", true],
        ["Адрес доставки", "delivery_address", order.delivery_address, "text", true]
      ].forEach(([label, name, value, type, required]) => {
        const field = makeField(label, name, value, type, required);
        fields[name] = field.input;
        content.append(field.wrapper);
      });

      const deliveryWrapper = document.createElement("div");
      deliveryWrapper.className = "history-form-field";
      const deliveryLabelElement = createTextElement("label", "", "Время доставки");
      deliveryLabelElement.htmlFor = "edit-delivery_type";
      const deliverySelect = document.createElement("select");
      deliverySelect.id = "edit-delivery_type";
      deliverySelect.name = "delivery_type";
      [
        ["now", "Как можно скорее"],
        ["by_time", "К указанному времени"]
      ].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        deliverySelect.append(option);
      });
      deliverySelect.value = order.delivery_type || "now";
      deliveryWrapper.append(deliveryLabelElement, deliverySelect);
      fields.delivery_type = deliverySelect;
      content.append(deliveryWrapper);

      const timeField = makeField("Укажите время доставки", "delivery_time", order.delivery_time || "", "time", false);
      timeField.wrapper.id = "edit-delivery-time-wrapper";
      applyTimeLimits(timeField.input);
      fields.delivery_time = timeField.input;
      content.append(timeField.wrapper);

      const commentField = makeTextarea("Комментарий к заказу", "comment", order.comment);
      fields.comment = commentField.input;
      content.append(commentField.wrapper);

      function updateTimeVisibility() {
        const needsTime = deliverySelect.value === "by_time";
        timeField.wrapper.hidden = !needsTime;
        timeField.input.required = needsTime;
        timeField.input.disabled = !needsTime;
        if (needsTime) applyTimeLimits(timeField.input);
      }
      deliverySelect.addEventListener("change", updateTimeVisibility);
      updateTimeVisibility();

      const saveButton = createModalButton("Сохранить", "modal-primary", null, "submit");
      const cancelButton = createModalButton("Отмена", "modal-secondary", closeModal);

      createModal(`Редактирование заказа № ${id}`, content, [cancelButton, saveButton]);

      content.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!content.checkValidity()) {
          content.reportValidity();
          return;
        }

        if (deliverySelect.value === "by_time") {
          const value = timeField.input.value;
          const [hour, minute] = value.split(":").map(Number);
          if (!value || hour < 7 || hour > 23 || minute % 5 !== 0) {
            showToast("Укажите время с 07:00 до 23:00 с шагом 5 минут.", "error");
            timeField.input.focus();
            return;
          }
          const current = new Date();
          const selectedDate = new Date();
          selectedDate.setHours(hour, minute, 0, 0);
          if (selectedDate < current) {
            showToast("Время доставки не может быть раньше текущего.", "error");
            timeField.input.focus();
            return;
          }
        }

        const nextValues = {
          full_name: fields.full_name.value.trim(),
          email: fields.email.value.trim(),
          phone: fields.phone.value.trim(),
          delivery_address: fields.delivery_address.value.trim(),
          delivery_type: fields.delivery_type.value,
          delivery_time: fields.delivery_type.value === "by_time" ? fields.delivery_time.value : null,
          comment: fields.comment.value.trim()
        };

        const payload = {};
        Object.entries(nextValues).forEach(([key, value]) => {
          const oldValue = order[key] == null ? null : String(order[key]);
          const newValue = value == null ? null : String(value);
          if (oldValue !== newValue) {
            payload[key] = value;
          }
        });

        if (Object.keys(payload).length === 0) {
          closeModal();
          showToast("Изменений нет.", "success");
          return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Сохраняем…";

        try {
          await requestJson(app.getApiUrl(`orders/${id}`, true), {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload)
          });

          closeModal();
          await loadOrders(false);
          showToast("Заказ успешно изменён.", "success");
        } catch (error) {
          console.error("Ошибка редактирования заказа:", error);
          showToast(`Не удалось изменить заказ: ${error.message}`, "error");
          saveButton.disabled = false;
          saveButton.textContent = "Сохранить";
        }
      });

      saveButton.addEventListener("click", () => {
        if (content.requestSubmit) {
          content.requestSubmit();
        }
      });
    } catch (error) {
      showToast(`Не удалось открыть редактирование: ${error.message}`, "error");
    }
  }

  async function openDelete(id) {
    try {
      const order = await getOrderById(id);
      const content = document.createElement("div");
      content.className = "history-delete-confirm";
      content.append(
        createTextElement("p", "", `Вы действительно хотите удалить заказ № ${id}?`),
        createTextElement("p", "history-delete-date", `Дата оформления: ${formatDate(order.created_at)}`)
      );

      const cancelButton = createModalButton("Отмена", "modal-secondary", closeModal);
      const deleteButton = createModalButton("Да", "modal-danger", null);

      createModal(
        `Удаление заказа № ${id}`,
        content,
        [cancelButton, deleteButton]
      );

      deleteButton.addEventListener("click", async () => {
        deleteButton.disabled = true;
        deleteButton.textContent = "Удаляем…";

        try {
          await requestJson(app.getApiUrl(`orders/${id}`, true), {
            method: "DELETE",
            headers: { Accept: "application/json" }
          });

          closeModal();
          await loadOrders(false);
          showToast("Заказ успешно удалён.", "success");
        } catch (error) {
          console.error("Ошибка удаления заказа:", error);
          showToast(`Не удалось удалить заказ: ${error.message}`, "error");
          deleteButton.disabled = false;
          deleteButton.textContent = "Да";
        }
      });
    } catch (error) {
      showToast(`Не удалось открыть подтверждение удаления: ${error.message}`, "error");
    }
  }

  listElement.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.orderId);
    if (!Number.isInteger(id) || id <= 0) return;

    if (button.dataset.action === "details") openDetails(id);
    if (button.dataset.action === "edit") openEdit(id);
    if (button.dataset.action === "delete") openDelete(id);
  });

  async function init() {
    try {
      if (window.location.protocol === "file:") {
        throw new Error("Запустите проект через start-local.bat или Live Server.");
      }
      app.getApiKey();
      await loadOrders();
    } catch (error) {
      console.error("Ошибка запуска истории заказов:", error);
      if (statusElement.hidden) {
        setLoading(error.message, true);
      }
    }
  }

  init();
})(window.FoodConstruct);
