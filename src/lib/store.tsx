"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { stores as initialStores } from "./data";
import type { Product, Session, Store } from "./types";

const STORES_KEY = "balca-demo-stores-v2";
const SESSION_KEY = "balca-demo-session-v2";
export const DEMO_SELECTED_STORE_KEY = "balca-demo-selected-store";

/** Senha fictícia dos acessos de demonstração das lojas modelo. */
const DEMO_PASSWORD = "balca123";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

/* ---------- Normalização segura do que vem do localStorage ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function str(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}
function num(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function normalizeProduct(raw: unknown, template: Store): Product | null {
  if (!isRecord(raw)) return null;
  const name = str(raw.name, "");
  if (!name) return null;
  const id = str(raw.id, `p-${Math.random().toString(36).slice(2, 9)}`);
  const oldPrice = num(raw.oldPrice, 0);
  return {
    id,
    name,
    description: typeof raw.description === "string" ? raw.description : "",
    price: num(raw.price, 0),
    oldPrice: oldPrice > 0 ? oldPrice : undefined,
    category: str(raw.category, "Outros"),
    emoji: str(raw.emoji, template.emoji),
    image: str(raw.image, template.cover),
    tag: typeof raw.tag === "string" && raw.tag.trim() ? raw.tag : undefined,
    active: raw.active !== false,
    addons: Array.isArray(raw.addons)
      ? raw.addons
          .filter(isRecord)
          .map((a) => ({
            id: str(a.id, `a-${Math.random().toString(36).slice(2, 9)}`),
            name: str(a.name, ""),
            price: num(a.price, 0),
          }))
          .filter((a) => a.name)
      : undefined,
  };
}

/**
 * Reconstrói as lojas a partir do salvo, sempre sobre as lojas modelo:
 * slug, e-mail, plano, status e segmento vêm do modelo (não do navegador),
 * então nada salvo consegue criar loja nova nem trocar plano/status.
 */
function normalizeStores(raw: unknown): Store[] {
  const saved = Array.isArray(raw) ? raw.filter(isRecord) : [];
  return initialStores.map((template) => {
    const found = saved.find((s) => s.slug === template.slug);
    if (!found) return structuredClone(template);
    const categories = Array.isArray(found.categories)
      ? [...new Set(found.categories.filter((c): c is string => typeof c === "string" && !!c.trim()))]
      : [...template.categories];
    const products = Array.isArray(found.products)
      ? found.products
          .map((p) => normalizeProduct(p, template))
          .filter((p): p is Product => p !== null)
      : structuredClone(template.products);
    return {
      ...structuredClone(template),
      name: str(found.name, template.name),
      tagline: str(found.tagline, template.tagline),
      cover: str(found.cover, template.cover),
      promo: typeof found.promo === "string" ? found.promo : template.promo,
      deliveryFee: num(found.deliveryFee, template.deliveryFee),
      deliveryTime: str(found.deliveryTime, template.deliveryTime),
      minOrder: num(found.minOrder, template.minOrder),
      freeDeliveryAbove: num(found.freeDeliveryAbove, template.freeDeliveryAbove),
      whatsapp: str(found.whatsapp, template.whatsapp),
      categories: categories.length ? categories : [...template.categories],
      products,
      address: str(found.address, template.address),
      hours: str(found.hours, template.hours),
      open: found.open !== false,
      color: str(found.color, template.color),
    };
  });
}

function normalizeSession(raw: unknown): Session | null {
  if (!isRecord(raw)) return null;
  const store = initialStores.find((s) => s.slug === raw.storeSlug);
  if (!store) return null;
  if (normalizeEmail(String(raw.email ?? "")) !== normalizeEmail(store.email)) return null;
  return { email: store.email, storeSlug: store.slug };
}

/* ---------- Contexto ---------- */

export type StorePatch = Partial<
  Pick<
    Store,
    | "name"
    | "tagline"
    | "cover"
    | "promo"
    | "deliveryFee"
    | "deliveryTime"
    | "minOrder"
    | "freeDeliveryAbove"
    | "whatsapp"
    | "address"
    | "hours"
    | "open"
    | "color"
  >
>;

interface BalcaContextValue {
  stores: Store[];
  session: Session | null;
  /** Loja da sessão (null sem login). É a única loja editável. */
  myStore: Store | null;
  hydrated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  updateMyStore: (patch: StorePatch) => boolean;
  saveProduct: (product: Product) => boolean;
  deleteProduct: (productId: string) => boolean;
  duplicateProduct: (productId: string) => boolean;
  setCategories: (categories: string[], rename?: { from: string; to: string }) => boolean;
}

const BalcaContext = createContext<BalcaContextValue | null>(null);

export function BalcaProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState<Store[]>(() => structuredClone(initialStores));
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;

  useEffect(() => {
    try {
      const rawStores = window.localStorage.getItem(STORES_KEY);
      if (rawStores) setStores(normalizeStores(JSON.parse(rawStores)));
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) setSession(normalizeSession(JSON.parse(rawSession)));
    } catch {
      // Salvo corrompido: segue com as lojas modelo.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORES_KEY, JSON.stringify(stores));
    } catch {
      // ignora (modo privado etc.)
    }
  }, [stores, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignora
    }
  }, [session, hydrated]);

  const login = useCallback((email: string, password: string): boolean => {
    const store = initialStores.find(
      (s) => normalizeEmail(s.email) === normalizeEmail(email),
    );
    if (!store || password !== DEMO_PASSWORD) return false;
    setSession({ email: store.email, storeSlug: store.slug });
    return true;
  }, []);

  const logout = useCallback(() => setSession(null), []);

  /** Aplica a alteração somente na loja da sessão; sem sessão, nada muda. */
  const mutateMyStore = useCallback((fn: (store: Store) => Store): boolean => {
    const current = sessionRef.current;
    if (!current) return false;
    setStores((prev) =>
      prev.map((s) => (s.slug === current.storeSlug ? fn(s) : s)),
    );
    return true;
  }, []);

  const updateMyStore = useCallback(
    (patch: StorePatch) => mutateMyStore((s) => ({ ...s, ...patch })),
    [mutateMyStore],
  );

  const saveProduct = useCallback(
    (product: Product) =>
      mutateMyStore((s) => {
        const exists = s.products.some((p) => p.id === product.id);
        return {
          ...s,
          products: exists
            ? s.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...s.products],
        };
      }),
    [mutateMyStore],
  );

  const deleteProduct = useCallback(
    (productId: string) =>
      mutateMyStore((s) => ({
        ...s,
        products: s.products.filter((p) => p.id !== productId),
      })),
    [mutateMyStore],
  );

  const duplicateProduct = useCallback(
    (productId: string) =>
      mutateMyStore((s) => {
        const original = s.products.find((p) => p.id === productId);
        if (!original) return s;
        const copy: Product = {
          ...structuredClone(original),
          id: `p-${Math.random().toString(36).slice(2, 10)}`,
          name: `${original.name} (cópia)`,
        };
        const index = s.products.findIndex((p) => p.id === productId);
        const products = [...s.products];
        products.splice(index + 1, 0, copy);
        return { ...s, products };
      }),
    [mutateMyStore],
  );

  const setCategories = useCallback(
    (categories: string[], rename?: { from: string; to: string }) =>
      mutateMyStore((s) => {
        const clean = [...new Set(categories.map((c) => c.trim()).filter(Boolean))];
        let products = s.products;
        if (rename) {
          products = products.map((p) =>
            p.category === rename.from ? { ...p, category: rename.to } : p,
          );
        }
        // Produtos de categoria excluída vão para "Outros" (criada se preciso).
        const orphans = products.some((p) => !clean.includes(p.category));
        const finalCategories =
          orphans && !clean.includes("Outros") ? [...clean, "Outros"] : clean;
        products = products.map((p) =>
          finalCategories.includes(p.category) ? p : { ...p, category: "Outros" },
        );
        return { ...s, categories: finalCategories, products };
      }),
    [mutateMyStore],
  );

  const value = useMemo<BalcaContextValue>(
    () => ({
      stores,
      session,
      myStore: session ? stores.find((s) => s.slug === session.storeSlug) ?? null : null,
      hydrated,
      login,
      logout,
      updateMyStore,
      saveProduct,
      deleteProduct,
      duplicateProduct,
      setCategories,
    }),
    [stores, session, hydrated, login, logout, updateMyStore, saveProduct, deleteProduct, duplicateProduct, setCategories],
  );

  return <BalcaContext.Provider value={value}>{children}</BalcaContext.Provider>;
}

export function useBalca(): BalcaContextValue {
  const ctx = useContext(BalcaContext);
  if (!ctx) throw new Error("useBalca precisa estar dentro de BalcaProvider");
  return ctx;
}
