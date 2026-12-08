export const CATEGORY_LABELS = {
  transport: "Транспорт",
  food: "Питание",
  stay: "Проживание",
  other: "Прочее"
};

export function formatMoney(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "0.00";
  }
  return num.toFixed(2);
}

export function formatCategory(category) {
  return CATEGORY_LABELS[category] || category;
}

export function getBudgetStatusText(isOverBudget) {
  return isOverBudget ? "Превышен лимит" : "В рамках бюджета";
}
