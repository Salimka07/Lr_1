// Загрузка меню Food Construct через API версии 1.1.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  const config = window.FoodConstructConfig || {};

  function getApiBaseUrl() {
    if (config.apiMode === "local") {
      return window.location.origin;
    }

    const baseUrl = String(config.apiBaseUrl || "").trim();
    if (!baseUrl) {
      throw new Error("Не указан базовый адрес API. Проверьте js/config.js.");
    }

    return baseUrl.replace(/\/+$/, "");
  }

  const apiBaseUrl = getApiBaseUrl();
  const dishesApiUrl = new URL("/labs/api/dishes", `${apiBaseUrl}/`).href;

  async function loadDishes() {
    const response = await fetch(dishesApiUrl);

    if (!response.ok) {
      throw new Error(`Сервер вернул ошибку HTTP ${response.status}.`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new TypeError("Сервер вернул данные в неожиданном формате: ожидался JSON-массив блюд.");
    }

    const requiredFields = ["category", "count", "image", "keyword", "kind", "name", "price"];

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

      const price = Number(dish.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new TypeError(`У блюда «${dish.name}» указана некорректная цена.`);
      }

      const result = {
        category: String(dish.category).trim().toLowerCase(),
        count: String(dish.count),
        image: String(dish.image),
        keyword: String(dish.keyword),
        kind: String(dish.kind).trim().toLowerCase(),
        name: String(dish.name),
        price
      };

      // ID присутствует в API 1.1 и нужен для ЛР № 8, но не обязателен для ЛР № 7.
      if (dish.id !== undefined && Number.isInteger(Number(dish.id))) {
        result.id = Number(dish.id);
      }

      return result;
    });

    if (dishes.length === 0) {
      throw new Error("Сервер вернул пустой список блюд.");
    }

    return dishes;
  }

  app.apiBaseUrl = `${apiBaseUrl}/`;
  app.dishesApiUrl = dishesApiUrl;
  app.loadDishes = loadDishes;
})(window.FoodConstruct);
