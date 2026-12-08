const STORAGE_KEY = "trip_budget_api_url";
export const DEFAULT_SERVER_URL = "http://127.0.0.1:8000";

export function normalizeServerUrl(rawUrl) {
  if (typeof rawUrl !== "string") {
    return DEFAULT_SERVER_URL;
  }
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  return trimmed || DEFAULT_SERVER_URL;
}

export function loadServerUrl(storage = window.localStorage) {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    return normalizeServerUrl(saved || DEFAULT_SERVER_URL);
  } catch {
    return DEFAULT_SERVER_URL;
  }
}

export function saveServerUrl(url, storage = window.localStorage) {
  const normalized = normalizeServerUrl(url);
  try {
    storage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Игнорируем ошибки доступа к хранилищу
  }
  return normalized;
}
