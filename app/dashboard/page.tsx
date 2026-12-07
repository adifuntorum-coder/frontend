"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Box,
  Check,
  CircleAlert,
  CircleDollarSign,
  ClipboardList,
  LogOut,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tags,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { clearTokens, getAccessToken, getUserId } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

type UserRole = "customer" | "admin";
type CustomerProfileState = "loading" | "missing" | "ready" | "error";

interface Customer {
  customer_id: number;
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
}

interface Category {
  category_id: number;
  category_name: string;
  description: string;
}

interface Product {
  product_id: number;
  product_name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: number;
}

interface Order {
  order_id: number;
  customer_id: number;
  order_date: string;
  total_amount: number;
  order_status: string;
  delivery_address: string;
  order_items?: OrderItem[];
}

interface OrderItem {
  order_item_id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface CustomerDraft {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
}

interface SessionSnapshot {
  role: UserRole;
  userId: number | null;
  name: string;
  email: string;
}

const emptyCustomer: CustomerDraft = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  address: "",
};

const inputClass = "min-h-11 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus-visible:border-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/30";
const labelClass = "text-sm font-medium text-neutral-300";
const panelClass = "rounded-3xl border border-white/10 bg-neutral-950";
const primaryActionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50";
const quietActionClass = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 transition hover:border-yellow-400/40 hover:text-yellow-300 disabled:cursor-not-allowed disabled:opacity-50";

function collection<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (!value || typeof value !== "object") return [];

  const result = value as { data?: unknown; items?: unknown; results?: unknown };
  if (Array.isArray(result.data)) return result.data as T[];
  if (Array.isArray(result.items)) return result.items as T[];
  if (Array.isArray(result.results)) return result.results as T[];
  return [];
}

function record<T>(value: unknown): T | null {
  if (!value || typeof value !== "object") return null;
  if (Array.isArray(value)) return (value[0] as T | undefined) ?? null;

  const result = value as { data?: unknown };
  if (result.data && typeof result.data === "object") {
    if (Array.isArray(result.data)) return (result.data[0] as T | undefined) ?? null;
    return result.data as T;
  }
  return value as T;
}

function messageFrom(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function readSessionSnapshot(): SessionSnapshot {
  const fallbackId = getUserId();
  const fallback = {
    role: "customer" as UserRole,
    userId: fallbackId,
    name: fallbackId ? `Shopper #${fallbackId}` : "Shopper",
    email: "",
  };

  const token = getAccessToken();
  if (!token || typeof window === "undefined") return fallback;

  try {
    const payload = token.split(".")[1];
    if (!payload) return fallback;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(window.atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="))) as Record<string, unknown>;
    const user = claims.user && typeof claims.user === "object" ? claims.user as Record<string, unknown> : {};
    const userIdValue = claims.user_id ?? claims.userId ?? claims.sub ?? claims.id ?? user.user_id ?? user.userId ?? user.id;
    const parsedId = Number(userIdValue);
    const userId = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : fallbackId;
    const roleValue = claims.role ?? claims.user_role ?? claims.userRole ?? claims.roles ?? user.role ?? user.roles;
    const roleNames = (Array.isArray(roleValue) ? roleValue : [roleValue])
      .map((role) => typeof role === "object" && role ? String((role as { name?: unknown }).name ?? "") : String(role ?? ""))
      .join(" ")
      .toLowerCase();
    const isAdmin = claims.isAdmin === true || claims.is_admin === true || /admin|store[ _-]?manager|manager/.test(roleNames);
    const firstName = String(claims.first_name ?? claims.firstName ?? user.first_name ?? user.firstName ?? "").trim();
    const lastName = String(claims.last_name ?? claims.lastName ?? user.last_name ?? user.lastName ?? "").trim();
    const email = String(claims.email ?? user.email ?? "");
    const username = String(claims.username ?? user.username ?? "");

    return {
      role: isAdmin ? "admin" : "customer",
      userId,
      name: [firstName, lastName].filter(Boolean).join(" ") || username || email || fallback.name,
      email,
    };
  } catch {
    return fallback;
  }
}

function money(value: number | string | null | undefined) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}

function MetricCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: ReactNode }) {
  return (
    <div className={`${panelClass} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
        </div>
        <span className="grid size-11 place-items-center rounded-2xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-300">{icon}</span>
      </div>
      <p className="mt-4 text-xs text-neutral-500">{detail}</p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const style = ["delivered", "complete", "completed"].includes(normalized)
    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
    : ["cancelled", "canceled", "failed"].includes(normalized)
      ? "border-red-400/20 bg-red-400/10 text-red-300"
      : "border-yellow-400/20 bg-yellow-400/10 text-yellow-200";
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${style}`}>{status || "pending"}</span>;
}

function productImageFor(productName: string) {
  const normalizedName = productName.toLowerCase();
  if (normalizedName.includes("keyboard")) return "/products/wireless-mechanical-keyboard.png";
  if (normalizedName.includes("charger")) return "/products/usb-c-fast-charger-65w.png";
  if (normalizedName.includes("tumbler") || normalizedName.includes("travel mug")) return "/products/insulated-stainless-steel-tumbler.png";
  if (normalizedName.includes("office chair") || normalizedName.includes("ergonomic chair")) return "/products/ergonomic-mesh-office-chair.png";
  if (normalizedName.includes("hoodie")) return "/products/cotton-crewneck-hoodie.png";
  return null;
}

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerRecord, setCustomerRecord] = useState<Customer | null>(null);
  const [customerProfileState, setCustomerProfileState] = useState<CustomerProfileState>("loading");
  const [profile, setProfile] = useState<CustomerDraft>(emptyCustomer);
  const [profileDraft, setProfileDraft] = useState<CustomerDraft>(emptyCustomer);
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [productDraft, setProductDraft] = useState({ product_name: "", description: "", price: "", stock_quantity: "", category_id: "" });
  const [categoryDraft, setCategoryDraft] = useState({ category_name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!isChecking) setSession(readSessionSnapshot());
  }, [isChecking]);

  const loadCommerceData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    const failures: string[] = [];

    try {
      if (session.role === "admin") {
        const [categoryResult, productResult, customerResult, orderResult, itemResult] = await Promise.allSettled([
          apiClient<unknown>("/categories", { method: "GET", requiresAuth: true }),
          apiClient<unknown>("/products", { method: "GET", requiresAuth: true }),
          apiClient<unknown>("/customers", { method: "GET", requiresAuth: true }),
          apiClient<unknown>("/orders", { method: "GET", requiresAuth: true }),
          apiClient<unknown>("/order_items", { method: "GET", requiresAuth: true }),
        ]);
        if (categoryResult.status === "fulfilled") setCategories(collection<Category>(categoryResult.value));
        else failures.push(`Categories: ${messageFrom(categoryResult.reason, "could not be loaded")}`);
        if (productResult.status === "fulfilled") setProducts(collection<Product>(productResult.value));
        else failures.push(`Products: ${messageFrom(productResult.reason, "could not be loaded")}`);
        if (customerResult.status === "fulfilled") setCustomers(collection<Customer>(customerResult.value));
        else failures.push(`Customers: ${messageFrom(customerResult.reason, "could not be loaded")}`);
        if (orderResult.status === "fulfilled") setOrders(collection<Order>(orderResult.value));
        else failures.push(`Orders: ${messageFrom(orderResult.reason, "could not be loaded")}`);
        if (itemResult.status === "fulfilled") setOrderItems(collection<OrderItem>(itemResult.value));
        else failures.push(`Order items: ${messageFrom(itemResult.reason, "could not be loaded")}`);
      } else if (!session.userId) {
        setCustomerRecord(null);
        setCustomerProfileState("error");
        setCategories([]);
        setProducts([]);
        setOrders([]);
        setOrderItems([]);
        failures.push("Your user ID is missing from the sign-in token, so your customer profile cannot be linked.");
      } else {
        setCustomerProfileState("loading");
        try {
          const profileResponse = await apiClient<unknown>(`/customers?id=${session.userId}`, {
            method: "GET",
            requiresAuth: true,
          });
          const matchingCustomer = collection<Customer>(profileResponse).find(
            (customer) => Number(customer.id) === session.userId
          );
          const singleCustomer = record<Customer>(profileResponse);
          const customer = matchingCustomer ?? (
            singleCustomer && Number(singleCustomer.id) === session.userId
              ? singleCustomer
              : null
          );

          if (!customer || !Number(customer.customer_id)) {
            setCustomerRecord(null);
            setCustomerProfileState("missing");
            setProfile(emptyCustomer);
            setProfileDraft(emptyCustomer);
            setCheckoutAddress("");
            setCategories([]);
            setProducts([]);
            setOrders([]);
            setOrderItems([]);
            return;
          }

          setCustomerRecord(customer);
          const customerDraft: CustomerDraft = {
            first_name: customer.first_name ?? "",
            last_name: customer.last_name ?? "",
            email: customer.email ?? "",
            phone: customer.phone ?? "",
            address: customer.address ?? "",
          };
          setProfile(customerDraft);
          setProfileDraft(customerDraft);
          setCheckoutAddress(customerDraft.address);

          const profileComplete = Object.values(customerDraft).every((field) => field.trim().length > 0);
          setCustomerProfileState(profileComplete ? "ready" : "missing");
          if (!profileComplete) {
            setCategories([]);
            setProducts([]);
            setOrders([]);
            setOrderItems([]);
            return;
          }

          const [categoryResult, productResult, orderResult] = await Promise.allSettled([
            apiClient<unknown>("/categories", { method: "GET", requiresAuth: true }),
            apiClient<unknown>("/products", { method: "GET", requiresAuth: true }),
            apiClient<unknown>(`/orders?customer_id=${customer.customer_id}`, { method: "GET", requiresAuth: true }),
          ]);
          if (categoryResult.status === "fulfilled") setCategories(collection<Category>(categoryResult.value));
          else failures.push(`Categories: ${messageFrom(categoryResult.reason, "could not be loaded")}`);
          if (productResult.status === "fulfilled") setProducts(collection<Product>(productResult.value));
          else failures.push(`Products: ${messageFrom(productResult.reason, "could not be loaded")}`);

          if (orderResult.status === "fulfilled") {
            const ownOrders = collection<Order>(orderResult.value).filter(
              (order) => Number(order.customer_id) === customer.customer_id
            );
            setOrders(ownOrders);
            const nestedItems = ownOrders.flatMap((order) => order.order_items ?? []);
            const ordersWithoutItems = ownOrders.filter((order) => !order.order_items?.length);
            const itemResults = await Promise.allSettled(ordersWithoutItems.map((order) =>
              apiClient<unknown>(`/order_items?order_id=${order.order_id}`, { method: "GET", requiresAuth: true })
            ));
            const separateItems = itemResults.flatMap((result) => result.status === "fulfilled" ? collection<OrderItem>(result.value) : []);
            itemResults.forEach((result) => {
              if (result.status === "rejected") failures.push(`Order items: ${messageFrom(result.reason, "could not be loaded")}`);
            });
            const allowedOrderIds = new Set(ownOrders.map((order) => Number(order.order_id)));
            setOrderItems([...nestedItems, ...separateItems].filter((item) => allowedOrderIds.has(Number(item.order_id))));
          } else {
            setOrders([]);
            setOrderItems([]);
            failures.push(`Orders: ${messageFrom(orderResult.reason, "could not be loaded")}`);
          }
        } catch (profileError: unknown) {
          setCustomerRecord(null);
          setCustomerProfileState("error");
          setCategories([]);
          setProducts([]);
          setOrders([]);
          setOrderItems([]);
          failures.push(`Customer profile: ${messageFrom(profileError, "could not be loaded")}`);
        }
      }

      setError(failures.join(" "));
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isChecking && session) void loadCommerceData();
  }, [isChecking, session, loadCommerceData]);

  const isAdmin = session?.role === "admin";
  const visibleOrders = useMemo(
    () => isAdmin ? orders : orders.filter((order) => Number(order.customer_id) === customerRecord?.customer_id),
    [isAdmin, orders, customerRecord?.customer_id]
  );
  const availableProducts = useMemo(
    () => products.filter((product) => Number(product.stock_quantity) > 0),
    [products]
  );
  const filteredProducts = useMemo(() => availableProducts.filter((product) => {
    const matchesCategory = categoryFilter === "all" || String(product.category_id) === categoryFilter;
    const matchesSearch = product.product_name.toLowerCase().includes(searchTerm.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [availableProducts, categoryFilter, searchTerm]);
  const cartLines = useMemo(() => Object.entries(cart).flatMap(([id, quantity]) => {
    const product = products.find((item) => item.product_id === Number(id));
    return product ? [{ product, quantity }] : [];
  }), [cart, products]);
  const cartTotal = cartLines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);
  const customerSpend = visibleOrders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const lowStockCount = products.filter((product) => Number(product.stock_quantity) <= 5).length;

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  const handleAddToCart = (product: Product) => {
    setCart((current) => {
      const currentQuantity = current[product.product_id] ?? 0;
      if (currentQuantity >= Number(product.stock_quantity)) return current;
      return { ...current, [product.product_id]: currentQuantity + 1 };
    });
    setNotice(`${product.product_name} added to your order.`);
  };

  const changeCartQuantity = (product: Product, amount: number) => {
    setCart((current) => {
      const nextQuantity = Math.min(Number(product.stock_quantity), (current[product.product_id] ?? 0) + amount);
      if (nextQuantity <= 0) {
        const next = { ...current };
        delete next[product.product_id];
        return next;
      }
      return { ...current, [product.product_id]: nextQuantity };
    });
  };

  const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!customerRecord?.customer_id || cartLines.length === 0) return;
    if (!checkoutAddress.trim()) {
      setError("Add a delivery address before placing your order.");
      return;
    }
    setSaving(true);

    try {
      const orderResponse = await apiClient<unknown>("/orders", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          customer_id: customerRecord.customer_id,
          order_date: new Date().toISOString(),
          total_amount: cartTotal,
          order_status: "pending",
          delivery_address: checkoutAddress.trim(),
        }),
      });
      const createdOrder = record<Order>(orderResponse);
      const orderId = Number(createdOrder?.order_id);
      if (!Number.isFinite(orderId) || orderId <= 0) throw new Error("The order was saved without an order ID. Please contact the store before trying again.");

      for (const line of cartLines) {
        const unitPrice = Number(line.product.price);
        await apiClient("/order_items", {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify({
            order_id: orderId,
            product_id: line.product.product_id,
            quantity: line.quantity,
            unit_price: unitPrice,
            subtotal: unitPrice * line.quantity,
          }),
        });
      }

      setCart({});
      setNotice(`Order #${orderId} is on its way to the store team.`);
      await loadCommerceData();
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "Your order could not be placed. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const handleCustomerProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session?.userId || isAdmin) return;
    setError("");
    setNotice("");
    setSaving(true);

    try {
      const payload = { ...profileDraft, id: session.userId };
      if (customerRecord) {
        await apiClient(`/customers/${customerRecord.customer_id}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
      } else {
        await apiClient("/customers", {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
      }

      setNotice("Customer profile saved. Your BILIKA shop is ready.");
      await loadCommerceData();
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "Your customer profile could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session?.userId || !customerRecord) return;
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await apiClient(`/customers/${customerRecord.customer_id}`, {
        method: "PUT",
        requiresAuth: true,
        body: JSON.stringify(profileDraft),
      });
      setProfile(profileDraft);
      setCustomerRecord({ ...customerRecord, ...profileDraft });
      setCheckoutAddress(profileDraft.address);
      setNotice("Your BILIKA profile has been updated.");
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "Your profile could not be updated."));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await apiClient("/products", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          product_name: productDraft.product_name.trim(),
          description: productDraft.description.trim(),
          price: Number(productDraft.price),
          stock_quantity: Number(productDraft.stock_quantity),
          category_id: Number(productDraft.category_id),
        }),
      });
      setProductDraft({ product_name: "", description: "", price: "", stock_quantity: "", category_id: "" });
      setNotice("Product added to the BILIKA catalog.");
      await loadCommerceData();
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "The product could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await apiClient("/categories", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({ category_name: categoryDraft.category_name.trim(), description: categoryDraft.description.trim() }),
      });
      setCategoryDraft({ category_name: "", description: "" });
      setNotice("Category added to the BILIKA catalog.");
      await loadCommerceData();
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "The category could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const handleAdjustStock = async (product: Product, amount: number) => {
    if (!isAdmin) return;
    const nextStock = Math.max(0, Number(product.stock_quantity) + amount);
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await apiClient(`/products/${product.product_id}`, {
        method: "PATCH",
        requiresAuth: true,
        body: JSON.stringify({ stock_quantity: nextStock }),
      });
      setProducts((current) => current.map((item) => item.product_id === product.product_id ? { ...item, stock_quantity: nextStock } : item));
      setNotice(`${product.product_name} inventory updated.`);
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "Inventory could not be updated."));
    } finally {
      setSaving(false);
    }
  };

  const handleOrderStatus = async (order: Order, status: string) => {
    if (!isAdmin) return;
    setError("");
    setNotice("");
    try {
      await apiClient(`/orders/${order.order_id}`, {
        method: "PATCH",
        requiresAuth: true,
        body: JSON.stringify({ order_status: status }),
      });
      setOrders((current) => current.map((item) => item.order_id === order.order_id ? { ...item, order_status: status } : item));
      setNotice(`Order #${order.order_id} status updated.`);
    } catch (requestError: unknown) {
      setError(messageFrom(requestError, "Order status could not be updated."));
    }
  };

  if (isChecking || !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-black px-5 text-center text-neutral-400">
        <div><RefreshCw aria-hidden="true" className="mx-auto size-6 animate-spin text-yellow-400" /><p className="mt-4 text-sm">Verifying your BILIKA account…</p></div>
      </main>
    );
  }

  const totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const statusChoices = ["pending", "processing", "shipped", "delivered", "cancelled"];

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-4 sm:px-8">
          <Link href="/dashboard" className="inline-flex items-center gap-3" aria-label="BILIKA dashboard">
            <span className="grid size-10 place-items-center rounded-2xl bg-yellow-400 text-black"><ShoppingBag aria-hidden="true" className="size-5" /></span>
            <span><span className="block text-lg font-bold tracking-[0.18em] text-yellow-400">BILIKA</span><span className="block text-[10px] uppercase tracking-[0.16em] text-neutral-500">{isAdmin ? "Store desk" : "Shopper space"}</span></span>
          </Link>

          <nav aria-label="Dashboard navigation" className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-400 sm:order-2 sm:w-auto">
            <a href="#overview" className="transition hover:text-yellow-300">Overview</a>
            {isAdmin ? (
              <>
                <a href="#inventory" className="transition hover:text-yellow-300">Catalog</a>
                <a href="#orders" className="transition hover:text-yellow-300">Orders</a>
                <a href="#customers" className="transition hover:text-yellow-300">Customers</a>
              </>
            ) : customerProfileState === "ready" ? (
              <>
                <a href="#catalog" className="transition hover:text-yellow-300">Shop</a>
                <a href="#orders" className="transition hover:text-yellow-300">My orders</a>
                <a href="#profile" className="transition hover:text-yellow-300">My profile</a>
              </>
            ) : (
              <a href="#profile-setup" className="font-medium text-yellow-300">Complete profile</a>
            )}
            <Link href="/" className="transition hover:text-yellow-300">Storefront</Link>
          </nav>

          <div className="order-2 flex items-center gap-2 sm:order-3">
            <span className="hidden max-w-40 items-center gap-2 truncate rounded-full border border-white/10 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 md:inline-flex" title={session.email || session.name}>
              {isAdmin ? <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-yellow-300" /> : <UserRound aria-hidden="true" className="size-4 shrink-0 text-yellow-300" />}
              <span className="truncate">{session.name}</span>
            </span>
            <button type="button" onClick={handleLogout} className={quietActionClass}>
              <LogOut aria-hidden="true" className="size-4" /><span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main id="content" className="mx-auto max-w-7xl space-y-10 px-5 py-8 sm:px-8 sm:py-10">
        {!isAdmin && customerProfileState !== "ready" ? (
          <section id="profile-setup" className="mx-auto max-w-3xl scroll-mt-28">
            {customerProfileState === "loading" ? (
              <div className={`${panelClass} p-8 text-center`}>
                <RefreshCw aria-hidden="true" className="mx-auto size-6 animate-spin text-yellow-400" />
                <h1 className="mt-4 text-2xl font-semibold">Checking your customer profile</h1>
                <p className="mt-2 text-sm text-neutral-400">Your user account is signed in. We’re checking whether your BILIKA customer details are ready.</p>
              </div>
            ) : customerProfileState === "error" ? (
              <div className={`${panelClass} p-6 sm:p-8`}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">Customer profile</p>
                <h1 className="mt-2 text-2xl font-semibold">We couldn’t load your profile</h1>
                <p className="mt-3 text-sm leading-6 text-neutral-400">Your user account is still signed in. Retry the customer lookup before continuing to the shop.</p>
                {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
                <button type="button" onClick={() => void loadCommerceData()} disabled={loading} className={`${primaryActionClass} mt-6`}><RefreshCw aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`} /> Try again</button>
              </div>
            ) : (
              <div className={`${panelClass} p-6 sm:p-8`}>
                <div className="mb-7 max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">One more step</p>
                  <h1 className="mt-2 text-3xl font-semibold tracking-tight">Complete your customer profile</h1>
                  <p className="mt-3 text-sm leading-6 text-neutral-400">Your username and password are saved in your user account. Add these customer details so BILIKA can link orders and deliveries to your account.</p>
                </div>
                {error && <div role="alert" aria-live="assertive" className="mb-5 rounded-xl border border-red-400/25 bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
                {notice && <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-yellow-400/20 bg-yellow-400/[0.07] p-3 text-sm text-yellow-100">{notice}</div>}
                <form onSubmit={handleCustomerProfileSubmit} aria-labelledby="customer-profile-title" className="grid gap-5 sm:grid-cols-2">
                  <h2 id="customer-profile-title" className="sr-only">Customer contact and delivery details</h2>
                  <div className="space-y-2"><label htmlFor="setup_first_name" className={labelClass}>First name</label><input id="setup_first_name" name="first_name" autoComplete="given-name" maxLength={50} className={inputClass} value={profileDraft.first_name} onChange={(event) => setProfileDraft((draft) => ({ ...draft, first_name: event.target.value }))} required /></div>
                  <div className="space-y-2"><label htmlFor="setup_last_name" className={labelClass}>Last name</label><input id="setup_last_name" name="last_name" autoComplete="family-name" maxLength={50} className={inputClass} value={profileDraft.last_name} onChange={(event) => setProfileDraft((draft) => ({ ...draft, last_name: event.target.value }))} required /></div>
                  <div className="space-y-2"><label htmlFor="setup_email" className={labelClass}>Email</label><input id="setup_email" name="email" type="email" autoComplete="email" maxLength={100} className={inputClass} value={profileDraft.email} onChange={(event) => setProfileDraft((draft) => ({ ...draft, email: event.target.value }))} required /></div>
                  <div className="space-y-2"><label htmlFor="setup_phone" className={labelClass}>Phone number</label><input id="setup_phone" name="phone" type="tel" autoComplete="tel" maxLength={20} className={inputClass} value={profileDraft.phone} onChange={(event) => setProfileDraft((draft) => ({ ...draft, phone: event.target.value }))} required /></div>
                  <div className="space-y-2 sm:col-span-2"><label htmlFor="setup_address" className={labelClass}>Delivery address</label><textarea id="setup_address" name="address" autoComplete="street-address" maxLength={255} rows={3} className={`${inputClass} resize-y`} value={profileDraft.address} onChange={(event) => setProfileDraft((draft) => ({ ...draft, address: event.target.value }))} required /></div>
                  <div className="sm:col-span-2"><button type="submit" disabled={saving || !session.userId} className={primaryActionClass}>{saving ? "Saving customer profile…" : customerRecord ? "Save details and continue" : "Create profile and continue"}</button></div>
                </form>
              </div>
            )}
          </section>
        ) : (
          <>
        <section id="overview" className="scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">{isAdmin ? "BILIKA operations" : "Your BILIKA account"}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{isAdmin ? "Store overview" : `Good to see you${session.name ? `, ${session.name.split(" ")[0]}` : ""}.`}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-400">{isAdmin ? "Keep the catalog, inventory, and customer orders moving from one focused workspace." : "Browse in-stock finds, place an order, and keep your delivery details up to date."}</p>
            </div>
            <button type="button" onClick={() => void loadCommerceData()} disabled={loading} className={quietActionClass}>
              <RefreshCw aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh store data
            </button>
          </div>

          {error && <div role="alert" aria-live="assertive" className="mt-6 flex gap-3 rounded-2xl border border-red-400/25 bg-red-400/10 p-4 text-sm leading-6 text-red-200"><CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><p>{error}</p></div>}
          {notice && <div role="status" aria-live="polite" className="mt-6 flex gap-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/[0.07] p-4 text-sm text-yellow-100"><Check aria-hidden="true" className="size-5 shrink-0 text-yellow-400" /><p>{notice}</p></div>}

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isAdmin ? (
              <>
                <MetricCard label="Catalog products" value={String(products.length)} detail="Products available to the store team" icon={<Package aria-hidden="true" className="size-5" />} />
                <MetricCard label="Low stock" value={String(lowStockCount)} detail="Products with five units or fewer" icon={<Box aria-hidden="true" className="size-5" />} />
                <MetricCard label="Orders" value={String(orders.length)} detail="All customer orders" icon={<ClipboardList aria-hidden="true" className="size-5" />} />
                <MetricCard label="Customers" value={String(customers.length)} detail={`Order value ${money(totalSales)}`} icon={<Users aria-hidden="true" className="size-5" />} />
              </>
            ) : (
              <>
                <MetricCard label="In-stock finds" value={String(availableProducts.length)} detail="Ready to add to your next order" icon={<ShoppingBag aria-hidden="true" className="size-5" />} />
                <MetricCard label="My orders" value={String(visibleOrders.length)} detail="Orders linked to your customer ID" icon={<ClipboardList aria-hidden="true" className="size-5" />} />
                <MetricCard label="Order total" value={money(customerSpend)} detail="Combined value of your listed orders" icon={<CircleDollarSign aria-hidden="true" className="size-5" />} />
                <MetricCard label="Categories" value={String(categories.length)} detail="Ways to browse the catalog" icon={<Tags aria-hidden="true" className="size-5" />} />
              </>
            )}
          </div>
        </section>

        {isAdmin ? (
          <>
            <section id="inventory" className="scroll-mt-28 space-y-6">
              <SectionHeading eyebrow="Catalog & inventory" title="Keep the shelves ready" description="Manage products, category links, prices, and available stock." action={<span className="inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-2 text-xs font-semibold text-yellow-200"><BadgeCheck aria-hidden="true" className="size-4" /> Store manager</span>} />

              <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                <form onSubmit={handleCreateProduct} className={`${panelClass} space-y-4 p-5 sm:p-6`}>
                  <div><h3 className="font-semibold">Add a product</h3><p className="mt-1 text-xs text-neutral-500">Product fields follow the BILIKA catalog schema.</p></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2"><label htmlFor="product_name" className={labelClass}>Product name</label><input id="product_name" name="product_name" className={inputClass} value={productDraft.product_name} onChange={(event) => setProductDraft((draft) => ({ ...draft, product_name: event.target.value }))} required /></div>
                    <div className="space-y-2"><label htmlFor="product_category" className={labelClass}>Category</label><select id="product_category" name="category_id" className={inputClass} value={productDraft.category_id} onChange={(event) => setProductDraft((draft) => ({ ...draft, category_id: event.target.value }))} required><option value="">Choose a category</option>{categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}</select></div>
                    <div className="space-y-2"><label htmlFor="product_price" className={labelClass}>Price (PHP)</label><input id="product_price" name="price" type="number" inputMode="decimal" min="0" step="0.01" className={inputClass} value={productDraft.price} onChange={(event) => setProductDraft((draft) => ({ ...draft, price: event.target.value }))} required /></div>
                    <div className="space-y-2"><label htmlFor="stock_quantity" className={labelClass}>Stock quantity</label><input id="stock_quantity" name="stock_quantity" type="number" inputMode="numeric" min="0" step="1" className={inputClass} value={productDraft.stock_quantity} onChange={(event) => setProductDraft((draft) => ({ ...draft, stock_quantity: event.target.value }))} required /></div>
                    <div className="space-y-2 sm:col-span-2"><label htmlFor="product_description" className={labelClass}>Description</label><textarea id="product_description" name="description" rows={2} className={`${inputClass} resize-y`} value={productDraft.description} onChange={(event) => setProductDraft((draft) => ({ ...draft, description: event.target.value }))} /></div>
                  </div>
                  <button type="submit" disabled={saving || categories.length === 0} className={primaryActionClass}><Plus aria-hidden="true" className="size-4" /> Add product</button>
                  {categories.length === 0 && <p className="text-xs text-amber-200">Add a category first to connect new products to the catalog.</p>}
                </form>

                <div className="space-y-4">
                  <form onSubmit={handleCreateCategory} className={`${panelClass} space-y-4 p-5 sm:p-6`}>
                    <div><h3 className="font-semibold">Add a category</h3><p className="mt-1 text-xs text-neutral-500">Keep the storefront easy to browse.</p></div>
                    <div className="space-y-2"><label htmlFor="category_name" className={labelClass}>Category name</label><input id="category_name" name="category_name" className={inputClass} value={categoryDraft.category_name} onChange={(event) => setCategoryDraft((draft) => ({ ...draft, category_name: event.target.value }))} required /></div>
                    <div className="space-y-2"><label htmlFor="category_description" className={labelClass}>Description</label><textarea id="category_description" name="description" rows={2} className={`${inputClass} resize-y`} value={categoryDraft.description} onChange={(event) => setCategoryDraft((draft) => ({ ...draft, description: event.target.value }))} /></div>
                    <button type="submit" disabled={saving} className={quietActionClass}><Plus aria-hidden="true" className="size-4" /> Add category</button>
                  </form>
                  <div className={`${panelClass} p-5`}>
                    <h3 className="font-semibold">Store categories <span className="ml-1 text-sm font-normal text-neutral-500">({categories.length})</span></h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {categories.length ? categories.map((category) => <span key={category.category_id} className="rounded-full border border-white/10 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-300">{category.category_name}</span>) : <p className="text-sm text-neutral-500">No categories yet.</p>}
                    </div>
                  </div>
                </div>
              </div>

              <div className={`${panelClass} overflow-hidden`}>
                <div className="border-b border-white/10 px-5 py-4 sm:px-6"><h3 className="font-semibold">Inventory</h3><p className="mt-1 text-xs text-neutral-500">Adjust stock counts as store availability changes.</p></div>
                <div role="region" aria-label="Product inventory table" tabIndex={0} className="overflow-x-auto focus-visible:outline-yellow-400">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <caption className="sr-only">BILIKA product inventory with price, category, and stock controls</caption>
                    <thead className="bg-neutral-900/80 text-xs uppercase tracking-wide text-neutral-400"><tr><th scope="col" className="px-5 py-3">Product</th><th scope="col" className="px-5 py-3">Category</th><th scope="col" className="px-5 py-3">Price</th><th scope="col" className="px-5 py-3">Stock</th><th scope="col" className="px-5 py-3 text-right">Adjust</th></tr></thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((product) => {
                        const category = categories.find((item) => item.category_id === product.category_id);
                        const productImage = productImageFor(product.product_name);
                        return <tr key={product.product_id}>
                          <th scope="row" className="px-5 py-4 font-medium text-white"><div className="flex items-center gap-3"><span className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-neutral-900">{productImage ? <Image src={productImage} alt="" fill sizes="56px" loading="lazy" className="object-contain p-1" /> : <Package aria-hidden="true" className="absolute inset-0 m-auto size-5 text-yellow-300" />}</span><span className="min-w-0"><span className="block">{product.product_name}</span><span className="mt-1 block max-w-sm truncate text-xs font-normal text-neutral-500">{product.description}</span></span></div></th>
                          <td className="px-5 py-4 text-neutral-300">{category?.category_name ?? `Category #${product.category_id}`}</td>
                          <td className="px-5 py-4 text-yellow-200">{money(product.price)}</td>
                          <td className="px-5 py-4"><span className={Number(product.stock_quantity) <= 5 ? "font-semibold text-amber-200" : "text-neutral-300"}>{product.stock_quantity}</span></td>
                          <td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" aria-label={`Remove one ${product.product_name} from stock`} onClick={() => void handleAdjustStock(product, -1)} disabled={saving || Number(product.stock_quantity) <= 0} className="grid size-9 place-items-center rounded-lg border border-white/10 bg-neutral-900 text-neutral-200 hover:border-yellow-400/40 hover:text-yellow-300 disabled:opacity-40"><Minus aria-hidden="true" className="size-4" /></button><button type="button" aria-label={`Add one ${product.product_name} to stock`} onClick={() => void handleAdjustStock(product, 1)} disabled={saving} className="grid size-9 place-items-center rounded-lg border border-white/10 bg-neutral-900 text-neutral-200 hover:border-yellow-400/40 hover:text-yellow-300 disabled:opacity-40"><Plus aria-hidden="true" className="size-4" /></button></div></td>
                        </tr>;
                      })}
                      {!products.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-neutral-500">{loading ? "Loading catalog…" : "No products in the catalog yet."}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            <section id="catalog" className="scroll-mt-28 space-y-6">
              <SectionHeading eyebrow="Shop BILIKA" title="Find your next favorite" description="Browse products by category. Only items with stock available can be added to your order." />
              <div className={`${panelClass} flex flex-col gap-3 p-4 sm:flex-row`}>
                <search aria-label="Filter products" className="relative flex-1">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                  <input type="search" aria-label="Search products" placeholder="Search products" className={`${inputClass} pl-10`} value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
                </search>
                <label className="flex min-w-56 items-center gap-3 text-sm text-neutral-400"><span className="shrink-0">Category</span><select aria-label="Filter by category" className={inputClass} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="all">All categories</option>{categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}</select></label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product, index) => {
                  const category = categories.find((item) => item.category_id === product.category_id);
                  const productImage = productImageFor(product.product_name);
                  const accent = index % 3 === 0 ? "from-yellow-300/20" : index % 3 === 1 ? "from-amber-100/15" : "from-orange-300/15";
                  return <article key={product.product_id} className={`${panelClass} overflow-hidden`}>
                    <div className={`relative isolate grid h-44 place-items-center overflow-hidden bg-gradient-to-br ${accent} via-neutral-900 to-neutral-950`}>
                      {productImage ? <Image src={productImage} alt={product.product_name} fill sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 30vw" loading="lazy" className="object-contain p-3" /> : <Package aria-hidden="true" className="size-16 stroke-[1.2] text-yellow-200" />}
                      <span className="absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-[11px] font-medium text-neutral-100">{category?.category_name ?? "BILIKA find"}</span>
                      <span className="absolute bottom-4 right-4 z-10 rounded-full bg-black/70 px-2 py-1 text-xs text-neutral-200">#{product.product_id}</span>
                    </div>
                    <div className="p-5"><h3 className="font-semibold">{product.product_name}</h3><p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-neutral-400">{product.description || "A considered pick from the BILIKA catalog."}</p><div className="mt-4 flex items-center justify-between gap-3"><div><p className="font-semibold text-yellow-300">{money(product.price)}</p><p className="mt-1 text-xs text-neutral-500">{product.stock_quantity} in stock</p></div><button type="button" onClick={() => handleAddToCart(product)} disabled={(cart[product.product_id] ?? 0) >= Number(product.stock_quantity)} className={primaryActionClass}><Plus aria-hidden="true" className="size-4" /> Add</button></div></div>
                  </article>;
                })}
                {!filteredProducts.length && <div className={`${panelClass} p-8 text-center text-sm text-neutral-400 sm:col-span-2 xl:col-span-3`}>{loading ? "Loading products…" : "No in-stock products match this view yet."}</div>}
              </div>
            </section>

            <section aria-labelledby="order-builder-title" className={`${panelClass} scroll-mt-28 p-5 sm:p-6`}>
              <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">Ready when you are</p>
                  <h2 id="order-builder-title" className="mt-2 text-2xl font-semibold">Your order</h2>
                  <div className="mt-5 space-y-3">
                    {cartLines.map(({ product, quantity }) => <div key={product.product_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black p-4">
                      <div className="min-w-36 flex-1"><p className="text-sm font-medium">{product.product_name}</p><p className="mt-1 text-xs text-neutral-500">{money(product.price)} each · {money(Number(product.price) * quantity)}</p></div>
                      <div className="flex items-center gap-2"><button type="button" aria-label={`Remove one ${product.product_name}`} onClick={() => changeCartQuantity(product, -1)} className="grid size-9 place-items-center rounded-lg border border-white/10 text-neutral-300 hover:border-yellow-400/40 hover:text-yellow-300"><Minus aria-hidden="true" className="size-4" /></button><span className="min-w-6 text-center text-sm">{quantity}</span><button type="button" aria-label={`Add one ${product.product_name}`} onClick={() => changeCartQuantity(product, 1)} disabled={quantity >= Number(product.stock_quantity)} className="grid size-9 place-items-center rounded-lg border border-white/10 text-neutral-300 hover:border-yellow-400/40 hover:text-yellow-300 disabled:opacity-40"><Plus aria-hidden="true" className="size-4" /></button></div>
                    </div>)}
                    {!cartLines.length && <div className="rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-neutral-500">Your order is empty. Add an in-stock product to get started.</div>}
                  </div>
                </div>
                <form onSubmit={handlePlaceOrder} className="flex flex-col justify-between gap-5 rounded-2xl border border-yellow-400/15 bg-yellow-400/[0.04] p-5">
                  <div><h3 className="font-semibold">Delivery details</h3><p className="mt-1 text-sm text-neutral-400">Check the address before sending your order to BILIKA.</p><div className="mt-5 space-y-2"><label htmlFor="delivery_address" className={labelClass}>Delivery address</label><textarea id="delivery_address" name="delivery_address" autoComplete="street-address" rows={4} className={`${inputClass} resize-y`} value={checkoutAddress} onChange={(event) => setCheckoutAddress(event.target.value)} required /></div></div>
                  <div><div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm"><span className="text-neutral-400">Order total</span><strong className="text-lg text-yellow-200">{money(cartTotal)}</strong></div><button type="submit" disabled={saving || cartLines.length === 0} className={`${primaryActionClass} mt-4 w-full`}>{saving ? "Placing order…" : <>Place order <ArrowRight aria-hidden="true" className="size-4" /></>}</button><p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-neutral-500"><Truck aria-hidden="true" className="size-3.5 text-yellow-400" /> Delivery details are saved with this order.</p></div>
                </form>
              </div>
            </section>
          </>
        )}

        <section id="orders" className="scroll-mt-28 space-y-5">
          <SectionHeading eyebrow={isAdmin ? "Store activity" : "Your shopping activity"} title={isAdmin ? "Customer orders" : "Recent orders"} description={isAdmin ? "Review every customer order and update its current status." : "Orders and delivery details associated with your customer account."} />
          <div className={`${panelClass} overflow-hidden`}>
            <div role="region" aria-label={isAdmin ? "All customer orders" : "Your orders"} tabIndex={0} className="overflow-x-auto focus-visible:outline-yellow-400">
              <table className="w-full min-w-[760px] text-left text-sm">
                <caption className="sr-only">{isAdmin ? "All BILIKA orders" : "Your BILIKA orders"}</caption>
                <thead className="bg-neutral-900/80 text-xs uppercase tracking-wide text-neutral-400"><tr><th scope="col" className="px-5 py-3">Order</th>{isAdmin && <th scope="col" className="px-5 py-3">Customer</th>}<th scope="col" className="px-5 py-3">Date</th><th scope="col" className="px-5 py-3">Total</th><th scope="col" className="px-5 py-3">Status</th><th scope="col" className="px-5 py-3">Delivery address</th></tr></thead>
                <tbody className="divide-y divide-white/5">
                  {visibleOrders.map((order) => <tr key={order.order_id}>
                    <th scope="row" className="px-5 py-4 font-medium text-white">#{order.order_id}<span className="mt-1 block text-xs font-normal text-neutral-500">{orderItems.filter((item) => item.order_id === order.order_id).length} line items</span></th>
                    {isAdmin && <td className="px-5 py-4 text-neutral-300">Customer #{order.customer_id}</td>}
                    <td className="px-5 py-4 text-neutral-300">{dateLabel(order.order_date)}</td>
                    <td className="px-5 py-4 font-medium text-yellow-200">{money(order.total_amount)}</td>
                    <td className="px-5 py-4">{isAdmin ? <label className="sr-only" htmlFor={`status-${order.order_id}`}>Order #{order.order_id} status</label> : null}{isAdmin ? <select id={`status-${order.order_id}`} className="rounded-lg border border-white/10 bg-neutral-900 px-2.5 py-2 text-xs capitalize text-white focus-visible:border-yellow-400" value={order.order_status || "pending"} onChange={(event) => void handleOrderStatus(order, event.target.value)}>{!statusChoices.includes(order.order_status?.toLowerCase()) && <option value={order.order_status}>{order.order_status}</option>}{statusChoices.map((status) => <option key={status} value={status}>{status}</option>)}</select> : <StatusBadge status={order.order_status} />}</td>
                    <td className="max-w-xs px-5 py-4 text-neutral-400"><span className="line-clamp-2">{order.delivery_address || "Address not provided"}</span></td>
                  </tr>)}
                  {!visibleOrders.length && <tr><td colSpan={isAdmin ? 6 : 5} className="px-5 py-10 text-center text-neutral-500">{loading ? "Loading orders…" : isAdmin ? "No customer orders to show yet." : "Your BILIKA orders will appear here."}</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section aria-labelledby="order-items-title" className="space-y-5">
          <SectionHeading eyebrow="Order details" title="Order items" description="Quantities and line totals connected to each order." />
          <div className={`${panelClass} overflow-hidden`}>
            <div role="region" aria-labelledby="order-items-title" tabIndex={0} className="overflow-x-auto focus-visible:outline-yellow-400">
              <table className="w-full min-w-[680px] text-left text-sm">
                <caption id="order-items-title" className="sr-only">Order item quantities and prices</caption>
                <thead className="bg-neutral-900/80 text-xs uppercase tracking-wide text-neutral-400"><tr><th scope="col" className="px-5 py-3">Item</th><th scope="col" className="px-5 py-3">Order</th><th scope="col" className="px-5 py-3">Product</th><th scope="col" className="px-5 py-3">Quantity</th><th scope="col" className="px-5 py-3">Unit price</th><th scope="col" className="px-5 py-3">Subtotal</th></tr></thead>
                <tbody className="divide-y divide-white/5">
                  {orderItems.map((item) => <tr key={item.order_item_id}><th scope="row" className="px-5 py-4 font-medium text-white">#{item.order_item_id}</th><td className="px-5 py-4 text-neutral-300">#{item.order_id}</td><td className="px-5 py-4 text-neutral-300">{products.find((product) => product.product_id === item.product_id)?.product_name ?? `Product #${item.product_id}`}</td><td className="px-5 py-4 text-neutral-300">{item.quantity}</td><td className="px-5 py-4 text-neutral-300">{money(item.unit_price)}</td><td className="px-5 py-4 font-medium text-yellow-200">{money(item.subtotal)}</td></tr>)}
                  {!orderItems.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-neutral-500">{loading ? "Loading order items…" : "Order line details will appear here after an order is placed."}</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {isAdmin ? (
          <section id="customers" className="scroll-mt-28 space-y-5">
            <SectionHeading eyebrow="Customer records" title="BILIKA customers" description="Customer contact and delivery records for store operations." />
            <div className={`${panelClass} overflow-hidden`}>
              <div role="region" aria-label="Customer records" tabIndex={0} className="overflow-x-auto focus-visible:outline-yellow-400">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <caption className="sr-only">BILIKA customer profiles</caption>
                  <thead className="bg-neutral-900/80 text-xs uppercase tracking-wide text-neutral-400"><tr><th scope="col" className="px-5 py-3">Customer</th><th scope="col" className="px-5 py-3">User account</th><th scope="col" className="px-5 py-3">Email</th><th scope="col" className="px-5 py-3">Phone</th><th scope="col" className="px-5 py-3">Address</th></tr></thead>
                  <tbody className="divide-y divide-white/5">
                    {customers.map((customer) => <tr key={customer.customer_id}><th scope="row" className="px-5 py-4 font-medium text-white">{customer.first_name} {customer.last_name}<span className="mt-1 block text-xs font-normal text-neutral-500">Customer #{customer.customer_id}</span></th><td className="px-5 py-4 text-neutral-300">User #{customer.id}</td><td className="px-5 py-4 text-neutral-300">{customer.email}</td><td className="px-5 py-4 text-neutral-300">{customer.phone}</td><td className="max-w-sm px-5 py-4 text-neutral-400"><span className="line-clamp-2">{customer.address}</span></td></tr>)}
                    {!customers.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-neutral-500">{loading ? "Loading customer records…" : "No customer records to show."}</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ) : (
          <section id="profile" className="scroll-mt-28">
            <div className={`${panelClass} grid gap-8 p-5 sm:p-6 lg:grid-cols-[0.7fr_1.3fr]`}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow-400">Account details</p>
                <h2 className="mt-2 text-2xl font-semibold">My profile</h2>
                <p className="mt-3 text-sm leading-6 text-neutral-400">Only your customer record is shown here. Keep your contact and delivery information current.</p>
                {profile.email && <p className="mt-5 inline-flex items-center gap-2 text-sm text-neutral-300"><UserRound aria-hidden="true" className="size-4 text-yellow-300" />{profile.email}</p>}
              </div>
              <form onSubmit={handleProfileUpdate} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><label htmlFor="profile_first_name" className={labelClass}>First name</label><input id="profile_first_name" autoComplete="given-name" maxLength={50} className={inputClass} value={profileDraft.first_name} onChange={(event) => setProfileDraft((draft) => ({ ...draft, first_name: event.target.value }))} required /></div>
                <div className="space-y-2"><label htmlFor="profile_last_name" className={labelClass}>Last name</label><input id="profile_last_name" autoComplete="family-name" maxLength={50} className={inputClass} value={profileDraft.last_name} onChange={(event) => setProfileDraft((draft) => ({ ...draft, last_name: event.target.value }))} required /></div>
                <div className="space-y-2"><label htmlFor="profile_email" className={labelClass}>Email</label><input id="profile_email" type="email" autoComplete="email" maxLength={100} className={inputClass} value={profileDraft.email} onChange={(event) => setProfileDraft((draft) => ({ ...draft, email: event.target.value }))} required /></div>
                <div className="space-y-2"><label htmlFor="profile_phone" className={labelClass}>Phone</label><input id="profile_phone" type="tel" autoComplete="tel" maxLength={20} className={inputClass} value={profileDraft.phone} onChange={(event) => setProfileDraft((draft) => ({ ...draft, phone: event.target.value }))} required /></div>
                <div className="space-y-2 sm:col-span-2"><label htmlFor="profile_address" className={labelClass}>Delivery address</label><textarea id="profile_address" autoComplete="street-address" maxLength={255} rows={3} className={`${inputClass} resize-y`} value={profileDraft.address} onChange={(event) => setProfileDraft((draft) => ({ ...draft, address: event.target.value }))} required /></div>
                <div className="sm:col-span-2"><button type="submit" disabled={saving || !session.userId} className={primaryActionClass}>{saving ? "Saving profile…" : "Save profile"}</button></div>
              </form>
            </div>
          </section>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-neutral-500">
          <span className="font-semibold tracking-[0.18em] text-yellow-400">BILIKA</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck aria-hidden="true" className="size-4 text-yellow-400" /> {isAdmin ? "Store tools are limited to your manager role." : "Your account view is limited to your customer record."}</span>
        </footer>
          </>
        )}
      </main>
    </div>
  );
}
