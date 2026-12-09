import { AsyncLocalStorage } from "node:async_hooks";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  computeBudgetStatus,
  computeCategoryExpenses,
  computeExpenseBreakdown,
  computeTotalExpenses,
  createLedgerStore,
  recordExpense
} from "./ledger.js";

export const requestAuthContext = new AsyncLocalStorage();

export function buildExpenseTools(
  store = createLedgerStore(),
  { isAuthorized = () => requestAuthContext.getStore()?.authorizeAddExpense === true } = {}
) {
  const getTotalExpensesTool = tool(
    async () => {
      console.log("[Tool Call] get_total_expenses {}");
      const res = computeTotalExpenses(store.expenses);
      console.log("[Tool Output] get_total_expenses", JSON.stringify(res));
      return JSON.stringify(res);
    },
    {
      name: "get_total_expenses",
      description: "Compute total expenditure in INR across all recorded monthly expenses.",
      schema: z.object({})
    }
  );

  const getCategoryExpensesTool = tool(
    async ({ category }) => {
      console.log("[Tool Call] get_category_expenses", JSON.stringify({ category }));
      const res = computeCategoryExpenses(category, store.expenses);
      console.log("[Tool Output] get_category_expenses", JSON.stringify(res));
      return JSON.stringify(res);
    },
    {
      name: "get_category_expenses",
      description:
        "Compute total spending in INR for a specific category (e.g. food, travel, shopping, entertainment, utilities) or report if none exist.",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1, "Category cannot be empty.")
          .describe("Expense category name to query.")
      })
    }
  );

  const getExpenseBreakdownTool = tool(
    async () => {
      console.log("[Tool Call] get_expense_breakdown {}");
      const res = computeExpenseBreakdown(store.expenses);
      console.log("[Tool Output] get_expense_breakdown", JSON.stringify(res));
      return JSON.stringify(res);
    },
    {
      name: "get_expense_breakdown",
      description:
        "Group expenses by category (accumulating INR amounts, sorted descending) and identify the highest spending category.",
      schema: z.object({})
    }
  );

  const getBudgetStatusTool = tool(
    async ({ proposedSpend }) => {
      console.log(
        "[Tool Call] get_budget_status",
        JSON.stringify(proposedSpend !== undefined ? { proposedSpend } : {})
      );
      const res = computeBudgetStatus(store.expenses, store.monthlyBudget, proposedSpend);
      console.log("[Tool Output] get_budget_status", JSON.stringify(res));
      return JSON.stringify(res);
    },
    {
      name: "get_budget_status",
      description:
        "Return monthly budget, total spent, and remaining balance in INR. Pass proposedSpend when evaluating whether an additional purchase fits in the budget.",
      schema: z.object({
        proposedSpend: z
          .number()
          .positive("proposedSpend must be positive.")
          .finite()
          .optional()
          .describe("Optional proposed additional INR spend to check against remaining budget.")
      })
    }
  );

  const addExpenseTool = tool(
    async ({ category, amount }) => {
      console.log("[Tool Call] add_expense", JSON.stringify({ category, amount }));
      const res = recordExpense(store, { category, amount }, { authorized: isAuthorized() === true });
      console.log("[Tool Output] add_expense", JSON.stringify(res));
      return JSON.stringify(res);
    },
    {
      name: "add_expense",
      description:
        "Bonus tool: Add a new expense record (category and positive INR amount) to in-memory storage. Requires backend authorization (authorizeAddExpense: true); resets on server restart.",
      schema: z.object({
        category: z.string().trim().min(1, "Category cannot be empty.").describe("Expense category."),
        amount: z.number().positive("Amount must be positive.").finite().describe("Positive INR amount.")
      })
    }
  );

  return [
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
    addExpenseTool
  ];
}
