// Server-side Supabase PostgREST adapter (zero extra npm dependencies).
// Uses SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY strictly from process.env.

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type DeliveryType = "home" | "office";

export interface StoredProduct {
  id: string;
  name: string;
  category: "Run Tees" | "Outerwear";
  image: string;
  buyingPrice: number;
  sellingPrice: number;
  discountPercent: number;
  quantity: number;
  currency: "DA";
  updatedAt: string;
  updatedBy: string;
}

export interface StoredOrderItem {
  id: string;
  name: string;
  size: string;
  quantity: number;
  basePrice: number;
  discountPercent: number;
  unitPrice: number;
  buyingPrice: number;
  image: string;
}

export interface StoredOrder {
  id: string;
  ref: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingWilaya: string;
  shippingCommune: string;
  shippingCity: string;
  deliveryType: DeliveryType;
  items: StoredOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  profit: number;
  status: OrderStatus;
  createdAt: string;
}

export interface StoreData {
  products: StoredProduct[];
  orders: StoredOrder[];
}

interface ProductRow {
  id: string;
  name: string;
  category: "Run Tees" | "Outerwear";
  image: string;
  buying_price: number;
  selling_price: number;
  discount_percent: number;
  quantity: number;
  currency: "DA";
  updated_at: string;
  updated_by: string;
}

interface OrderRow {
  id: string;
  ref: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_wilaya?: string;
  shipping_commune?: string;
  shipping_city: string;
  delivery_type?: string;
  items: StoredOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  profit: number;
  status: OrderStatus;
  created_at: string;
}

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "").trim();
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const rawUrl = cleanEnvValue(process.env.SUPABASE_URL);
  const key = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!rawUrl || !key || !rawUrl.startsWith("https://")) return null;
  const normalizedUrl = rawUrl.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
  return { url: normalizedUrl, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function rowToProduct(row: ProductRow): StoredProduct {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    image: row.image,
    buyingPrice: Number(row.buying_price),
    sellingPrice: Number(row.selling_price),
    discountPercent: Number(row.discount_percent),
    quantity: Number(row.quantity),
    currency: row.currency === "DA" ? "DA" : "DA",
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function productToRow(p: StoredProduct): ProductRow {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    image: p.image,
    buying_price: Math.round(p.buyingPrice),
    selling_price: Math.round(p.sellingPrice),
    discount_percent: Math.round(p.discountPercent),
    quantity: Math.round(p.quantity),
    currency: p.currency,
    updated_at: p.updatedAt,
    updated_by: p.updatedBy,
  };
}

function rowToOrder(row: OrderRow): StoredOrder {
  return {
    id: row.id,
    ref: row.ref,
    customerName: row.customer_name,
    customerEmail: row.customer_email ?? "",
    customerPhone: row.customer_phone ?? "",
    shippingWilaya: row.shipping_wilaya ?? "",
    shippingCommune: row.shipping_commune ?? "",
    shippingCity: row.shipping_city ?? "",
    deliveryType: row.delivery_type === "office" ? "office" : "home",
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    profit: Number(row.profit),
    status: row.status,
    createdAt: row.created_at,
  };
}

function orderToRow(o: StoredOrder): OrderRow {
  return {
    id: o.id,
    ref: o.ref,
    customer_name: o.customerName,
    customer_email: o.customerEmail,
    customer_phone: o.customerPhone,
    shipping_wilaya: o.shippingWilaya,
    shipping_commune: o.shippingCommune,
    shipping_city: o.shippingCity,
    delivery_type: o.deliveryType === "office" ? "office" : "home",
    items: o.items,
    subtotal: Math.round(o.subtotal),
    shipping: Math.round(o.shipping),
    total: Math.round(o.total),
    profit: Math.round(o.profit),
    status: o.status,
    created_at: o.createdAt,
  };
}

export class SupabaseSchemaMissingError extends Error {
  constructor(tableName: string) {
    super(`Supabase table '${tableName}' not found in schema cache`);
    this.name = "SupabaseSchemaMissingError";
  }
}

export class SupabaseRlsError extends Error {
  constructor(tableName: string) {
    super(`Row-level security blocked access to '${tableName}'`);
    this.name = "SupabaseRlsError";
  }
}

function isAnonSupabaseKey(key: string): boolean {
  if (key.startsWith("sb_publishable_")) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
      role?: string;
    };
    return payload.role === "anon";
  } catch {
    return false;
  }
}

async function sbFetch<T>(
  tablePath: string,
  options: {
    method?: string;
    query?: string;
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error("Supabase is not configured");
  }
  if (isAnonSupabaseKey(cfg.key)) {
    throw new SupabaseRlsError(tablePath);
  }
  const url = `${cfg.url}/rest/v1/${tablePath}${options.query ? `?${options.query}` : ""}`;
  const isLegacyJwt = cfg.key.split(".").length === 3;
  const headers: Record<string, string> = {
    apikey: cfg.key,
    "Content-Type": "application/json",
  };
  // Modern sb_secret_ keys are NOT JWTs and must only be sent in the apikey header.
  if (isLegacyJwt) {
    headers.Authorization = `Bearer ${cfg.key}`;
  }
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (
      res.status === 404 &&
      (detail.includes("PGRST205") || detail.includes("42P01") || detail.includes("Could not find the table"))
    ) {
      throw new SupabaseSchemaMissingError(tablePath);
    }
    if (
      (res.status === 401 || res.status === 403) &&
      (detail.includes("42501") || detail.toLowerCase().includes("row-level security"))
    ) {
      throw new SupabaseRlsError(tablePath);
    }
    console.error(`Supabase request failed (${res.status}) on ${tablePath}:`, detail.slice(0, 240));
    throw new Error("Database request failed");
  }

  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export async function sbListProducts(seedProducts: StoredProduct[]): Promise<StoredProduct[]> {
  const rows = await sbFetch<ProductRow[]>("ivi_products", {
    query: "select=*&order=id.asc",
  });
  const byId = new Map(rows.map((r) => [r.id, rowToProduct(r)]));

  // Seed any missing articles so the storefront always shows the full catalog.
  const missing = seedProducts.filter((p) => !byId.has(p.id));
  if (missing.length > 0) {
    await sbFetch("ivi_products", {
      method: "POST",
      query: "on_conflict=id",
      prefer: "resolution=ignore-duplicates,return=minimal",
      body: missing.map(productToRow),
    });
    for (const p of missing) byId.set(p.id, p);
  }

  // Keep consistent storefront display order matching seedProducts.
  const ordered: StoredProduct[] = [];
  for (const seed of seedProducts) {
    const found = byId.get(seed.id);
    if (found) ordered.push(found);
  }
  return ordered;
}

export async function sbListOrders(): Promise<StoredOrder[]> {
  const rows = await sbFetch<OrderRow[]>("ivi_orders", {
    query: "select=*&order=created_at.desc",
  });
  return rows.map(rowToOrder);
}

export async function sbUpdateProduct(
  id: string,
  patch: {
    buyingPrice?: number;
    sellingPrice?: number;
    discountPercent?: number;
    quantity?: number;
    updatedAt: string;
    updatedBy: string;
  },
): Promise<StoredProduct | null> {
  const body: Record<string, unknown> = {
    updated_at: patch.updatedAt,
    updated_by: patch.updatedBy,
  };
  if (patch.buyingPrice !== undefined) body.buying_price = Math.round(patch.buyingPrice);
  if (patch.sellingPrice !== undefined) body.selling_price = Math.round(patch.sellingPrice);
  if (patch.discountPercent !== undefined) body.discount_percent = Math.round(patch.discountPercent);
  if (patch.quantity !== undefined) body.quantity = Math.round(patch.quantity);

  const params = new URLSearchParams({ id: `eq.${id}`, select: "*" });
  const rows = await sbFetch<ProductRow[]>("ivi_products", {
    method: "PATCH",
    query: params.toString(),
    prefer: "return=representation",
    body,
  });
  return rows[0] ? rowToProduct(rows[0]) : null;
}

export async function sbCompareAndSwapStock(
  id: string,
  expectedQty: number,
  nextQty: number,
  updatedAt: string,
): Promise<boolean> {
  const params = new URLSearchParams({
    id: `eq.${id}`,
    quantity: `eq.${expectedQty}`,
    select: "id",
  });
  const rows = await sbFetch<Array<{ id: string }>>("ivi_products", {
    method: "PATCH",
    query: params.toString(),
    prefer: "return=representation",
    body: { quantity: Math.max(0, Math.round(nextQty)), updated_at: updatedAt },
  });
  return rows.length === 1;
}

export async function sbInsertOrder(order: StoredOrder): Promise<void> {
  await sbFetch("ivi_orders", {
    method: "POST",
    prefer: "return=minimal",
    body: orderToRow(order),
  });
}

export async function sbGetOrderById(id: string): Promise<StoredOrder | null> {
  const params = new URLSearchParams({ id: `eq.${id}`, select: "*" });
  const rows = await sbFetch<OrderRow[]>("ivi_orders", {
    query: params.toString(),
  });
  return rows[0] ? rowToOrder(rows[0]) : null;
}

export async function sbUpdateOrderStatus(id: string, status: OrderStatus): Promise<StoredOrder | null> {
  const params = new URLSearchParams({ id: `eq.${id}`, select: "*" });
  const rows = await sbFetch<OrderRow[]>("ivi_orders", {
    method: "PATCH",
    query: params.toString(),
    prefer: "return=representation",
    body: { status },
  });
  return rows[0] ? rowToOrder(rows[0]) : null;
}

export async function sbDeleteOrder(id: string): Promise<boolean> {
  const params = new URLSearchParams({ id: `eq.${id}`, select: "id" });
  const rows = await sbFetch<Array<{ id: string }>>("ivi_orders", {
    method: "DELETE",
    query: params.toString(),
    prefer: "return=representation",
  });
  return rows.length > 0;
}
