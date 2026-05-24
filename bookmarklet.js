(async function requestInrPlusCheckout() {
  console.log("Получение токена сессии ChatGPT...");
  let accessToken;

  try {
    const session = await fetch("/api/auth/session", { credentials: "include" }).then((r) => r.json());
    accessToken = session?.accessToken;
    if (!accessToken) throw new Error("accessToken пуст");
  } catch (error) {
    console.error("Не удалось получить токен. Убедитесь, что вы вошли в аккаунт ChatGPT:", error.message);
    alert("Не удалось получить токен. Убедитесь, что вы вошли в аккаунт ChatGPT.");
    return;
  }

  console.log("Токен получен. Подготовка Stripe INR оплаты...");

  const payloads = [
    {
      name: "INR hosted + промо-кампания",
      body: {
        plan_name: "chatgptplusplan",
        billing_details: { country: "IN", currency: "INR" },
        cancel_url: "https://chatgpt.com/#pricing",
        promo_campaign: {
          promo_campaign_id: "plus-1-month-free",
          is_coupon_from_query_param: false,
        },
        checkout_ui_mode: "hosted",
      },
    },
    {
      name: "INR hosted",
      body: {
        plan_name: "chatgptplusplan",
        billing_details: { country: "IN", currency: "INR" },
        cancel_url: "https://chatgpt.com/#pricing",
        checkout_ui_mode: "hosted",
      },
    },
    {
      name: "INR redirect + промо-кампания",
      body: {
        plan_name: "chatgptplusplan",
        billing_details: { country: "IN", currency: "INR" },
        cancel_url: "https://chatgpt.com/#pricing",
        promo_campaign: {
          promo_campaign_id: "plus-1-month-free",
          is_coupon_from_query_param: false,
        },
        checkout_ui_mode: "redirect",
      },
    },
  ];

  const isHostedPaymentUrl = (url) =>
    /^https:\/\/(checkout\.stripe\.com|pay\.openai\.com)\//.test(url);

  const failures = [];
  let checkoutUrl = "";
  let checkoutData = null;

  for (const attempt of payloads) {
    console.log(`Запрос ссылки на оплату: ${attempt.name}`, attempt.body);

    try {
      const response = await fetch("https://chatgpt.com/backend-api/payments/checkout", {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(attempt.body),
      });

      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { raw: text };
      }

      if (!response.ok) {
        failures.push({ attempt: attempt.name, status: response.status, data });
        console.warn(`Запрос не удался: ${attempt.name}, HTTP ${response.status}`, data);
        continue;
      }

      const url = data?.url || data?.stripe_hosted_url || data?.checkout_url || data?.redirect_url;
      if (url && isHostedPaymentUrl(url)) {
        checkoutUrl = url;
        checkoutData = data;
        break;
      }

      failures.push({ attempt: attempt.name, status: response.status, data, url });
      console.warn(`Ответ не содержит ссылки на оплату: ${attempt.name}`, data);
    } catch (error) {
      failures.push({ attempt: attempt.name, error: error.message });
      console.error(`Ошибка сетевого запроса: ${attempt.name}`, error);
    }
  }

  if (checkoutUrl) {
    console.log("Ссылка на оплату успешно получена:", checkoutUrl);
    console.log("Ответ сервера:", checkoutData);
    try {
      await navigator.clipboard.writeText(checkoutUrl);
      console.log("Ссылка на оплату скопирована в буфер обмена");
    } catch (error) {
      console.log("Браузер заблокировал автоматическое копирование. Пожалуйста, скопируйте ссылку вручную из логов консоли выше.");
    }
    window.location.href = checkoutUrl;
    return;
  }

  console.error("Все попытки генерации ссылки оплаты в INR не удались:", failures);
  alert("Не удалось сгенерировать ссылку для оплаты в INR. Откройте консоль браузера и проверьте массив 'failures'.");
})();
