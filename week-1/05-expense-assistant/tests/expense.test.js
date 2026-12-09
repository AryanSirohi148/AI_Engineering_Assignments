import test from "node:test";
import assert from "node:assert/strict";
import {
  computeBudgetStatus,
  computeCategoryExpenses,
  computeExpenseBreakdown,
  computeTotalExpenses,
  createLedgerStore,
  recordExpense
} from "../src/ledger.js";
import { buildExpenseTools } from "../src/tools.js";
import { createExpenseResponder } from "../src/ai.js";
import { createExpenseApp } from "../src/http.js";

async function startTestServer(app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("deterministic ledger matches reference totals", () => {
  const store = createLedgerStore();
  assert.equal(computeTotalExpenses(store.expenses).totalSpent, 13500);
  assert.equal(computeCategoryExpenses("food", store.expenses).totalAmount, 2200);
  assert.equal(computeCategoryExpenses("rent", store.expenses).found, false);

  const breakdown = computeExpenseBreakdown(store.expenses);
  assert.equal(breakdown.highestCategory.category, "shopping");
  assert.equal(breakdown.highestCategory.amount, 5500);

  const budget = computeBudgetStatus(store.expenses, store.monthlyBudget, 8000);
  assert.equal(budget.remainingBudget, 6500);
  assert.equal(budget.withinBudget, false);
  assert.equal(budget.exceedsBy, 1500);
});

test("recordExpense enforces backend authorization and positive numbers", () => {
  const store = createLedgerStore();
  const denied = recordExpense(store, { category: "food", amount: 500 }, { authorized: false });
  assert.equal(denied.added, false);

  const allowed = recordExpense(store, { category: "food", amount: 500 }, { authorized: true });
  assert.equal(allowed.added, true);
  assert.equal(allowed.totalSpent, 14000);
  assert.equal(allowed.remainingBudget, 6000);
});

test("expense tools validate schemas", async () => {
  const tools = buildExpenseTools(createLedgerStore());
  const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
  const totalRes = JSON.parse(await byName.get_total_expenses.invoke({}));
  assert.equal(totalRes.totalSpent, 13500);
  await assert.rejects(() => byName.get_budget_status.invoke({ proposedSpend: -100 }));
});

test("POST /expenses/chat validates and responds", async () => {
  const answerExpenseQuery = createExpenseResponder({
    agent: {
      invoke: async () => ({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "Total spent is INR 13,500 and remaining budget is INR 6,500." }
        ]
      })
    }
  });
  const app = createExpenseApp({ answerExpenseQuery });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const bad = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " })
    });
    assert.equal(bad.status, 400);

    const ok = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "How much have I spent?" })
    });
    assert.equal(ok.status, 200);
    const data = await ok.json();
    assert.match(data.response, /13,500/);
  } finally {
    server.close();
  }
});
