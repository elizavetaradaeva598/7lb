import "./styles.css";
import { createApiClient } from "./api.js";
import { loadServerUrl, saveServerUrl } from "./storage.js";
import { formatCategory, formatMoney, getBudgetStatusText } from "./format.js";

const rootEl = document.getElementById("app");

const state = {
  serverUrl: loadServerUrl(),
  healthStatus: "Не проверено",
  trips: [],
  selectedTripId: null,
  selectedTrip: null,
  notice: "",
  isError: false
};

function setNotice(text, isError = false) {
  state.notice = text;
  state.isError = isError;
  render();
}

function getClient() {
  return createApiClient(state.serverUrl);
}

async function refreshAll(preferredTripId = state.selectedTripId) {
  const client = getClient();
  try {
    const health = await client.checkHealth();
    state.healthStatus = health?.status === "ok" ? "Онлайн (ok)" : "Ответ получен";
  } catch (err) {
    state.healthStatus = `Недоступен (${err.message})`;
  }

  try {
    const trips = await client.listTrips();
    state.trips = Array.isArray(trips) ? trips : [];
    const targetId =
      preferredTripId && state.trips.some((t) => t.id === preferredTripId)
        ? preferredTripId
        : state.trips[0]?.id ?? null;

    state.selectedTripId = targetId;
    if (targetId !== null) {
      state.selectedTrip = await client.getTrip(targetId);
    } else {
      state.selectedTrip = null;
    }
  } catch (err) {
    state.trips = [];
    state.selectedTrip = null;
    setNotice(`Ошибка загрузки данных: ${err.message}`, true);
    return;
  }

  render();
}

function renderTripDetails() {
  const trip = state.selectedTrip;
  if (!trip) {
    return `<p class="subtitle">Выберите поездку слева или создайте новую, чтобы управлять бюджетом и расходами.</p>`;
  }

  const expenses = Array.isArray(trip.expenses) ? trip.expenses : [];
  const rowsHtml =
    expenses.length > 0
      ? expenses
          .map(
            (exp) => `
          <tr>
            <td>${exp.title}</td>
            <td>${formatCategory(exp.category)}</td>
            <td>${formatMoney(exp.amount)}</td>
            <td>
              <button class="danger" data-delete-expense="${exp.id}">Удалить</button>
            </td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4">Расходов пока нет</td></tr>`;

  return `
    <div class="row" style="justify-content: space-between;">
      <h2 style="margin: 0;">${trip.title} (#${trip.id})</h2>
      <span class="badge ${trip.is_over_budget ? "over" : "ok"}">
        ${getBudgetStatusText(Boolean(trip.is_over_budget))}
      </span>
    </div>

    <div class="stats">
      <div class="stat-box">
        <div class="stat-label">Бюджет</div>
        <div class="stat-value">${formatMoney(trip.budget)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Потрачено</div>
        <div class="stat-value">${formatMoney(trip.spent)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Остаток</div>
        <div class="stat-value">${formatMoney(trip.remaining)}</div>
      </div>
    </div>

    <form id="budget-form" class="row" style="margin-bottom: 14px;">
      <input
        type="number"
        step="0.01"
        min="0.01"
        name="newBudget"
        placeholder="Новый бюджет (> текущего)"
        required
      />
      <button type="submit">Увеличить бюджет</button>
    </form>

    <form id="expense-form" class="row">
      <input type="text" name="title" placeholder="Название расхода" required />
      <select name="category">
        <option value="transport">Транспорт</option>
        <option value="food">Питание</option>
        <option value="stay">Проживание</option>
        <option value="other">Прочее</option>
      </select>
      <input
        type="number"
        step="0.01"
        min="0.01"
        name="amount"
        placeholder="Сумма"
        required
      />
      <button type="submit">Добавить расход</button>
    </form>

    <table>
      <thead>
        <tr>
          <th>Название</th>
          <th>Категория</th>
          <th>Сумма</th>
          <th>Действие</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function render() {
  if (!rootEl) {
    return;
  }

  const tripsHtml =
    state.trips.length > 0
      ? state.trips
          .map(
            (trip) => `
          <div class="trip-item ${trip.id === state.selectedTripId ? "active" : ""}" data-select-trip="${trip.id}">
            <div>
              <strong>${trip.title}</strong><br />
              <small>Бюджет: ${formatMoney(trip.budget)} | Остаток: ${formatMoney(trip.remaining)}</small>
            </div>
            <span class="badge ${trip.is_over_budget ? "over" : "ok"}">
              ${trip.is_over_budget ? "Перерасход" : "OK"}
            </span>
          </div>`
          )
          .join("")
      : `<p class="subtitle">Поездок пока нет</p>`;

  rootEl.innerHTML = `
    <div class="container">
      <h1>Trip Budget UI</h1>
      <p class="subtitle">Клиентский интерфейс для работы с Trip Budget API (ЛР № 6)</p>

      <section class="card">
        <h2>Подключение к серверу</h2>
        <form id="server-form" class="row">
          <input
            id="server-url-input"
            type="url"
            value="${state.serverUrl}"
            placeholder="http://127.0.0.1:8000"
            required
          />
          <button type="submit">Сохранить и подключиться</button>
          <button type="button" id="refresh-btn" class="secondary">Обновить данные</button>
        </form>
        <p class="message">Статус сервера: <strong>${state.healthStatus}</strong></p>
        ${
          state.notice
            ? `<p class="message ${state.isError ? "error" : "success"}">${state.notice}</p>`
            : ""
        }
      </section>

      <div class="grid-2">
        <section class="card">
          <h2>Поездки</h2>
          <form id="create-trip-form" class="row" style="margin-bottom: 14px;">
            <input type="text" name="title" placeholder="Название поездки" required />
            <input
              type="number"
              step="0.01"
              min="0.01"
              name="budget"
              placeholder="Бюджет"
              required
            />
            <button type="submit">Создать</button>
          </form>
          <div class="trip-list">${tripsHtml}</div>
        </section>

        <section class="card">
          ${renderTripDetails()}
        </section>
      </div>
    </div>
  `;

  bindEvents();
}

function bindEvents() {
  const serverForm = document.getElementById("server-form");
  serverForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("server-url-input");
    state.serverUrl = saveServerUrl(input?.value || "");
    state.notice = "";
    await refreshAll();
  });

  document.getElementById("refresh-btn")?.addEventListener("click", async () => {
    state.notice = "";
    await refreshAll();
  });

  document.querySelectorAll("[data-select-trip]").forEach((el) => {
    el.addEventListener("click", async () => {
      const id = Number(el.getAttribute("data-select-trip"));
      state.notice = "";
      await refreshAll(id);
    });
  });

  document.getElementById("create-trip-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = form.title.value.trim();
    const budget = Number(form.budget.value);
    try {
      const created = await getClient().createTrip({ title, budget });
      setNotice(`Поездка «${created.title}» создана`, false);
      await refreshAll(created.id);
    } catch (err) {
      setNotice(err.message, true);
    }
  });

  document.getElementById("budget-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.selectedTripId) return;
    const form = event.currentTarget;
    const newBudget = Number(form.newBudget.value);
    try {
      await getClient().increaseBudget(state.selectedTripId, newBudget);
      setNotice("Бюджет поездки обновлён", false);
      await refreshAll(state.selectedTripId);
    } catch (err) {
      setNotice(err.message, true);
    }
  });

  document.getElementById("expense-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.selectedTripId) return;
    const form = event.currentTarget;
    const title = form.title.value.trim();
    const category = form.category.value;
    const amount = Number(form.amount.value);
    try {
      await getClient().addExpense(state.selectedTripId, { title, category, amount });
      setNotice("Расход добавлен", false);
      await refreshAll(state.selectedTripId);
    } catch (err) {
      setNotice(err.message, true);
    }
  });

  document.querySelectorAll("[data-delete-expense]").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
      event.stopPropagation();
      const expenseId = Number(btn.getAttribute("data-delete-expense"));
      try {
        await getClient().deleteExpense(expenseId);
        setNotice("Расход удалён", false);
        await refreshAll(state.selectedTripId);
      } catch (err) {
        setNotice(err.message, true);
      }
    });
  });
}

render();
refreshAll();
