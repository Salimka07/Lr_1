// Фильтрация карточек по data-kind внутри каждой категории.
window.FoodConstruct = window.FoodConstruct || {};

(function (app) {
  function initFilters() {
    const filterGroups = document.querySelectorAll("[data-filter-group]");

    filterGroups.forEach((group) => {
      const category = group.dataset.filterGroup;
      const container = document.querySelector(`[data-category="${category}"]`);

      if (!container) {
        return;
      }

      group.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof Element)) {
          return;
        }

        const button = target.closest("button[data-kind]");
        if (!button || !group.contains(button)) {
          return;
        }

        const wasActive = button.classList.contains("active");
        group.querySelectorAll("button[data-kind]").forEach((filterButton) => {
          filterButton.classList.remove("active");
          filterButton.setAttribute("aria-pressed", "false");
        });

        const selectedKind = wasActive ? "" : button.dataset.kind;

        if (selectedKind) {
          button.classList.add("active");
          button.setAttribute("aria-pressed", "true");
        }

        container.querySelectorAll(".dish-card[data-kind]").forEach((card) => {
          card.hidden = Boolean(selectedKind && card.dataset.kind !== selectedKind);
        });
      });
    });

    const form = document.querySelector(".order-form");
    if (form) {
      form.addEventListener("reset", () => {
        filterGroups.forEach((group) => {
          group.querySelectorAll("button[data-kind]").forEach((button) => {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
          });
        });

        document.querySelectorAll(".dish-card[hidden]").forEach((card) => {
          card.hidden = false;
        });
      });
    }
  }

  app.initFilters = initFilters;
})(window.FoodConstruct);
