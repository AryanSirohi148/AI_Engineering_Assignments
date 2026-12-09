import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  checkStoreStock,
  computeBundleTotal,
  filterStoreProducts,
  searchStoreProduct,
  STORE_PRODUCTS
} from "./catalog.js";

export function buildShoppingTools(catalog = STORE_PRODUCTS) {
  const searchProductTool = tool(
    async ({ productName }) => {
      console.log("[Tool Call] search_product", JSON.stringify({ productName }));
      const res = searchStoreProduct(productName, catalog);
      console.log("[Tool Output] search_product", JSON.stringify({ found: res.found, query: res.query }));
      return JSON.stringify(res);
    },
    {
      name: "search_product",
      description:
        "Retrieve a product from the internal store catalogue by name to inspect its INR price, category, RAM, and stock.",
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1, "productName must be non-empty.")
          .describe("Product name to look up, e.g. 'MacBook Air'.")
      })
    }
  );

  const filterProductsTool = tool(
    async ({ category, maxPrice, minRamGB }) => {
      console.log("[Tool Call] filter_products", JSON.stringify({ category, maxPrice, minRamGB }));
      const res = filterStoreProducts({ category, maxPrice, minRamGB }, catalog);
      console.log("[Tool Output] filter_products", JSON.stringify({ count: res.count, inStockCount: res.inStockCount }));
      return JSON.stringify(res);
    },
    {
      name: "filter_products",
      description:
        "Filter internal store products by category ('laptop' or 'accessories'), optional inclusive maxPrice in INR, and optional minRamGB. Returns matching products with stock metadata.",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1, "category must be non-empty.")
          .describe("Product category, e.g. 'laptop' or 'accessories'."),
        maxPrice: z
          .number()
          .nonnegative()
          .finite()
          .optional()
          .describe("Optional inclusive maximum price in INR."),
        minRamGB: z
          .number()
          .positive()
          .finite()
          .optional()
          .describe("Optional minimum RAM capacity in GB, e.g. 16.")
      })
    }
  );

  const checkStockTool = tool(
    async ({ productName }) => {
      console.log("[Tool Call] check_stock", JSON.stringify({ productName }));
      const res = checkStoreStock(productName, catalog);
      console.log("[Tool Output] check_stock", JSON.stringify({ found: res.found, inStock: res.inStock }));
      return JSON.stringify(res);
    },
    {
      name: "check_stock",
      description: "Check stock availability and exact remaining units for a store product.",
      schema: z.object({
        productName: z
          .string()
          .trim()
          .min(1, "productName must be non-empty.")
          .describe("Product name to check availability for, e.g. 'Dell Inspiron'.")
      })
    }
  );

  const calculateBundleCostTool = tool(
    async ({ items, budget }) => {
      console.log("[Tool Call] calculate_bundle_cost", JSON.stringify({ items, budget }));
      const res = computeBundleTotal({ items, budget }, catalog);
      console.log("[Tool Output] calculate_bundle_cost", JSON.stringify({ validBundle: res.validBundle, totalCost: res.totalCost }));
      return JSON.stringify(res);
    },
    {
      name: "calculate_bundle_cost",
      description:
        "Bonus tool: Compute combined INR cost for multiple store products with quantities, verify stock sufficiency, and compare against an optional budget.",
      schema: z.object({
        items: z
          .array(
            z.object({
              productName: z.string().trim().min(1).describe("Store product name."),
              quantity: z.number().int().positive().describe("Positive integer quantity.")
            })
          )
          .min(1, "At least one item is required."),
        budget: z.number().nonnegative().finite().optional().describe("Optional maximum INR budget.")
      })
    }
  );

  return [searchProductTool, filterProductsTool, checkStockTool, calculateBundleCostTool];
}
