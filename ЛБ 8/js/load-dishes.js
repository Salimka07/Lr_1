// Клиент API Food Construct по контракту api.json.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const config = window.FoodConstructConfig || {};

  function getApiBaseUrl() {
    if (config.apiMode === "local") {
      return window.location.origin;
    }

    const baseUrl = String(config.apiBaseUrl || "").trim();
    if (!baseUrl) {
      throw new Error("Не указан базовый URL API. Проверьте js/config.js.");
    }

    return baseUrl.replace(/\/+$/, "");
  }

  function getApiKey() {
    const key = String(config.apiKey || "").trim();
    if (!key) {
      throw new Error("Для работы с заказами нужен непустой api_key.");
    }
    return key;
  }

  function getApiUrl(resource, needsAuth = false) {
    const url = new URL(`/labs/api/${resource}`, `${getApiBaseUrl()}/`);
    if (needsAuth) {
      url.searchParams.set("api_key", getApiKey());
    }
    return url.href;
  }

  async function loadDishes() {
    const response = await fetch(getApiUrl("dishes"));

    if (!response.ok) {
      throw new Error(`Не удалось загрузить меню: HTTP ${response.status}.`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new TypeError("Сервер вернул данные в неожиданном формате: ожидался JSON-массив блюд.");
    }

    const requiredFields = ["id", "category", "count", "image", "keyword", "kind", "name", "price"];

    const dishes = data.map((dish, index) => {
      if (!dish || typeof dish !== "object" || Array.isArray(dish)) {
        throw new TypeError(`Некорректная запись блюда № ${index + 1}.`);
      }

      const missingField = requiredFields.find(
        (field) => dish[field] === undefined || dish[field] === null
      );

      if (missingField) {
        throw new TypeError(`В записи блюда № ${index + 1} отсутствует поле ${missingField}.`);
      }

      const id = Number(dish.id);
      const price = Number(dish.price);

      if (!Number.isInteger(id) || id <= 0) {
        throw new TypeError(`У блюда «${dish.name}» указан некорректный ID.`);
      }

      if (!Number.isFinite(price) || price < 0) {
        throw new TypeError(`У блюда «${dish.name}» указана некорректная цена.`);
      }

      return {
        id,
        category: String(dish.category).trim().toLowerCase(),
        count: String(dish.count),
        image: String(dish.image),
        keyword: String(dish.keyword),
        kind: String(dish.kind).trim().toLowerCase(),
        name: String(dish.name),
        price
      };
    });

    if (dishes.length === 0) {
      throw new Error("Сервер вернул пустой список блюд.");
    }

    return dishes;
  }

  app.apiBaseUrl = `${getApiBaseUrl()}/`;
  app.getApiKey = getApiKey;
  app.getApiUrl = getApiUrl;
  app.loadDishes = loadDishes;
  app.apiMode = config.apiMode || "local";
})(window.FoodConstruct);
