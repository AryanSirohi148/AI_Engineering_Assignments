export const STORE_PRODUCTS = Object.freeze([
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 }
]);

const CATEGORY_MAP = new Map([
  ["laptop", "laptop"],
  ["laptops", "laptop"],
  ["notebook", "laptop"],
  ["notebooks", "laptop"],
  ["accessory", "accessories"],
  ["accessories", "accessories"],
  ["peripheral", "accessories"],
  ["peripherals", "accessories"]
]);

export function cleanText(value) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function canonicalizeCategory(category) {
  const cleaned = cleanText(category);
  return CATEGORY_MAP.get(cleaned) ?? cleaned;
}

export function extractRamGB(ramRaw) {
  if (typeof ramRaw === "number") {
    return Number.isFinite(ramRaw) && ramRaw > 0 ? ramRaw : null;
  }
  if (typeof ramRaw !== "string") {
    return null;
  }
  const match = ramRaw.trim().match(/^(\d+(?:\.\d+)?)\s*(?:gb)?$/i);
  if (!match) {
    return null;
  }
  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function formatProduct(item) {
  return {
    ...item,
    ramGB: extractRamGB(item.ram),
    inStock: item.stock > 0
  };
}

function matchProductsByName(productName, catalog) {
  if (typeof productName !== "string" || productName.trim().length === 0) {
    throw new Error("Product name must be a non-empty string.");
  }

  const query = cleanText(productName);
  const exact = catalog.filter((item) => cleanText(item.name) === query);
  if (exact.length > 0) {
    return exact.map(formatProduct);
  }

  const partial = catalog.filter((item) => {
    const itemName = cleanText(item.name);
    return itemName.includes(query) || query.includes(itemName);
  });
  return partial.map(formatProduct);
}

export function searchStoreProduct(productName, catalog = STORE_PRODUCTS) {
  const matches = matchProductsByName(productName, catalog);

  if (matches.length === 0) {
    return {
      found: false,
      query: productName.trim(),
      product: null,
      matches: [],
      availableProducts: catalog.map((item) => item.name),
      currency: "INR"
    };
  }

  if (matches.length === 1) {
    return {
      found: true,
      ambiguous: false,
      query: productName.trim(),
      product: matches[0],
      matches,
      currency: "INR"
    };
  }

  return {
    found: true,
    ambiguous: true,
    query: productName.trim(),
    product: null,
    matches,
    currency: "INR"
  };
}

export function filterStoreProducts({ category, maxPrice, minRamGB }, catalog = STORE_PRODUCTS) {
  if (typeof category !== "string" || category.trim().length === 0) {
    throw new Error("Category must be a non-empty string.");
  }
  if (maxPrice !== undefined && (typeof maxPrice !== "number" || !Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new Error("maxPrice must be a non-negative finite number.");
  }
  if (minRamGB !== undefined && (typeof minRamGB !== "number" || !Number.isFinite(minRamGB) || minRamGB <= 0)) {
    throw new Error("minRamGB must be a positive finite number.");
  }

  const targetCategory = canonicalizeCategory(category);
  const products = catalog
    .filter((item) => canonicalizeCategory(item.category) === targetCategory)
    .filter((item) => (maxPrice === undefined ? true : item.price <= maxPrice))
    .filter((item) => {
      if (minRamGB === undefined) return true;
      const gb = extractRamGB(item.ram);
      return gb !== null && gb >= minRamGB;
    })
    .map(formatProduct)
    .sort((a, b) => a.price - b.price || a.id - b.id);

  return {
    category: targetCategory,
    filtersApplied: {
      maxPrice: maxPrice ?? null,
      minRamGB: minRamGB ?? null
    },
    count: products.length,
    inStockCount: products.filter((p) => p.inStock).length,
    products,
    currency: "INR"
  };
}

export function checkStoreStock(productName, catalog = STORE_PRODUCTS) {
  const matches = matchProductsByName(productName, catalog);

  if (matches.length === 0) {
    return {
      found: false,
      query: productName.trim(),
      inStock: false,
      stock: 0,
      availability: "not_found",
      availableProducts: catalog.map((item) => item.name)
    };
  }

  if (matches.length > 1) {
    return {
      found: true,
      ambiguous: true,
      query: productName.trim(),
      matches: matches.map((item) => ({
        name: item.name,
        stock: item.stock,
        inStock: item.inStock,
        availability: item.inStock ? "in_stock" : "out_of_stock"
      }))
    };
  }

  const product = matches[0];
  return {
    found: true,
    ambiguous: false,
    productName: product.name,
    category: product.category,
    price: product.price,
    stock: product.stock,
    inStock: product.inStock,
    availability: product.inStock ? "in_stock" : "out_of_stock",
    currency: "INR"
  };
}

export function computeBundleTotal({ items, budget }, catalog = STORE_PRODUCTS) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Bundle items must be a non-empty array.");
  }
  if (budget !== undefined && (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0)) {
    throw new Error("Budget must be a non-negative finite number.");
  }

  const qtyByProduct = new Map();
  const lineItems = [];
  const errors = [];

  for (const raw of items) {
    if (!raw || typeof raw !== "object") {
      throw new Error("Each bundle item must be an object.");
    }
    const { productName, quantity } = raw;
    if (typeof productName !== "string" || productName.trim().length === 0) {
      throw new Error("Each bundle item must include productName.");
    }
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Quantity for '${productName.trim()}' must be a positive integer.`);
    }

    const matches = matchProductsByName(productName, catalog);
    if (matches.length === 0) {
      errors.push({ productName: productName.trim(), reason: "Product not found in store catalogue." });
      continue;
    }
    if (matches.length > 1) {
      errors.push({
        productName: productName.trim(),
        reason: `Ambiguous name. Matches: ${matches.map((m) => m.name).join(", ")}`
      });
      continue;
    }

    const product = matches[0];
    const totalQty = (qtyByProduct.get(product.id) ?? 0) + quantity;
    qtyByProduct.set(product.id, totalQty);

    const sufficientStock = totalQty <= product.stock;
    if (!sufficientStock) {
      errors.push({
        productName: product.name,
        reason:
          product.stock === 0
            ? `${product.name} is out of stock.`
            : `Requested quantity (${totalQty}) exceeds stock (${product.stock}).`
      });
    }

    lineItems.push({
      id: product.id,
      name: product.name,
      category: product.category,
      unitPrice: product.price,
      quantity,
      lineTotal: product.price * quantity,
      availableStock: product.stock,
      sufficientStock
    });
  }

  const totalCost = lineItems.reduce((sum, line) => sum + line.lineTotal, 0);
  const res = {
    validBundle: errors.length === 0 && lineItems.length > 0,
    currency: "INR",
    items: lineItems,
    totalCost,
    errors
  };

  if (budget !== undefined) {
    res.budget = budget;
    res.withinBudget = totalCost <= budget;
    res.remainingBudget = totalCost <= budget ? budget - totalCost : 0;
    res.exceedsBy = totalCost > budget ? totalCost - budget : 0;
  }

  return res;
}
