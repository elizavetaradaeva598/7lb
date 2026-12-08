import { normalizeServerUrl } from "./storage.js";

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof data === "object" && data !== null && "detail" in data
        ? typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
        : String(data || `HTTP ${response.status}`);
    throw new Error(detail);
  }

  return data;
}

export function createApiClient(baseUrl, fetchFn = fetch) {
  const root = normalizeServerUrl(baseUrl);

  return {
    baseUrl: root,
    checkHealth() {
      return fetchFn(`${root}/health`).then(parseResponse);
    },
    listTrips() {
      return fetchFn(`${root}/trips`).then(parseResponse);
    },
    getTrip(tripId) {
      return fetchFn(`${root}/trips/${tripId}`).then(parseResponse);
    },
    createTrip(payload) {
      return fetchFn(`${root}/trips`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(parseResponse);
    },
    increaseBudget(tripId, newBudget) {
      return fetchFn(`${root}/trips/${tripId}/budget`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_budget: newBudget })
      }).then(parseResponse);
    },
    addExpense(tripId, payload) {
      return fetchFn(`${root}/trips/${tripId}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(parseResponse);
    },
    deleteExpense(expenseId) {
      return fetchFn(`${root}/expenses/${expenseId}`, {
        method: "DELETE"
      }).then(parseResponse);
    }
  };
}