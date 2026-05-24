# 🪄 ChatGPT Plus INR Букмарклет (Bookmarklet)

> Букмарклет в один клик, который переключает оформление заказа ChatGPT Plus на **Индию (INR)**, благодаря чему на странице оплаты Stripe появляются **UPI / карты / нетбанкинг (netbanking)**.

<p>
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Bookmarklet-F7DF1E?style=for-the-badge&logo=javascript&logoColor=white" />
  <img alt="ChatGPT" src="https://img.shields.io/badge/ChatGPT-Plus-10A37F?style=for-the-badge&logo=openai&logoColor=white" />
  <img alt="Stripe" src="https://img.shields.io/badge/Stripe-Checkout-635BFF?style=for-the-badge&logo=stripe&logoColor=white" />
  <img alt="Currency" src="https://img.shields.io/badge/Currency-INR_%E2%82%B9-22C55E?style=for-the-badge" />
</p>

---

## ✨ Что он делает

Когда вы нажимаете на букмарклет на открытой вкладке `chatgpt.com`, где выполнен вход, он вызывает внутренний эндпоинт оформления заказа OpenAI с параметрами `country: "IN"` + `currency: "INR"` и промо-кампанией `plus-1-month-free`, после чего перенаправляет вас на страницу оплаты Stripe с доступными индийскими способами оплаты.

---

## 📋 Требования

> [!IMPORTANT]
> Все четыре условия **должны быть выполнены** — если пропустить хотя бы одно, пробное предложение исчезнет или запрос будет отклонен.

| # | Требование | Почему |
|---|---|---|
| 1 | 🆕 **Новый аккаунт ChatGPT** | Аккаунт, на который никогда ранее не входили, не верифицировали и не оформляли подписку |
| 2 | 📧 **Публичный почтовый домен** (`gmail` / `outlook` / `hotmail`) | Корпоративные или кастомные домены помечаются системой → пробный период скрывается |
| 3 | 🇯🇵 **Японский VPN / прокси IP** | Промо-кампания `plus-1-month-free` (1 месяц бесплатно) доступна только для сессий из Японии |
| 4 | 🎁 **Предложение "1 month free" отображается** на `chatgpt.com/#pricing` | Подтверждает право на промо-период перед тем, как кликнуть букмарклет |

---

## 🚀 Инструкция по использованию

> [!TIP]
> Используйте **чистый профиль браузера** или режим инкогнито. Любой запрос без японского IP оставит гео-куки и привяжет аккаунт к вашей реальной стране.

1. **Создайте закладку** — кликните правой кнопкой мыши по панели закладок → *Добавить страницу* (или *Добавить закладку*) → назовите её, например, `ChatGPT Plus INR`, и вставьте [код букмарклета](#-код-букмарклета) (приведен ниже) в поле **URL** (или **Адрес**).
2. **Подключитесь к японскому VPN** *до* того, как откроете `chatgpt.com`.
3. **Зарегистрируйтесь** с новой почты (`gmail` / `outlook` / `hotmail`) и подтвердите её.
4. **Откройте** `chatgpt.com/#pricing` and убедитесь, что отображается предложение *1 month free* (1 месяц бесплатно).
5. **Нажмите на созданную закладку** на этой вкладке (вы должны быть авторизованы) → откроется страница оплаты Stripe в индийских рупиях (INR), а также полная ссылка скопируется в буфер обмена.

---

## 📎 Код букмарклета

> [!NOTE]
> Скопируйте весь блок кода ниже (одна строка, начинается с `javascript:`) и вставьте в качестве **URL/адреса** новой закладки.

```js
javascript:(async function requestInrPlusCheckout(){console.log("Получение токена сессии ChatGPT...");let accessToken;try{const session=await fetch("/api/auth/session",{credentials:"include"}).then(r=>r.json());accessToken=session?.accessToken;if(!accessToken)throw new Error("accessToken пуст")}catch(error){console.error("Не удалось получить токен. Убедитесь, что вы вошли в аккаунт ChatGPT:",error.message);alert("Не удалось получить токен. Убедитесь, что вы вошли в аккаунт ChatGPT.");return}console.log("Токен получен. Подготовка Stripe INR оплаты...");const payloads=[{name:"INR hosted + промо-кампания",body:{plan_name:"chatgptplusplan",billing_details:{country:"IN",currency:"INR"},cancel_url:"https://chatgpt.com/#pricing",promo_campaign:{promo_campaign_id:"plus-1-month-free",is_coupon_from_query_param:false},checkout_ui_mode:"hosted"}},{name:"INR hosted",body:{plan_name:"chatgptplusplan",billing_details:{country:"IN",currency:"INR"},cancel_url:"https://chatgpt.com/#pricing",checkout_ui_mode:"hosted"}},{name:"INR redirect + промо-кампания",body:{plan_name:"chatgptplusplan",billing_details:{country:"IN",currency:"INR"},cancel_url:"https://chatgpt.com/#pricing",promo_campaign:{promo_campaign_id:"plus-1-month-free",is_coupon_from_query_param:false},checkout_ui_mode:"redirect"}}];const isHostedPaymentUrl=url=>/^https:\/\/(checkout\.stripe\.com|pay\.openai\.com)\//.test(url);const failures=[];let checkoutUrl="",checkoutData=null;for(const attempt of payloads){console.log(`Запрос ссылки на оплату: ${attempt.name}`,attempt.body);try{const response=await fetch("https://chatgpt.com/backend-api/payments/checkout",{method:"POST",credentials:"include",headers:{Authorization:`Bearer ${accessToken}`,"Content-Type":"application/json"},body:JSON.stringify(attempt.body)});const text=await response.text();let data;try{data=text?JSON.parse(text):{}}catch{data={raw:text}}if(!response.ok){failures.push({attempt:attempt.name,status:response.status,data});console.warn(`Запрос не удался: ${attempt.name}, HTTP ${response.status}`,data);continue}const url=data?.url||data?.stripe_hosted_url||data?.checkout_url||data?.redirect_url;if(url&&isHostedPaymentUrl(url)){checkoutUrl=url;checkoutData=data;break}failures.push({attempt:attempt.name,status:response.status,data,url});console.warn(`Ответ не содержит ссылки на оплату: ${attempt.name}`,data)}catch(error){failures.push({attempt:attempt.name,error:error.message});console.error(`Ошибка сетевого запроса: ${attempt.name}`,error)}}if(checkoutUrl){console.log("Ссылка на оплату успешно получена:",checkoutUrl);console.log("Ответ сервера:",checkoutData);try{await navigator.clipboard.writeText(checkoutUrl);console.log("Ссылка на оплату скопирована в буфер обмена")}catch{console.log("Браузер заблокировал автоматическое копирование. Пожалуйста, скопируйте ссылку вручную из логов консоли выше.")}window.location.href=checkoutUrl;return}console.error("Все попытки генерации ссылки оплаты в INR не удались:",failures);alert("Не удалось сгенерировать ссылку для оплаты в INR. Откройте консоль браузера и проверьте массив 'failures'.")})();
```

---

## 📖 Исходный код скрипта

<details>
<summary>Нажмите, чтобы развернуть форматированный JavaScript</summary>

```js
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
    } catch {
      console.log("Браузер заблокировал автоматическое копирование. Пожалуйста, скопируйте ссылку вручную из логов консоли выше.");
    }
    window.location.href = checkoutUrl;
    return;
  }

  console.error("Все попытки генерации ссылки оплаты в INR не удались:", failures);
  alert("Не удалось сгенерировать ссылку для оплаты в INR. Откройте консоль браузера и проверьте массив 'failures'.");
})();
```

</details>

---

## 🩺 Решение проблем

> [!WARNING]
> Возможные ошибки и способы их решения:

| Поле ответа (в failures) | Значение | Что делать |
|---|---|---|
| `"url": null` + `"checkout_ui_mode": "custom"` | Перенаправило на встроенную оплату (нет прав на промо) | Проверьте заново все 4 требования |
| `"requires_manual_approval": true` | OpenAI заблокировал аккаунт для ручной проверки на фрод | Подождите или смените VPN на более качественный IP + новую почту |
| `HTTP 400` *currency_not_supported_for_region* | Аккаунт не помечен как подходящий для Индии | Создайте новый аккаунт в чистом профиле |
| `HTTP 401` | Токен сессии истек или вы не авторизованы | Войдите в аккаунт заново, обновите вкладку и перезапустите |

---

## ⚠️ Отказ от ответственности

> [!CAUTION]
> Этот метод опирается на недокументированные эндпоинты OpenAI и правила регионального ценообразования. Он может перестать работать в любой момент. Используйте только на аккаунтах, которыми владеете. Не злоупотребляйте.

## 📄 Лицензия

MIT — делайте что хотите, без каких-либо гарантий.
