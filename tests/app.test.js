import { describe, it, expect, vi, beforeEach } from "vitest";
import { loadServerUrl, saveServerUrl, DEFAULT_SERVER_URL } from "../src/storage.js";
import { createApiClient } from "../src/api.js";
import { formatCategory, formatMoney, getBudgetStatusText } from "../src/format.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    }
  };
}

describe("Хранение адреса сервера в localStorage", () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
  });

  it("возвращает адрес по умолчанию, если ничего не сохранено", () => {
    expect(loadServerUrl(storage)).toBe(DEFAULT_SERVER_URL);
  });

  it("нормализует и сохраняет адрес сервера", () => {
    const saved = saveServerUrl("  http://localhost:8000///  ", storage);
    expect(saved).toBe("http://localhost:8000");
    expect(loadServerUrl(storage)).toBe("http://localhost:8000");
  });
});

describe("Форматирование данных и статус бюджета", () => {
  it("форматирует суммы и категории", () => {
    expect(formatMoney(150)).toBe("150.00");
    expect(formatCategory("transport")).toBe("Транспорт");
    expect(formatCategory("food")).toBe("Питание");
  });

  it("корректно определяет статус перерасхода", () => {
    expect(getBudgetStatusText(false)).toBe("В рамках бюджета");
    expect(getBudgetStatusText(true)).toBe("Превышен лимит");
  });
});

describe("API-клиент", () => {
  it("вызывает нужные эндпоинты для поездок и расходов", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => [{ id: 1, title: "Поездка в Москву", budget: 10000, spent: 2500, remaining: 7500, is_over_budget: false }]
    });

    const client = createApiClient("http://127.0.0.1:8000", fetchMock);
    const trips = await client.listTrips();

    expect(fetchMock).toHaveBeenCalledWith("http://127.0.0.1:8000/trips");
    expect(trips).toHaveLength(1);
    expect(trips[0].title).toBe("Поездка в Москву");
  });
});
