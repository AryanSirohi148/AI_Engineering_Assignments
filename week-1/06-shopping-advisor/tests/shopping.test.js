import test from "node:test";
import assert from "node:assert/strict";
import {
  checkStoreStock,
  computeBundleTotal,
  filterStoreProducts,
  searchStoreProduct
} from "../src/catalog.js";
import { buildShoppingTools } from "../src/tools.js";
import { createShoppingResponder } from "../src/ai.js";
import { createShoppingApp } from "../src/http.js";

async function startTestServer(app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("filterStoreProducts applies inclusive maxPrice, RAM filter, and exposes stock metadata", () => {
  const under60k = filterStoreProducts({ category: "laptop", maxPrice: 60000 });
  assert.equal(under60k.count, 3);
  assert.equal(under60k.inStockCount, 2);

  const with16gb = filterStoreProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(
    with16gb.products.map((p) => ({ name: p.name, inStock: p.inStock })),
    [
      { name: "ASUS Vivobook", inStock: true },
      { name: "Dell Inspiron", inStock: false }
    ]
  );
});

test("searchStoreProduct and checkStoreStock return expected availability", () => {
  const mac = searchStoreProduct("MacBook Air");
  assert.equal(mac.found, true);
  assert.equal(mac.product.price, 90000);

  const dell = checkStoreStock("Dell Inspiron");
  assert.equal(dell.found, true);
  assert.equal(dell.inStock, false);
  assert.equal(dell.stock, 0);
});

test("computeBundleTotal verifies combined cost, budget, and stock", () => {
  const bundle = computeBundleTotal({
    items: [
      { productName: "ASUS Vivobook", quantity: 1 },
      { productName: "Logitech Mouse", quantity: 1 }
    ],
    budget: 60000
  });
  assert.equal(bundle.validBundle, true);
  assert.equal(bundle.totalCost, 56500);
  assert.equal(bundle.withinBudget, true);
  assert.equal(bundle.remainingBudget, 3500);
});

test("shopping tools validate schemas", async () => {
  const tools = buildShoppingTools();
  const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
  const res = JSON.parse(await byName.search_product.invoke({ productName: "MacBook Air" }));
  assert.equal(res.product.price, 90000);
  await assert.rejects(() => byName.filter_products.invoke({ category: "laptop", maxPrice: -5 }));
});

test("POST /shopping/chat validates prompt and extracts final text", async () => {
  const answerShoppingQuery = createShoppingResponder({
    agent: {
      invoke: async () => ({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "The ASUS Vivobook is INR 55,000 with 16GB RAM and 5 in stock." }
        ]
      })
    }
  });
  const app = createShoppingApp({ answerShoppingQuery });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const bad = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " })
    });
    assert.equal(bad.status, 400);

    const ok = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Recommend an available 16GB laptop within INR 60,000" })
    });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.match(body.response, /ASUS Vivobook/);
  } finally {
    server.close();
  }
});
