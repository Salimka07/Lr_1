// Загрузка меню с API и запуск функций страницы «Собрать ланч».
(function () {
  const app = window.FoodConstruct;
  const status = document.getElementById("menu-load-status");

  function setStatus(message, isError = false) {
    if (!status) {
      return;
    }

    status.hidden = false;
    status.classList.toggle("is-error", isError);
    status.replaceChildren();

    const text = document.createElement("span");
    text.textContent = message;
    status.append(text);

    if (isError) {
      const retryButton = document.createElement("button");
      retryButton.type = "button";
      retryButton.className = "menu-retry-button";
      retryButton.textContent = "Повторить";
      retryButton.addEventListener("click", startApplication);
      status.append(retryButton);
    }
  }

  async function startApplication() {
    if (
      !app ||
      typeof app.loadDishes !== "function" ||
      typeof app.renderDishes !== "function" ||
      typeof app.renderLunchPreviews !== "function" ||
      typeof app.initFilters !== "function" ||
      typeof app.initOrder !== "function"
    ) {
      setStatus("Не удалось запустить меню: проверьте наличие JavaScript-файлов проекта.", true);
      return;
    }

    if (window.location.protocol === "file:") {
      setStatus("Для загрузки меню используйте start-local.bat или Live Server.", true);
      return;
    }

    setStatus("Загружаем меню с сервера…");

    try {
      const dishes = await app.loadDishes();
      app.dishes = dishes;
      app.renderDishes(dishes);
      app.renderLunchPreviews(dishes);
      app.initFilters();
      app.initOrder(dishes);

      status.hidden = true;
      status.replaceChildren();
    } catch (error) {
      console.error("Food Construct: ошибка загрузки меню.", error);
      const reason = error && error.message ? ` ${error.message}` : "";
      setStatus(`Не удалось загрузить меню с сервера.${reason}`, true);
    }
  }

  startApplication();
})();
