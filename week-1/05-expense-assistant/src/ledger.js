export const STARTER_EXPENSES = Object.freeze([
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 }
]);

export const MONTHLY_BUDGET = 20000;
const CURRENCY = "INR";

export function createLedgerStore() {
  return {
    expenses: STARTER_EXPENSES.map((item) => ({ ...item })),
    monthlyBudget: MONTHLY_BUDGET
  };
}

export function cleanCategory(raw) {
  if (typeof raw !== "string") {
    return "";
  }
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

export function listRecordedCategories(items) {
  const seen = new Set();
  for (const row of items) {
    const cat = cleanCategory(row?.category);
    if (cat) seen.add(cat);
  }
  return [...seen].sort();
}

export function computeTotalExpenses(items) {
  const totalSpent = items.reduce((acc, row) => acc + Number(row.amount || 0), 0);
  return {
    totalSpent,
    transactionCount: items.length,
    currency: CURRENCY
  };
}

export function computeCategoryExpenses(category, items) {
  const target = cleanCategory(category);
  const availableCategories = listRecordedCategories(items);

  if (!target) {
    return {
      found: false,
      requestedCategory: "",
      totalAmount: 0,
      availableCategories,
      currency: CURRENCY,
      message: "Category must be a non-empty string."
    };
  }

  const matched = items.filter((row) => cleanCategory(row.category) === target);
  if (matched.length === 0) {
    return {
      found: false,
      requestedCategory: category.trim(),
      totalAmount: 0,
      availableCategories,
      currency: CURRENCY,
      message: `No recorded expenses found for category "${category.trim()}".`
    };
  }

  const totalAmount = matched.reduce((acc, row) => acc + Number(row.amount || 0), 0);
  return {
    found: true,
    category: target,
    totalAmount,
    transactionCount: matched.length,
    currency: CURRENCY
  };
}

export function computeExpenseBreakdown(items) {
  const totals = new Map();
  for (const row of items) {
    const cat = cleanCategory(row.category);
    if (!cat) continue;
    totals.set(cat, (totals.get(cat) ?? 0) + Number(row.amount || 0));
  }

  const breakdown = [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));

  const totalSpent = breakdown.reduce((acc, row) => acc + row.amount, 0);
  const peak = breakdown.length > 0 ? breakdown[0].amount : 0;
  const highestCategories = breakdown.filter((row) => row.amount === peak);

  return {
    breakdown,
    highestCategory: breakdown[0] ?? null,
    highestCategories,
    totalSpent,
    currency: CURRENCY
  };
}

export function computeBudgetStatus(items, budget, proposedSpend = undefined) {
  const { totalSpent } = computeTotalExpenses(items);
  const remainingBudget = budget - totalSpent;
  const isOverBudget = totalSpent > budget;
  const overBudgetBy = Math.max(0, totalSpent - budget);

  const summary = {
    monthlyBudget: budget,
    totalSpent,
    remainingBudget,
    isOverBudget,
    overBudgetBy,
    currency: CURRENCY
  };

  if (proposedSpend === undefined) {
    return summary;
  }

  if (typeof proposedSpend !== "number" || !Number.isFinite(proposedSpend) || proposedSpend <= 0) {
    throw new Error("proposedSpend must be a positive finite number.");
  }

  const afterSpendTotal = totalSpent + proposedSpend;
  const afterSpendBalance = remainingBudget - proposedSpend;
  const withinBudget = remainingBudget >= proposedSpend;
  const exceedsBy = Math.max(0, proposedSpend - remainingBudget);

  return {
    ...summary,
    proposedSpend,
    afterSpendTotal,
    afterSpendBalance,
    withinBudget,
    exceedsBy
  };
}

export function recordExpense(store, { category, amount }, { authorized = false } = {}) {
  if (authorized !== true) {
    return {
      added: false,
      authorized: false,
      error: "Explicit backend authorization (authorizeAddExpense: true) is required before adding an expense."
    };
  }

  const cleanedCategory = cleanCategory(category);
  if (!cleanedCategory) {
    return {
      added: false,
      authorized: true,
      error: "Category must be a non-empty string."
    };
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return {
      added: false,
      authorized: true,
      error: "Amount must be a positive finite number."
    };
  }

  const nextId = store.expenses.reduce((max, row) => (row.id > max ? row.id : max), 0) + 1;
  const created = { id: nextId, category: cleanedCategory, amount };
  store.expenses.push(created);

  const status = computeBudgetStatus(store.expenses, store.monthlyBudget);
  return {
    added: true,
    authorized: true,
    expense: created,
    totalSpent: status.totalSpent,
    remainingBudget: status.remainingBudget,
    monthlyBudget: status.monthlyBudget,
    currency: CURRENCY,
    persistenceNote: "Stored in memory only; changes reset when the server restarts."
  };
}
