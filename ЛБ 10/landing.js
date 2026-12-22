// Форма обратной связи: проверка полей и подготовка письма в почтовом клиенте.
(function () {
  const form = document.getElementById("feedback-form");
  const status = document.getElementById("feedback-status");

  if (!form || !status) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const topic = String(formData.get("topic") || "").trim();
    const message = String(formData.get("message") || "").trim();

    const subject = `Обращение с сайта Food Construct: ${topic}`;
    const body = [
      `Имя: ${name}`,
      `Email для ответа: ${email}`,
      "",
      "Сообщение:",
      message
    ].join("\n");

    const mailto = `mailto:hello@foodconstruct.ru?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    status.hidden = false;
    status.textContent = "Почтовое приложение должно открыться с подготовленным письмом. Проверьте адрес и нажмите «Отправить». Если приложение не открылось, напишите нам напрямую: hello@foodconstruct.ru.";

    window.location.href = mailto;
  });
})();
