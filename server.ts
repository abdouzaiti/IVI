import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import {
  SupabaseRlsError,
  SupabaseSchemaMissingError,
  isSupabaseConfigured,
  sbCompareAndSwapStock,
  sbDeleteOrder,
  sbGetOrderById,
  sbInsertOrder,
  sbListOrders,
  sbListProducts,
  sbUpdateOrderStatus,
  sbUpdateProduct,
  type OrderStatus,
  type StoreData,
  type StoredOrder,
  type StoredOrderItem,
  type StoredProduct,
} from "./supabaseStore.ts";

let supabaseFallbackUntil = 0;
let supabaseFallbackReason: "schema" | "rls" | null = null;

function shouldUseSupabase(): boolean {
  if (!isSupabaseConfigured()) return false;
  return Date.now() >= supabaseFallbackUntil;
}

function handleSupabaseFallbackError(err: unknown): boolean {
  if (err instanceof SupabaseSchemaMissingError) {
    supabaseFallbackUntil = Date.now() + 30_000;
    if (supabaseFallbackReason !== "schema") {
      supabaseFallbackReason = "schema";
      console.warn(
        "Supabase tables (public.ivi_products, public.ivi_orders) are not created yet. Run supabase/schema.sql in your Supabase SQL Editor — using local store until they are available.",
      );
    }
    return true;
  }
  if (err instanceof SupabaseRlsError) {
    supabaseFallbackUntil = Date.now() + 30_000;
    if (supabaseFallbackReason !== "rls") {
      supabaseFallbackReason = "rls";
      console.warn(
        "Supabase blocked access because SUPABASE_SERVICE_ROLE_KEY appears to be an anon/publishable key instead of the service_role secret key. Update SUPABASE_SERVICE_ROLE_KEY in Secrets (do not disable RLS) — using local store until updated.",
      );
    }
    return true;
  }
  return false;
}

function markSupabaseHealthy(): void {
  if (supabaseFallbackReason !== null) {
    supabaseFallbackReason = null;
    supabaseFallbackUntil = 0;
    console.log("Supabase connected with valid service_role access — live Supabase sync is now active.");
  }
}

interface SessionRecord {
  username: "abdou" | "mohamed";
  displayName: string;
  expiresAt: number;
}

interface AdminAccount {
  username: "abdou" | "mohamed";
  displayName: string;
  envVar: "ADMIN_ABDOU_PASSWORD" | "ADMIN_MOHAMED_PASSWORD";
  passwordHash: string;
}

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, ".data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];
const VALID_SIZES = new Set(["S", "M", "L", "XL"]);
const SHIPPING_FREE_THRESHOLD = 6000;
const SHIPPING_FLAT_FEE = 500;

// Admin accounts use salted scrypt hashes (never plaintext passwords in source).
// Optional process.env overrides allow rotating passwords in Secrets anytime.
const ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    username: "abdou",
    displayName: "Abdou",
    envVar: "ADMIN_ABDOU_PASSWORD",
    passwordHash:
      "6a6092d85cdb5bbcfaac3e08734014ff:9645dc2fb4617477ebf4fbb27341b6da90812c1b90de07aad99fb85679a0bc60624e7bce78bfad963058e14a44dc686dfdb192d8c0504269cbb6b166437ca1cf",
  },
  {
    username: "mohamed",
    displayName: "Mohamed",
    envVar: "ADMIN_MOHAMED_PASSWORD",
    passwordHash:
      "0c5337dd5ba015c4b9ed0499355ab3ad:75081b9dd9fdcc9e09f63639da90d6a38ed72d3fbb93360f21c0211102c378682fdbaa978fa94217e2eed6925e645b406229413616a036965dacefcd0f5f835a",
  },
];

const INITIAL_PRODUCTS: StoredProduct[] = [
  {
    id: "mosta-run-club-tee-white",
    name: "Mosta Run Club Tee — White",
    category: "Run Tees",
    image: "/whitefront.png",
    buyingPrice: 1100,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 14,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
  {
    id: "mosta-run-club-tee-black",
    name: "Mosta Run Club Tee — Black",
    category: "Run Tees",
    image: "/blackfront.png",
    buyingPrice: 1100,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 10,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
  {
    id: "mosta-run-club-tee-white-pink",
    name: "Mosta Run Club Tee — White / Pink",
    category: "Run Tees",
    image: "/whitepinkfront.png",
    buyingPrice: 1100,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 8,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
  {
    id: "mosta-run-club-tee-red",
    name: "Mosta Run Club Tee — Marathon Red",
    category: "Run Tees",
    image: "/redfront.png",
    buyingPrice: 1000,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 12,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
  {
    id: "mosta-run-club-tee-yellow",
    name: "Mosta Run Club Tee — Montpellier Yellow",
    category: "Run Tees",
    image: "/yellowfront.png",
    buyingPrice: 1000,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 9,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
  {
    id: "mosta-run-club-windbreaker-lime",
    name: "Mosta Run Club Running Shell — Volt",
    category: "Outerwear",
    image: "/jacketfront.png",
    buyingPrice: 1350,
    sellingPrice: 2000,
    discountPercent: 0,
    quantity: 6,
    currency: "DA",
    updatedAt: new Date().toISOString(),
    updatedBy: "system",
  },
];

function computeFinalPrice(sellingPrice: number, discountPercent: number): number {
  const safeBase = Math.max(0, Math.round(sellingPrice));
  const safeDiscount = Math.min(90, Math.max(0, Math.round(discountPercent)));
  if (safeDiscount <= 0) return safeBase;
  return Math.max(0, Math.round(safeBase * (1 - safeDiscount / 100)));
}

function readStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const seed: StoreData = { products: INITIAL_PRODUCTS, orders: [] };
      writeStore(seed);
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const products = Array.isArray(parsed.products) ? parsed.products : INITIAL_PRODUCTS;
    const orders = Array.isArray(parsed.orders) ? parsed.orders : [];

    // Ensure every base garment exists in case new articles are introduced later.
    const existingIds = new Set(products.map((p) => p.id));
    for (const seedItem of INITIAL_PRODUCTS) {
      if (!existingIds.has(seedItem.id)) {
        products.push(seedItem);
      }
    }
    return { products, orders };
  } catch {
    return { products: INITIAL_PRODUCTS, orders: [] };
  }
}

function writeStore(data: StoreData): void {
  if (process.env.VERCEL) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured on Vercel");
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

function toPublicCatalog(products: StoredProduct[]) {
  return products.map((p) => ({
    id: p.id,
    sellingPrice: p.sellingPrice,
    discountPercent: p.discountPercent,
    finalPrice: computeFinalPrice(p.sellingPrice, p.discountPercent),
    quantity: p.quantity,
    inStock: p.quantity > 0,
    currency: p.currency,
  }));
}

function verifyPassword(account: AdminAccount, candidate: string): boolean {
  if (typeof candidate !== "string" || candidate.length === 0 || candidate.length > 128) {
    return false;
  }

  const envOverride = process.env[account.envVar];
  if (typeof envOverride === "string" && envOverride.trim().length > 0) {
    const a = crypto.createHash("sha256").update(candidate).digest();
    const b = crypto.createHash("sha256").update(envOverride).digest();
    return crypto.timingSafeEqual(a, b);
  }

  const parts = account.passwordHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, storedHex] = parts;
  const storedBuf = Buffer.from(storedHex, "hex");
  const derived = crypto.scryptSync(candidate, salt, storedBuf.length);
  return storedBuf.length === derived.length && crypto.timingSafeEqual(storedBuf, derived);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

// Stateless HMAC-SHA256 session tokens (works across all Vercel serverless instances)
const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) {
    return crypto.createHash("sha256").update(configured).digest();
  }
  // Deterministic server-side fallback derived from server-only env/hashes so
  // serverless instances validate tokens consistently even without SESSION_SECRET.
  const material = [
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "",
    ...ADMIN_ACCOUNTS.map((a) => a.passwordHash),
  ].join("|");
  return crypto.createHash("sha256").update(`ivi-session:${material}`).digest();
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signSessionToken(session: SessionRecord): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function checkLoginRateLimit(key: string): boolean {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec || rec.resetAt < now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 12;
}

function extractSession(req: Request): SessionRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  if (revokedTokens.has(hashToken(token))) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const record = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionRecord;
    if (
      !record ||
      (record.username !== "abdou" && record.username !== "mohamed") ||
      typeof record.displayName !== "string" ||
      typeof record.expiresAt !== "number"
    ) {
      return null;
    }
    if (Date.now() > record.expiresAt) return null;
    return record;
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = extractSession(req);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.locals.admin = session;
  next();
}

function buildAdminSummary(data: StoreData) {
  let revenue = 0;
  let profit = 0;
  let pendingOrders = 0;
  for (const order of data.orders) {
    if (order.status !== "cancelled") {
      revenue += order.total;
      profit += order.profit;
    }
    if (order.status === "pending") {
      pendingOrders += 1;
    }
  }
  let totalStock = 0;
  let outOfStockCount = 0;
  let lowStockCount = 0;
  for (const product of data.products) {
    totalStock += product.quantity;
    if (product.quantity <= 0) outOfStockCount += 1;
    else if (product.quantity <= 3) lowStockCount += 1;
  }
  return {
    revenue,
    profit,
    totalOrders: data.orders.length,
    pendingOrders,
    totalStock,
    outOfStockCount,
    lowStockCount,
  };
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));

// Public storefront catalog (exposes only selling price, discount, final price & stock)
app.get("/api/catalog", async (_req, res) => {
  try {
    let products: StoredProduct[];
    if (shouldUseSupabase()) {
      try {
        products = await sbListProducts(INITIAL_PRODUCTS);
        markSupabaseHealthy();
      } catch (sbErr) {
        if (handleSupabaseFallbackError(sbErr)) {
          products = readStore().products;
        } else {
          throw sbErr;
        }
      }
    } else {
      products = readStore().products;
    }
    res.setHeader("Cache-Control", "no-store");
    res.json({ products: toPublicCatalog(products) });
  } catch (err) {
    console.error("Failed to load catalog:", err);
    res.status(500).json({ error: "Unable to load catalog" });
  }
});

// Public customer checkout: validates stock & computes authoritative prices/profit on server
app.post("/api/orders", async (req, res) => {
  const body = req.body as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request payload" });
    return;
  }

  const customerName = sanitizeText(body.customerName, 120);
  const customerEmail = sanitizeText(body.customerEmail, 160);
  const customerPhone = sanitizeText(body.customerPhone, 40);
  const shippingCity = sanitizeText(body.shippingCity, 120);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !customerEmail || !shippingCity) {
    res.status(400).json({ error: "Missing required customer details" });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    res.status(400).json({ error: "Invalid email address" });
    return;
  }
  if (rawItems.length === 0 || rawItems.length > 30) {
    res.status(400).json({ error: "Order must contain between 1 and 30 line items" });
    return;
  }

  try {
    let useSupabase = shouldUseSupabase();
    let products: StoredProduct[];
    let store: StoreData | null = null;
    if (useSupabase) {
      try {
        products = await sbListProducts(INITIAL_PRODUCTS);
        markSupabaseHealthy();
      } catch (sbErr) {
        if (handleSupabaseFallbackError(sbErr)) {
          useSupabase = false;
          store = readStore();
          products = store.products;
        } else {
          throw sbErr;
        }
      }
    } else {
      store = readStore();
      products = store.products;
    }
    const productMap = new Map(products.map((p) => [p.id, p]));
    const requestedTotals = new Map<string, number>();
    const orderItems: StoredOrderItem[] = [];

    for (const raw of rawItems) {
      if (!raw || typeof raw !== "object") {
        res.status(400).json({ error: "Invalid line item" });
        return;
      }
      const entry = raw as Record<string, unknown>;
      const id = sanitizeText(entry.id, 100);
      const size = sanitizeText(entry.size, 8);
      const qty = Number(entry.quantity);

      if (!id || !VALID_SIZES.has(size) || !Number.isInteger(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: "Invalid item specification" });
        return;
      }

      const product = productMap.get(id);
      if (!product) {
        res.status(404).json({ error: `Product not found: ${id}` });
        return;
      }

      const nextReqQty = (requestedTotals.get(id) ?? 0) + qty;
      requestedTotals.set(id, nextReqQty);
      if (nextReqQty > product.quantity) {
        res.status(409).json({
          error: "INSUFFICIENT_STOCK",
          productId: product.id,
          productName: product.name,
          available: product.quantity,
        });
        return;
      }

      const unitPrice = computeFinalPrice(product.sellingPrice, product.discountPercent);
      orderItems.push({
        id: product.id,
        name: product.name,
        size,
        quantity: qty,
        basePrice: product.sellingPrice,
        discountPercent: product.discountPercent,
        unitPrice,
        buyingPrice: product.buyingPrice,
        image: product.image,
      });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = subtotal >= SHIPPING_FREE_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT_FEE;
    const total = subtotal + shipping;
    const profit = orderItems.reduce(
      (sum, item) => sum + (item.unitPrice - item.buyingPrice) * item.quantity,
      0,
    );

    const nowIso = new Date().toISOString();
    const ref = `IVI-${crypto.randomInt(1000, 9999)}`;
    const order: StoredOrder = {
      id: crypto.randomUUID(),
      ref,
      customerName,
      customerEmail,
      customerPhone,
      shippingCity,
      items: orderItems,
      subtotal,
      shipping,
      total,
      profit,
      status: "pending",
      createdAt: nowIso,
    };

    if (useSupabase) {
      // Optimistically deduct stock per product and roll back if any concurrent update collides
      const applied: Array<{ id: string; prevQty: number; nextQty: number }> = [];
      for (const [id, used] of requestedTotals.entries()) {
        const product = productMap.get(id)!;
        const prevQty = product.quantity;
        const nextQty = prevQty - used;
        const ok = await sbCompareAndSwapStock(id, prevQty, nextQty, nowIso);
        if (!ok) {
          for (const prev of applied) {
            await sbCompareAndSwapStock(prev.id, prev.nextQty, prev.prevQty, new Date().toISOString()).catch(
              () => undefined,
            );
          }
          res.status(409).json({
            error: "INSUFFICIENT_STOCK",
            productId: product.id,
            productName: product.name,
            available: product.quantity,
          });
          return;
        }
        applied.push({ id, prevQty, nextQty });
        product.quantity = nextQty;
        product.updatedAt = nowIso;
      }

      try {
        await sbInsertOrder(order);
      } catch (insertErr) {
        for (const prev of applied) {
          await sbCompareAndSwapStock(prev.id, prev.nextQty, prev.prevQty, new Date().toISOString()).catch(
            () => undefined,
          );
        }
        throw insertErr;
      }

      res.status(201).json({
        orderRef: ref,
        total,
        products: toPublicCatalog(products),
      });
      return;
    }

    // Local JSON fallback store
    for (const [id, used] of requestedTotals.entries()) {
      const product = productMap.get(id);
      if (product) {
        product.quantity = Math.max(0, product.quantity - used);
        product.updatedAt = nowIso;
      }
    }
    store!.orders.unshift(order);
    writeStore(store!);

    res.status(201).json({
      orderRef: ref,
      total,
      products: toPublicCatalog(store!.products),
    });
  } catch (err) {
    console.error("Failed to create order:", err);
    res.status(500).json({ error: "Unable to place order" });
  }
});

// Admin authentication
app.post("/api/admin/login", (req, res) => {
  const clientKey = req.ip || "local";
  if (!checkLoginRateLimit(clientKey)) {
    res.status(429).json({ error: "TOO_MANY_ATTEMPTS" });
    return;
  }

  const body = req.body as Record<string, unknown> | null;
  const username = sanitizeText(body?.username, 40).toLowerCase();
  const password = typeof body?.password === "string" ? body.password : "";

  const account = ADMIN_ACCOUNTS.find((a) => a.username === username);
  if (!account || !verifyPassword(account, password)) {
    res.status(401).json({ error: "INVALID_CREDENTIALS" });
    return;
  }

  const session: SessionRecord = {
    username: account.username,
    displayName: account.displayName,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  const token = signSessionToken(session);

  res.json({
    token,
    admin: {
      username: account.username,
      displayName: account.displayName,
    },
  });
});

app.post("/api/admin/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    revokedTokens.add(hashToken(authHeader.slice(7).trim()));
  }
  res.json({ ok: true });
});

// Protected admin dashboard read
app.get("/api/admin/dashboard", requireAdmin, async (_req, res) => {
  try {
    let data: StoreData;
    if (shouldUseSupabase()) {
      try {
        const [products, orders] = await Promise.all([
          sbListProducts(INITIAL_PRODUCTS),
          sbListOrders(),
        ]);
        markSupabaseHealthy();
        data = { products, orders };
      } catch (sbErr) {
        if (handleSupabaseFallbackError(sbErr)) {
          data = readStore();
        } else {
          throw sbErr;
        }
      }
    } else {
      data = readStore();
    }
    res.setHeader("Cache-Control", "no-store");
    res.json({
      products: data.products.map((p) => ({
        ...p,
        finalPrice: computeFinalPrice(p.sellingPrice, p.discountPercent),
        marginPerUnit: computeFinalPrice(p.sellingPrice, p.discountPercent) - p.buyingPrice,
      })),
      orders: data.orders,
      summary: buildAdminSummary(data),
      catalog: toPublicCatalog(data.products),
    });
  } catch (err) {
    console.error("Failed to load admin dashboard:", err);
    res.status(500).json({ error: "Unable to load dashboard" });
  }
});

// Protected admin article update (buying price, selling price, discount percent, stock quantity)
app.patch("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const id = sanitizeText(req.params.id, 100);
  const body = req.body as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request payload" });
    return;
  }

  const patch: {
    buyingPrice?: number;
    sellingPrice?: number;
    discountPercent?: number;
    quantity?: number;
  } = {};

  if (body.buyingPrice !== undefined) {
    const val = Number(body.buyingPrice);
    if (!Number.isFinite(val) || val < 0 || val > 5_000_000) {
      res.status(400).json({ error: "Invalid buying price" });
      return;
    }
    patch.buyingPrice = Math.round(val);
  }

  if (body.sellingPrice !== undefined) {
    const val = Number(body.sellingPrice);
    if (!Number.isFinite(val) || val < 0 || val > 5_000_000) {
      res.status(400).json({ error: "Invalid selling price" });
      return;
    }
    patch.sellingPrice = Math.round(val);
  }

  if (body.discountPercent !== undefined) {
    const val = Number(body.discountPercent);
    if (!Number.isFinite(val) || val < 0 || val > 90) {
      res.status(400).json({ error: "Discount must be between 0 and 90" });
      return;
    }
    patch.discountPercent = Math.round(val);
  }

  if (body.quantity !== undefined) {
    const val = Number(body.quantity);
    if (!Number.isInteger(val) || val < 0 || val > 100_000) {
      res.status(400).json({ error: "Quantity must be a non-negative integer" });
      return;
    }
    patch.quantity = val;
  }

  const admin = res.locals.admin as SessionRecord;
  const updatedAt = new Date().toISOString();

  try {
    if (shouldUseSupabase()) {
      try {
        const updated = await sbUpdateProduct(id, {
          ...patch,
          updatedAt,
          updatedBy: admin.username,
        });
        markSupabaseHealthy();
        if (!updated) {
          res.status(404).json({ error: "Product not found" });
          return;
        }
        const [products, orders] = await Promise.all([
          sbListProducts(INITIAL_PRODUCTS),
          sbListOrders(),
        ]);
        res.json({
          product: {
            ...updated,
            finalPrice: computeFinalPrice(updated.sellingPrice, updated.discountPercent),
            marginPerUnit:
              computeFinalPrice(updated.sellingPrice, updated.discountPercent) - updated.buyingPrice,
          },
          catalog: toPublicCatalog(products),
          summary: buildAdminSummary({ products, orders }),
        });
        return;
      } catch (sbErr) {
        if (!handleSupabaseFallbackError(sbErr)) {
          throw sbErr;
        }
      }
    }

    const store = readStore();
    const product = store.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    if (patch.buyingPrice !== undefined) product.buyingPrice = patch.buyingPrice;
    if (patch.sellingPrice !== undefined) product.sellingPrice = patch.sellingPrice;
    if (patch.discountPercent !== undefined) product.discountPercent = patch.discountPercent;
    if (patch.quantity !== undefined) product.quantity = patch.quantity;
    product.updatedAt = updatedAt;
    product.updatedBy = admin.username;
    writeStore(store);

    res.json({
      product: {
        ...product,
        finalPrice: computeFinalPrice(product.sellingPrice, product.discountPercent),
        marginPerUnit:
          computeFinalPrice(product.sellingPrice, product.discountPercent) - product.buyingPrice,
      },
      catalog: toPublicCatalog(store.products),
      summary: buildAdminSummary(store),
    });
  } catch (err) {
    console.error("Failed to update product:", err);
    res.status(500).json({ error: "Unable to update product" });
  }
});

// Protected order status transition (restores stock when cancelling, re-deducts when reopening)
app.patch("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const id = sanitizeText(req.params.id, 100);
  const body = req.body as Record<string, unknown> | null;
  const nextStatus = sanitizeText(body?.status, 24) as OrderStatus;
  if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
    res.status(400).json({ error: "Invalid order status" });
    return;
  }

  try {
    if (shouldUseSupabase()) {
      let schemaMissing = false;
      let order: StoredOrder | null = null;
      try {
        order = await sbGetOrderById(id);
        markSupabaseHealthy();
      } catch (sbErr) {
        if (handleSupabaseFallbackError(sbErr)) {
          schemaMissing = true;
        } else {
          throw sbErr;
        }
      }

      if (!schemaMissing) {
        if (!order) {
          res.status(404).json({ error: "Order not found" });
          return;
        }

        const prevStatus = order.status;
        if (prevStatus !== nextStatus) {
          const products = await sbListProducts(INITIAL_PRODUCTS);
          const productMap = new Map(products.map((p) => [p.id, p]));
          const requiredById = new Map<string, number>();
          for (const item of order.items) {
            requiredById.set(item.id, (requiredById.get(item.id) ?? 0) + item.quantity);
          }

          const nowIso = new Date().toISOString();
          const applied: Array<{ id: string; prevQty: number; nextQty: number }> = [];

          if (nextStatus === "cancelled" && prevStatus !== "cancelled") {
            for (const [itemId, restored] of requiredById.entries()) {
              const p = productMap.get(itemId);
              if (!p) continue;
              const ok = await sbCompareAndSwapStock(itemId, p.quantity, p.quantity + restored, nowIso);
              if (!ok) {
                for (const prev of applied) {
                  await sbCompareAndSwapStock(prev.id, prev.nextQty, prev.prevQty, new Date().toISOString()).catch(
                    () => undefined,
                  );
                }
                res.status(409).json({ error: "STOCK_CONFLICT" });
                return;
              }
              applied.push({ id: itemId, prevQty: p.quantity, nextQty: p.quantity + restored });
            }
          } else if (prevStatus === "cancelled" && nextStatus !== "cancelled") {
            for (const [itemId, needed] of requiredById.entries()) {
              const p = productMap.get(itemId);
              if (!p || p.quantity < needed) {
                res.status(409).json({ error: "INSUFFICIENT_STOCK_TO_RESTORE" });
                return;
              }
            }
            for (const [itemId, needed] of requiredById.entries()) {
              const p = productMap.get(itemId)!;
              const ok = await sbCompareAndSwapStock(itemId, p.quantity, p.quantity - needed, nowIso);
              if (!ok) {
                for (const prev of applied) {
                  await sbCompareAndSwapStock(prev.id, prev.nextQty, prev.prevQty, new Date().toISOString()).catch(
                    () => undefined,
                  );
                }
                res.status(409).json({ error: "INSUFFICIENT_STOCK_TO_RESTORE" });
                return;
              }
              applied.push({ id: itemId, prevQty: p.quantity, nextQty: p.quantity - needed });
            }
          }

          await sbUpdateOrderStatus(id, nextStatus);
        }

        const [updatedOrder, products, orders] = await Promise.all([
          sbGetOrderById(id),
          sbListProducts(INITIAL_PRODUCTS),
          sbListOrders(),
        ]);
        res.json({
          order: updatedOrder,
          catalog: toPublicCatalog(products),
          products: products.map((p) => ({
            ...p,
            finalPrice: computeFinalPrice(p.sellingPrice, p.discountPercent),
            marginPerUnit: computeFinalPrice(p.sellingPrice, p.discountPercent) - p.buyingPrice,
          })),
          summary: buildAdminSummary({ products, orders }),
        });
        return;
      }
    }

    const store = readStore();
    const order = store.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    const prevStatus = order.status;
    if (prevStatus !== nextStatus) {
      const productMap = new Map(store.products.map((p) => [p.id, p]));
      if (nextStatus === "cancelled" && prevStatus !== "cancelled") {
        for (const item of order.items) {
          const p = productMap.get(item.id);
          if (p) {
            p.quantity += item.quantity;
            p.updatedAt = new Date().toISOString();
          }
        }
      } else if (prevStatus === "cancelled" && nextStatus !== "cancelled") {
        const requiredById = new Map<string, number>();
        for (const item of order.items) {
          requiredById.set(item.id, (requiredById.get(item.id) ?? 0) + item.quantity);
        }
        for (const [itemId, needed] of requiredById.entries()) {
          const p = productMap.get(itemId);
          if (!p || p.quantity < needed) {
            res.status(409).json({ error: "INSUFFICIENT_STOCK_TO_RESTORE" });
            return;
          }
        }
        for (const [itemId, needed] of requiredById.entries()) {
          const p = productMap.get(itemId);
          if (p) {
            p.quantity -= needed;
            p.updatedAt = new Date().toISOString();
          }
        }
      }
      order.status = nextStatus;
      writeStore(store);
    }

    res.json({
      order,
      catalog: toPublicCatalog(store.products),
      products: store.products.map((p) => ({
        ...p,
        finalPrice: computeFinalPrice(p.sellingPrice, p.discountPercent),
        marginPerUnit: computeFinalPrice(p.sellingPrice, p.discountPercent) - p.buyingPrice,
      })),
      summary: buildAdminSummary(store),
    });
  } catch (err) {
    console.error("Failed to update order status:", err);
    res.status(500).json({ error: "Unable to update order" });
  }
});

// Protected order delete
app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const id = sanitizeText(req.params.id, 100);
  try {
    if (shouldUseSupabase()) {
      try {
        const deleted = await sbDeleteOrder(id);
        markSupabaseHealthy();
        if (!deleted) {
          res.status(404).json({ error: "Order not found" });
          return;
        }
        const [products, orders] = await Promise.all([
          sbListProducts(INITIAL_PRODUCTS),
          sbListOrders(),
        ]);
        res.json({ ok: true, summary: buildAdminSummary({ products, orders }) });
        return;
      } catch (sbErr) {
        if (!handleSupabaseFallbackError(sbErr)) {
          throw sbErr;
        }
      }
    }

    const store = readStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    store.orders.splice(idx, 1);
    writeStore(store);
    res.json({ ok: true, summary: buildAdminSummary(store) });
  } catch (err) {
    console.error("Failed to delete order:", err);
    res.status(500).json({ error: "Unable to delete order" });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IVI Outdoor Sports server listening on http://localhost:${PORT}`);
  });
}

export { app };
export default app;

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
