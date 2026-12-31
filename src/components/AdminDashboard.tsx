import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  TrendingUp,
  User,
  Wallet,
  X,
} from "lucide-react";
import { SITE_COPY, formatLocalizedPrice, type Locale } from "../data/i18n";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface PublicCatalogItem {
  id: string;
  sellingPrice: number;
  discountPercent: number;
  finalPrice: number;
  quantity: number;
  inStock: boolean;
  currency: "DA";
}

export interface AdminProduct {
  id: string;
  name: string;
  category: "Run Tees" | "Outerwear";
  image: string;
  buyingPrice: number;
  sellingPrice: number;
  discountPercent: number;
  finalPrice: number;
  marginPerUnit: number;
  quantity: number;
  currency: "DA";
  updatedAt: string;
  updatedBy: string;
}

export interface AdminOrderItem {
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

export interface AdminOrder {
  id: string;
  ref: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingWilaya?: string;
  shippingCommune?: string;
  shippingCity: string;
  deliveryType?: "home" | "office";
  items: AdminOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  profit: number;
  status: OrderStatus;
  createdAt: string;
}

export interface AdminSummary {
  revenue: number;
  profit: number;
  totalOrders: number;
  pendingOrders: number;
  totalStock: number;
  outOfStockCount: number;
  lowStockCount: number;
}

export interface AdminSession {
  token: string;
  admin: {
    username: "abdou" | "mohamed";
    displayName: string;
  };
}

interface AdminLoginModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
  onSuccess: (session: AdminSession) => void;
}

const ADMIN_PROFILES: Array<{ username: "abdou" | "mohamed"; label: string }> = [
  { username: "abdou", label: "Abdou" },
  { username: "mohamed", label: "Mohamed" },
];

export function AdminLoginModal({ open, locale, onClose, onSuccess }: AdminLoginModalProps) {
  const [username, setUsername] = React.useState<"abdou" | "mohamed">("abdou");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const passwordInputRef = React.useRef<HTMLInputElement>(null);

  const t = SITE_COPY[locale].admin;
  const isRtl = locale === "ar";
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    if (!open) return;
    setPassword("");
    setError(null);
    setShowPassword(false);
    const focusTimer = window.setTimeout(() => passwordInputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.status === 429) {
        setError(t.tooManyAttempts);
        return;
      }
      if (res.status === 401) {
        setError(t.wrongPassword);
        return;
      }
      if (!res.ok) {
        setError(t.loginError);
        return;
      }

      const data = (await res.json()) as AdminSession;
      setPassword("");
      onSuccess(data);
    } catch {
      setError(t.loginError);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.loginTitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            dir={isRtl ? "rtl" : "ltr"}
            className="relative z-10 w-full max-w-md border border-white/15 bg-[#0f0f10] p-7 text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="absolute end-4 top-4 inline-flex size-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center border border-[#84cc16]/40 bg-[#84cc16]/15 text-[#84cc16]">
                <Lock className="size-4" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                  {t.loginTitle}
                </h2>
                <p className="text-xs text-white/60">{t.loginSub}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <p className="mb-2 text-[11px] font-semibold text-white/60 ltr:uppercase ltr:tracking-[0.12em]">
                  {t.selectProfile}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {ADMIN_PROFILES.map((profile) => {
                    const active = username === profile.username;
                    return (
                      <button
                        key={profile.username}
                        type="button"
                        onClick={() => {
                          setUsername(profile.username);
                          setError(null);
                          passwordInputRef.current?.focus();
                        }}
                        aria-pressed={active}
                        className={`flex items-center gap-2.5 border px-3.5 py-3 text-start text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-[#84cc16] bg-[#84cc16]/15 text-white"
                            : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        <User className={`size-4 ${active ? "text-[#84cc16]" : "text-white/50"}`} />
                        <span>{profile.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ivi-admin-password"
                  className="mb-2 block text-[11px] font-semibold text-white/60 ltr:uppercase ltr:tracking-[0.12em]"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    id="ivi-admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.passwordPlaceholder}
                    className="h-11 w-full border border-white/20 bg-white/[0.05] ps-3.5 pe-11 text-sm text-white placeholder:text-white/35 focus:border-[#84cc16] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute end-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center text-white/55 transition-colors hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
                >
                  {error}
                </p>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting || !password}
                  className="inline-flex h-11 flex-1 items-center justify-center bg-[#84cc16] px-5 text-xs font-bold text-[#111111] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer ltr:uppercase ltr:tracking-[0.06em]"
                >
                  {submitting ? t.loggingIn : t.submitLogin}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center border border-white/20 px-4 text-xs font-semibold text-white/80 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

interface ProductDraft {
  buyingPrice: string;
  sellingPrice: string;
  discountPercent: string;
  quantity: string;
}

function toDraft(p: AdminProduct): ProductDraft {
  return {
    buyingPrice: String(p.buyingPrice),
    sellingPrice: String(p.sellingPrice),
    discountPercent: String(p.discountPercent),
    quantity: String(p.quantity),
  };
}

function computePreviewFinal(sellingPrice: number, discountPercent: number): number {
  const safeBase = Math.max(0, Math.round(sellingPrice));
  const safeDiscount = Math.min(90, Math.max(0, Math.round(discountPercent)));
  if (safeDiscount <= 0) return safeBase;
  return Math.max(0, Math.round(safeBase * (1 - safeDiscount / 100)));
}

const DISCOUNT_PRESETS = [0, 10, 20, 30];

interface AdminDashboardProps {
  open: boolean;
  locale: Locale;
  session: AdminSession;
  onClose: () => void;
  onLogout: () => void;
  onCatalogSync: (catalog: PublicCatalogItem[]) => void;
}

export function AdminDashboard({
  open,
  locale,
  session,
  onClose,
  onLogout,
  onCatalogSync,
}: AdminDashboardProps) {
  const copy = SITE_COPY[locale];
  const t = copy.admin;
  const isRtl = locale === "ar";

  const [tab, setTab] = React.useState<"products" | "orders">("products");
  const [products, setProducts] = React.useState<AdminProduct[]>([]);
  const [drafts, setDrafts] = React.useState<Record<string, ProductDraft>>({});
  const [orders, setOrders] = React.useState<AdminOrder[]>([]);
  const [summary, setSummary] = React.useState<AdminSummary>({
    revenue: 0,
    profit: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalStock: 0,
    outOfStockCount: 0,
    lowStockCount: 0,
  });
  const [loading, setLoading] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [savedId, setSavedId] = React.useState<string | null>(null);
  const [rowErrors, setRowErrors] = React.useState<Record<string, string>>({});
  const [orderError, setOrderError] = React.useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const authHeaders = React.useMemo(
    () => ({
      Authorization: `Bearer ${session.token}`,
      "Content-Type": "application/json",
    }),
    [session.token],
  );

  const onCloseRef = React.useRef(onClose);
  const onLogoutRef = React.useRef(onLogout);
  const onCatalogSyncRef = React.useRef(onCatalogSync);
  const loadErrorTextRef = React.useRef(t.loadError);
  onCloseRef.current = onClose;
  onLogoutRef.current = onLogout;
  onCatalogSyncRef.current = onCatalogSync;
  loadErrorTextRef.current = t.loadError;

  const fetchDashboard = React.useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: "no-store",
      });
      if (res.status === 401) {
        onLogoutRef.current();
        return;
      }
      if (!res.ok) {
        setLoadError(loadErrorTextRef.current);
        return;
      }
      const data = (await res.json()) as {
        products: AdminProduct[];
        orders: AdminOrder[];
        summary: AdminSummary;
        catalog: PublicCatalogItem[];
      };
      setProducts(data.products);
      setDrafts(Object.fromEntries(data.products.map((p) => [p.id, toDraft(p)])));
      setOrders(data.orders);
      setSummary(data.summary);
      onCatalogSyncRef.current(data.catalog);
    } catch {
      setLoadError(loadErrorTextRef.current);
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  React.useEffect(() => {
    if (!open) return;
    void fetchDashboard();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, fetchDashboard]);

  const updateDraft = (id: string, patch: Partial<ProductDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { buyingPrice: "0", sellingPrice: "0", discountPercent: "0", quantity: "0" }), ...patch },
    }));
    if (rowErrors[id]) {
      setRowErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleSaveProduct = async (product: AdminProduct) => {
    const draft = drafts[product.id];
    if (!draft) return;

    const buyingPrice = Number(draft.buyingPrice);
    const sellingPrice = Number(draft.sellingPrice);
    const discountPercent = Number(draft.discountPercent);
    const quantity = Number(draft.quantity);

    if (
      !Number.isFinite(buyingPrice) ||
      buyingPrice < 0 ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0 ||
      !Number.isFinite(discountPercent) ||
      discountPercent < 0 ||
      discountPercent > 90 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      setRowErrors((prev) => ({ ...prev, [product.id]: t.saveError }));
      return;
    }

    setSavingId(product.id);
    setRowErrors((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });

    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({
          buyingPrice: Math.round(buyingPrice),
          sellingPrice: Math.round(sellingPrice),
          discountPercent: Math.round(discountPercent),
          quantity,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        setRowErrors((prev) => ({ ...prev, [product.id]: t.saveError }));
        return;
      }
      const data = (await res.json()) as {
        product: AdminProduct;
        catalog: PublicCatalogItem[];
        summary: AdminSummary;
      };
      setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
      setDrafts((prev) => ({ ...prev, [data.product.id]: toDraft(data.product) }));
      setSummary(data.summary);
      onCatalogSync(data.catalog);
      setSavedId(product.id);
      window.setTimeout(() => {
        setSavedId((curr) => (curr === product.id ? null : curr));
      }, 1800);
    } catch {
      setRowErrors((prev) => ({ ...prev, [product.id]: t.saveError }));
    } finally {
      setSavingId(null);
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingOrderId(orderId);
    setOrderError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (res.status === 409) {
        setOrderError(t.stockRestoreError);
        return;
      }
      if (!res.ok) {
        setOrderError(t.saveError);
        return;
      }
      const data = (await res.json()) as {
        order: AdminOrder;
        products: AdminProduct[];
        catalog: PublicCatalogItem[];
        summary: AdminSummary;
      };
      setOrders((prev) => prev.map((o) => (o.id === data.order.id ? data.order : o)));
      setProducts(data.products);
      setDrafts(Object.fromEntries(data.products.map((p) => [p.id, toDraft(p)])));
      setSummary(data.summary);
      onCatalogSync(data.catalog);
    } catch {
      setOrderError(t.saveError);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setUpdatingOrderId(orderId);
    setOrderError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) {
        setOrderError(t.saveError);
        return;
      }
      const data = (await res.json()) as { ok: boolean; summary: AdminSummary };
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSummary(data.summary);
      setConfirmDeleteId(null);
    } catch {
      setOrderError(t.saveError);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleLogoutClick = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
      });
    } catch {
      // Ignore logout network error and still clear memory session
    }
    onLogout();
  };

  const statusTone = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300";
      case "confirmed":
        return "border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300";
      case "shipped":
        return "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300";
      case "delivered":
        return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
      case "cancelled":
        return "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300";
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-FR", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          dir={isRtl ? "rtl" : "ltr"}
          className="fixed inset-0 z-[65] flex flex-col bg-background text-foreground"
        >
          {/* Sticky Header Bar */}
          <header className="shrink-0 border-b border-border bg-white dark:bg-background">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-10">
              <div className="flex items-center gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center bg-foreground text-background font-display text-base font-black">
                  IVI
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                      {t.title}
                    </h1>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      {t.synced}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t.connectedAs}{" "}
                    <span className="font-semibold text-foreground">{session.admin.displayName}</span>
                    {" · "}
                    <span>{t.subtitle}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void fetchDashboard()}
                  disabled={loading}
                  className="inline-flex h-9 items-center gap-1.5 border border-border bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground disabled:opacity-50 dark:bg-background cursor-pointer"
                >
                  <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
                  <span className="hidden sm:inline">{t.refresh}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogoutClick()}
                  className="inline-flex h-9 items-center gap-1.5 border border-border bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:border-red-500 hover:text-red-600 dark:bg-background dark:hover:text-red-400 cursor-pointer"
                >
                  <LogOut className="size-3.5" />
                  <span className="hidden sm:inline">{t.logout}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.close}
                  className="inline-flex size-9 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Scrollable Body */}
          <div className="flex-1 overflow-y-auto bg-white dark:bg-background">
            <div className="mx-auto max-w-[1440px] space-y-6 px-5 py-6 lg:px-10 lg:py-8">
              {loadError && (
                <div
                  role="alert"
                  className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
                >
                  {loadError}
                </div>
              )}

              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-border bg-background p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>{t.kpiRevenue}</span>
                    <Wallet className="size-4" />
                  </div>
                  <p dir="ltr" className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
                    {formatLocalizedPrice(summary.revenue, "DA", locale)}
                  </p>
                </div>

                <div className="border border-border bg-background p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>{t.kpiProfit}</span>
                    <TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p
                    dir="ltr"
                    className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                      summary.profit >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatLocalizedPrice(summary.profit, "DA", locale)}
                  </p>
                </div>

                <div className="border border-border bg-background p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>{t.kpiOrders}</span>
                    <ShoppingBag className="size-4" />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <p dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-foreground">
                      {summary.totalOrders}
                    </p>
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                      {t.kpiOrdersPending(summary.pendingOrders)}
                    </span>
                  </div>
                </div>

                <div className="border border-border bg-background p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>{t.kpiStock}</span>
                    <Package className="size-4" />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <p dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-foreground">
                      {summary.totalStock}
                    </p>
                    <span
                      className={`text-xs font-medium ${
                        summary.outOfStockCount > 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      {t.kpiStockAlerts(summary.outOfStockCount, summary.lowStockCount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-6 border-b border-border">
                <button
                  type="button"
                  onClick={() => setTab("products")}
                  className={`relative pb-3 text-sm font-semibold transition-colors cursor-pointer ${
                    tab === "products"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t.tabProducts}</span>
                  <span dir="ltr" className="ms-2 font-mono text-xs text-muted-foreground">
                    ({products.length})
                  </span>
                  {tab === "products" && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className={`relative pb-3 text-sm font-semibold transition-colors cursor-pointer ${
                    tab === "orders"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t.tabOrders}</span>
                  <span dir="ltr" className="ms-2 font-mono text-xs text-muted-foreground">
                    ({orders.length})
                  </span>
                  {summary.pendingOrders > 0 && (
                    <span
                      dir="ltr"
                      className="ms-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 font-mono text-[10px] font-bold text-white"
                    >
                      {summary.pendingOrders}
                    </span>
                  )}
                  {tab === "orders" && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                  )}
                </button>
              </div>

              {/* PRODUCTS TAB */}
              {tab === "products" && (
                <div className="divide-y divide-border border-b border-border bg-white dark:bg-background">
                  {products.map((product) => {
                    const localized = copy.garments[product.id];
                    const name = localized?.name ?? product.name;
                    const draft = drafts[product.id] ?? toDraft(product);
                    const buyingVal = Number(draft.buyingPrice) || 0;
                    const sellingVal = Number(draft.sellingPrice) || 0;
                    const discountVal = Math.min(90, Math.max(0, Number(draft.discountPercent) || 0));
                    const qtyVal = Math.max(0, Math.floor(Number(draft.quantity) || 0));
                    const previewFinal = computePreviewFinal(sellingVal, discountVal);
                    const previewMargin = previewFinal - Math.round(buyingVal);
                    const isDirty =
                      draft.buyingPrice !== String(product.buyingPrice) ||
                      draft.sellingPrice !== String(product.sellingPrice) ||
                      draft.discountPercent !== String(product.discountPercent) ||
                      draft.quantity !== String(product.quantity);
                    const isSaving = savingId === product.id;
                    const isSaved = savedId === product.id;
                    const rowError = rowErrors[product.id];

                    return (
                      <article
                        key={product.id}
                        className="bg-transparent py-5 transition-colors"
                      >
                        <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[270px_minmax(0,1fr)_280px] xl:items-start xl:gap-6">
                          {/* Article identity */}
                          <div className="flex items-center gap-4 xl:pt-[18px]">
                            <div className="flex size-16 shrink-0 items-center justify-center bg-transparent p-1">
                              <img
                                src={product.image}
                                alt={name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-foreground">{name}</h3>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {copy.categories[product.category]}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                                {product.quantity <= 0 ? (
                                  <span className="border border-red-500/40 px-1.5 py-0.5 text-red-600 dark:text-red-400">
                                    {t.stockAlertOut}
                                  </span>
                                ) : product.quantity <= 3 ? (
                                  <span className="border border-amber-500/40 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
                                    {t.stockAlertLow} ({product.quantity})
                                  </span>
                                ) : (
                                  <span className="border border-emerald-500/40 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
                                    {t.stockHealthy} ({product.quantity})
                                  </span>
                                )}
                                {product.updatedBy && product.updatedBy !== "system" && (
                                  <span className="text-muted-foreground font-normal">
                                    {t.updatedBy} {product.updatedBy}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 4 separate editable fields aligned on a single exact horizontal line */}
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col">
                              <label className="mb-1.5 flex h-6 items-end whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
                                {t.buyingPrice}
                              </label>
                              <input
                                dir="ltr"
                                type="number"
                                min={0}
                                step={50}
                                value={draft.buyingPrice}
                                onChange={(e) =>
                                  updateDraft(product.id, { buyingPrice: e.target.value })
                                }
                                className="h-10 w-full border border-border bg-white px-3 font-mono text-sm font-semibold tabular-nums text-foreground focus:border-foreground focus:outline-none dark:bg-background"
                              />
                            </div>

                            <div className="flex flex-col">
                              <label className="mb-1.5 flex h-6 items-end whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
                                {t.sellingPrice}
                              </label>
                              <input
                                dir="ltr"
                                type="number"
                                min={0}
                                step={50}
                                value={draft.sellingPrice}
                                onChange={(e) =>
                                  updateDraft(product.id, { sellingPrice: e.target.value })
                                }
                                className="h-10 w-full border border-border bg-white px-3 font-mono text-sm font-semibold tabular-nums text-foreground focus:border-foreground focus:outline-none dark:bg-background"
                              />
                            </div>

                            <div className="flex flex-col">
                              <label className="mb-1.5 flex h-6 items-end whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
                                {t.discountPercent}
                              </label>
                              <input
                                dir="ltr"
                                type="number"
                                min={0}
                                max={90}
                                step={1}
                                value={draft.discountPercent}
                                onChange={(e) =>
                                  updateDraft(product.id, { discountPercent: e.target.value })
                                }
                                className="h-10 w-full border border-border bg-white px-3 font-mono text-sm font-semibold tabular-nums text-foreground focus:border-foreground focus:outline-none dark:bg-background"
                              />
                              <div className="mt-1.5 flex items-center gap-1">
                                {DISCOUNT_PRESETS.map((pct) => (
                                  <button
                                    key={pct}
                                    type="button"
                                    onClick={() =>
                                      updateDraft(product.id, { discountPercent: String(pct) })
                                    }
                                    className={`px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                      Math.round(discountVal) === pct
                                        ? "bg-foreground text-background"
                                        : "border border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground"
                                    }`}
                                  >
                                    {pct === 0 ? "0%" : `-${pct}%`}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-col">
                              <label className="mb-1.5 flex h-6 items-end whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
                                {t.quantity}
                              </label>
                              <div className="flex h-10 items-stretch border border-border bg-white dark:bg-background">
                                <button
                                  type="button"
                                  aria-label="-1"
                                  onClick={() =>
                                    updateDraft(product.id, {
                                      quantity: String(Math.max(0, qtyVal - 1)),
                                    })
                                  }
                                  className="inline-flex w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                                >
                                  <Minus className="size-3.5" />
                                </button>
                                <input
                                  dir="ltr"
                                  type="number"
                                  min={0}
                                  step={1}
                                  value={draft.quantity}
                                  onChange={(e) =>
                                    updateDraft(product.id, { quantity: e.target.value })
                                  }
                                  className="min-w-0 flex-1 bg-transparent text-center font-mono text-sm font-bold tabular-nums text-foreground focus:outline-none"
                                />
                                <button
                                  type="button"
                                  aria-label="+1"
                                  onClick={() =>
                                    updateDraft(product.id, {
                                      quantity: String(qtyVal + 1),
                                    })
                                  }
                                  className="inline-flex w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                                >
                                  <Plus className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Live preview & save button aligned with the h-10 input row */}
                          <div className="flex items-center justify-between gap-4 border-t border-border pt-4 xl:mt-[30px] xl:border-t-0 xl:pt-0">
                            <div className="flex min-h-10 min-w-0 flex-col justify-center space-y-0.5 text-xs">
                              <div className="flex flex-wrap items-baseline gap-2" dir="ltr">
                                <span className="font-mono text-base font-bold tabular-nums text-foreground">
                                  {formatLocalizedPrice(previewFinal, "DA", locale)}
                                </span>
                                {discountVal > 0 && (
                                  <>
                                    <span className="font-mono text-xs tabular-nums text-muted-foreground line-through">
                                      {formatLocalizedPrice(Math.round(sellingVal), "DA", locale)}
                                    </span>
                                    <span className="font-mono text-[11px] font-bold text-red-600 dark:text-red-400">
                                      -{Math.round(discountVal)}%
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                {t.marginUnit}:{" "}
                                <span
                                  dir="ltr"
                                  className={`font-mono font-bold tabular-nums ${
                                    previewMargin >= 0
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-red-600 dark:text-red-400"
                                  }`}
                                >
                                  {previewMargin >= 0 ? "+" : ""}
                                  {formatLocalizedPrice(previewMargin, "DA", locale)}
                                </span>
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={isSaving || (!isDirty && !isSaved)}
                              onClick={() => void handleSaveProduct(product)}
                              className={`inline-flex h-10 min-w-[108px] shrink-0 items-center justify-center gap-1.5 px-4 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                                isSaved
                                  ? "bg-emerald-600 text-white"
                                  : isDirty
                                    ? "bg-foreground text-background hover:opacity-85"
                                    : "border border-border bg-transparent text-muted-foreground"
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <Check className="size-3.5" />
                                  <span>{t.saved}</span>
                                </>
                              ) : isSaving ? (
                                <span>{t.saving}</span>
                              ) : (
                                <span>{t.save}</span>
                              )}
                            </button>
                          </div>
                        </div>

                        {rowError && (
                          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
                            {rowError}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* ORDERS TAB */}
              {tab === "orders" && (
                <div className="space-y-3">
                  {orderError && (
                    <div
                      role="alert"
                      className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      {orderError}
                    </div>
                  )}

                  {orders.length === 0 ? (
                    <div className="border border-dashed border-border bg-background px-6 py-16 text-center">
                      <ShoppingBag className="mx-auto size-8 text-muted-foreground/60" />
                      <p className="mt-3 text-base font-bold text-foreground">{t.noOrders}</p>
                      <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                        {t.noOrdersSub}
                      </p>
                    </div>
                  ) : (
                    orders.map((order) => {
                      const isUpdating = updatingOrderId === order.id;
                      const confirmingDelete = confirmDeleteId === order.id;
                      return (
                        <article
                          key={order.id}
                          className="border border-border bg-background p-5"
                        >
                          <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-3">
                                <span
                                  dir="ltr"
                                  className="font-mono text-sm font-bold text-foreground"
                                >
                                  {order.ref}
                                </span>
                                <span
                                  className={`border px-2 py-0.5 text-[11px] font-semibold ${statusTone(order.status)}`}
                                >
                                  {order.status === "pending"
                                    ? t.statusPending
                                    : order.status === "confirmed"
                                      ? t.statusConfirmed
                                      : order.status === "shipped"
                                        ? t.statusShipped
                                        : order.status === "delivered"
                                          ? t.statusDelivered
                                          : t.statusCancelled}
                                </span>
                                <span className="border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-foreground">
                                  {order.deliveryType === "office"
                                    ? t.deliveryOffice
                                    : t.deliveryHome}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(order.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-foreground">
                                {order.customerName}
                                <span className="mx-2 text-muted-foreground font-normal">·</span>
                                <span className="font-normal text-muted-foreground">
                                  {order.shippingWilaya && order.shippingCommune
                                    ? `${order.shippingWilaya} — ${order.shippingCommune}`
                                    : order.shippingCity}
                                </span>
                              </p>
                              <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                                {order.customerPhone && (
                                  <span dir="ltr" className="font-mono font-medium text-foreground">
                                    {order.customerPhone}
                                  </span>
                                )}
                                {order.customerEmail && (
                                  <span dir="ltr">{order.customerEmail}</span>
                                )}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <select
                                aria-label={t.status}
                                value={order.status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  void handleOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                className="h-9 border border-border bg-surface px-3 text-xs font-semibold text-foreground focus:border-foreground focus:outline-none cursor-pointer disabled:opacity-50"
                              >
                                <option value="pending">{t.statusPending}</option>
                                <option value="confirmed">{t.statusConfirmed}</option>
                                <option value="shipped">{t.statusShipped}</option>
                                <option value="delivered">{t.statusDelivered}</option>
                                <option value="cancelled">{t.statusCancelled}</option>
                              </select>

                              {confirmingDelete ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => void handleDeleteOrder(order.id)}
                                    className="inline-flex h-9 items-center bg-red-600 px-3 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
                                  >
                                    {t.confirmDelete}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="inline-flex h-9 items-center border border-border px-3 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                                  >
                                    {t.cancelAction}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(order.id)}
                                  aria-label={t.deleteOrder}
                                  className="inline-flex h-9 items-center gap-1.5 border border-border px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="size-3.5" />
                                  <span>{t.deleteOrder}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                            <ul className="flex-1 divide-y divide-border/70">
                              {order.items.map((item, idx) => {
                                const localized = copy.garments[item.id];
                                const itemName = localized?.name ?? item.name;
                                return (
                                  <li
                                    key={`${order.id}-${item.id}-${item.size}-${idx}`}
                                    className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0 text-xs"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <img
                                        src={item.image}
                                        alt={itemName}
                                        referrerPolicy="no-referrer"
                                        className="size-10 shrink-0 bg-surface object-contain p-1"
                                      />
                                      <div className="min-w-0">
                                        <p className="truncate font-semibold text-foreground">
                                          {itemName}
                                        </p>
                                        <p className="text-muted-foreground">
                                          {item.size} × {item.quantity}
                                          {item.discountPercent > 0 && (
                                            <span
                                              dir="ltr"
                                              className="ms-2 font-mono font-bold text-red-600 dark:text-red-400"
                                            >
                                              -{item.discountPercent}%
                                            </span>
                                          )}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="text-end shrink-0" dir="ltr">
                                      <p className="font-mono font-bold tabular-nums text-foreground">
                                        {formatLocalizedPrice(
                                          item.unitPrice * item.quantity,
                                          "DA",
                                          locale,
                                        )}
                                      </p>
                                      {item.discountPercent > 0 && (
                                        <p className="font-mono text-[11px] tabular-nums text-muted-foreground line-through">
                                          {formatLocalizedPrice(
                                            item.basePrice * item.quantity,
                                            "DA",
                                            locale,
                                          )}
                                        </p>
                                      )}
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>

                            <div className="flex flex-wrap items-center gap-6 border-t border-border pt-3 lg:shrink-0 lg:flex-col lg:items-end lg:gap-1 lg:border-t-0 lg:pt-0 text-xs">
                              <span className="text-muted-foreground">
                                {t.shippingLabel}:{" "}
                                <span className="font-semibold text-foreground">
                                  {order.shipping === 0
                                    ? order.deliveryType === "office"
                                      ? t.deliveryOffice
                                      : t.deliveryHome
                                    : formatLocalizedPrice(order.shipping, "DA", locale)}
                                </span>
                              </span>
                              <span className="text-sm font-bold text-foreground">
                                {t.total}:{" "}
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {formatLocalizedPrice(order.total, "DA", locale)}
                                </span>
                                {order.shipping === 0 && (
                                  <span className="ms-1 text-[11px] font-semibold text-muted-foreground">
                                    {t.plusDelivery}
                                  </span>
                                )}
                              </span>
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {t.profit}:{" "}
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {formatLocalizedPrice(order.profit, "DA", locale)}
                                </span>
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
