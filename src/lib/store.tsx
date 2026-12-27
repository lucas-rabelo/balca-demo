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
import { segmentTemplates, stores as defaultStores } from "./data";
import type { PlanName, Product, Session, Store } from "./types";

const STATE_KEY = "balca-demo-state-v1";
const SESSION_KEY = "balca-demo-session-v1";
export const DEMO_SELECTED_STORE_KEY = "balca-demo-selected-store";

/** Credenciais fictícias da demonstração (login único, sem escolha de perfil). */
export const ADMIN_EMAIL = "admin@balca.app.br";
export const DEMO_PASSWORD = "balca123";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

/** E-mail de acesso gerado para a loja (vale além do e-mail cadastrado). */
export function storeAccessEmail(slug: string): string {
  return `loja@${slug}.balca.app.br`;
}

/** O e-mail já é o acesso do admin ou de outra loja? */
function emailTaken(email: string, stores: Store[], exceptSlug?: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  if (normalized === ADMIN_EMAIL) return true;
  return stores.some(
    (s) =>
      s.slug !== exceptSlug &&
      (normalizeEmail(s.email) === normalized || storeAccessEmail(s.slug) === normalized),
  );
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function str(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function num(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** Normaliza uma loja vinda do localStorage; retorna null se for inválida. */
function normalizeStore(raw: unknown): Store | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.slug !== "string" || !raw.slug) return null;
  if (typeof raw.name !== "string" || !raw.name) return null;
  if (!Array.isArray(raw.categories) || !Array.isArray(raw.products)) return null;

  const fallback = defaultStores.find((s) => s.slug === raw.slug);
  const template =
    segmentTemplates.find((t) => t.segment === raw.segment) ?? segmentTemplates[0];

  const products: Product[] = raw.products
    .filter(isRecord)
    .filter((p) => typeof p.id === "string" && typeof p.name === "string")
    .map((p) => ({
      id: p.id as string,
      name: p.name as string,
      description: str(p.description, ""),
      price: num(p.price, 0),
      oldPrice: typeof p.oldPrice === "number" && p.oldPrice > 0 ? p.oldPrice : undefined,
      category: str(p.category, "Outros"),
      emoji: str(p.emoji, "🛍️"),
      image: str(p.image, template.cover),
      tag: typeof p.tag === "string" && p.tag ? p.tag : undefined,
      active: p.active !== false,
      addons: Array.isArray(p.addons)
        ? p.addons
            .filter(isRecord)
            .filter((a) => typeof a.id === "string" && typeof a.name === "string")
            .map((a) => ({ id: a.id as string, name: a.name as string, price: num(a.price, 0) }))
        : undefined,
    }));

  const categories = raw.categories.filter(
    (c): c is string => typeof c === "string" && c.trim().length > 0,
  );

  return {
    slug: raw.slug,
    name: raw.name,
    segment: str(raw.segment, fallback?.segment ?? template.segment),
    tagline: str(raw.tagline, fallback?.tagline ?? ""),
    emoji: str(raw.emoji, fallback?.emoji ?? template.emoji),
    cover: str(raw.cover, fallback?.cover ?? template.cover),
    promo: typeof raw.promo === "string" ? raw.promo : (fallback?.promo ?? ""),
    deliveryFee: num(raw.deliveryFee, fallback?.deliveryFee ?? 0),
    deliveryTime: str(raw.deliveryTime, fallback?.deliveryTime ?? "30–45 min"),
    minOrder: num(raw.minOrder, fallback?.minOrder ?? 0),
    freeDeliveryAbove: num(raw.freeDeliveryAbove, fallback?.freeDeliveryAbove ?? 9999),
    whatsapp: str(raw.whatsapp, fallback?.whatsapp ?? "5516999999999"),
    categories: categories.length ? categories : [...template.categories],
    products,
    ownerName: str(raw.ownerName, fallback?.ownerName ?? `Equipe ${raw.name}`),
    email: normalizeEmail(str(raw.email, fallback?.email ?? storeAccessEmail(raw.slug))),
    plan: (["Presença", "Catálogo", "Loja online"].includes(raw.plan as string)
      ? raw.plan
      : (fallback?.plan ?? "Catálogo")) as PlanName,
    status: raw.status === "pausada" ? "pausada" : "ativa",
    address: str(raw.address, fallback?.address ?? ""),
    hours: str(raw.hours, fallback?.hours ?? ""),
    open: raw.open !== false,
    color: str(raw.color, fallback?.color ?? template.color),
  };
}

function loadStores(): Store[] {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return defaultStores;
    const parsed: unknown = JSON.parse(raw);
    const list = isRecord(parsed) && Array.isArray(parsed.stores) ? parsed.stores : null;
    if (!list) return defaultStores;
    const normalized = list
      .map(normalizeStore)
      .filter((s): s is Store => s !== null);
    // Sem lojas válidas ou slugs duplicados: volta ao padrão sem quebrar.
    if (!normalized.length) return defaultStores;
    const slugs = new Set(normalized.map((s) => s.slug));
    if (slugs.size !== normalized.length) return defaultStores;
    return normalized;
  } catch {
    return defaultStores;
  }
}

function loadSession(stores: Store[]): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    if (parsed.role === "admin") {
      return { role: "admin", email: str(parsed.email, ADMIN_EMAIL), name: str(parsed.name, "Lucas · L&E Solutions") };
    }
    if (parsed.role === "lojista" && typeof parsed.storeSlug === "string") {
      const store = stores.find((s) => s.slug === parsed.storeSlug);
      if (!store) return null;
      return {
        role: "lojista",
        email: str(parsed.email, storeAccessEmail(store.slug)),
        name: str(parsed.name, store.ownerName),
        storeSlug: store.slug,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface NewClientInput {
  name: string;
  ownerName: string;
  email: string;
  whatsapp: string;
  segment: string;
  plan: PlanName;
  slug: string;
  color: string;
}

interface BalcaContextValue {
  stores: Store[];
  session: Session | null;
  hydrated: boolean;
  isAdmin: boolean;
  /** Loja fixa do lojista logado (null para admin/deslogado). */
  lockedStoreSlug: string | null;
  canEditStore: (slug: string) => boolean;
  /**
   * Login único: identifica o acesso só pelo e-mail e senha.
   * E-mail do admin libera o Admin da L&E; e-mail de uma loja libera
   * apenas o painel dela. Retorna false sem revelar o que errou.
   */
  login: (email: string, password: string) => boolean;
  logout: () => void;
  createClient: (input: NewClientInput) => Store | null;
  updateStore: (slug: string, patch: Partial<Store>) => boolean;
  saveProduct: (slug: string, product: Product) => boolean;
  deleteProduct: (slug: string, productId: string) => boolean;
  duplicateProduct: (slug: string, productId: string) => boolean;
  setCategories: (slug: string, categories: string[], rename?: { from: string; to: string }) => boolean;
  resetDemo: () => boolean;
}

const BalcaContext = createContext<BalcaContextValue | null>(null);

export function BalcaProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState<Store[]>(defaultStores);
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;

  useEffect(() => {
    const loaded = loadStores();
    setStores(loaded);
    setSession(loadSession(loaded));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify({ version: 1, stores }));
    } catch {
      // localStorage cheio (ex.: uploads grandes): a demo segue em memória.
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

  const isAdmin = session?.role === "admin";
  const lockedStoreSlug = session?.role === "lojista" ? session.storeSlug : null;

  /**
   * Regra de acesso central:
   * - admin (L&E) pode editar qualquer loja;
   * - lojista só pode editar a loja do próprio login — nunca outra.
   */
  const canEditStore = useCallback((slug: string): boolean => {
    const current = sessionRef.current;
    if (!current) return false;
    if (current.role === "admin") return true;
    return current.storeSlug === slug;
  }, []);

  const login = useCallback(
    (email: string, password: string): boolean => {
      const normalized = normalizeEmail(email);
      if (!normalized || password !== DEMO_PASSWORD) return false;
      if (normalized === ADMIN_EMAIL) {
        setSession({ role: "admin", email: ADMIN_EMAIL, name: "Lucas · L&E Solutions" });
        return true;
      }
      // Lojista: vale o e-mail cadastrado do cliente ou o acesso gerado da loja.
      const store = stores.find(
        (s) => normalizeEmail(s.email) === normalized || storeAccessEmail(s.slug) === normalized,
      );
      if (!store) return false;
      setSession({
        role: "lojista",
        email: normalized,
        name: store.ownerName,
        storeSlug: store.slug,
      });
      return true;
    },
    [stores],
  );

  const logout = useCallback(() => setSession(null), []);

  const createClient = useCallback(
    (input: NewClientInput): Store | null => {
      if (sessionRef.current?.role !== "admin") return null;
      const slug = slugify(input.slug || input.name);
      if (!slug || stores.some((s) => s.slug === slug)) return null;
      // O e-mail cadastrado é o login do lojista: não pode ser o acesso de outro.
      const email = normalizeEmail(input.email) || storeAccessEmail(slug);
      if (emailTaken(email, stores) || emailTaken(storeAccessEmail(slug), stores)) return null;
      const template =
        segmentTemplates.find((t) => t.segment === input.segment) ?? segmentTemplates[0];
      const store: Store = {
        slug,
        name: input.name.trim(),
        segment: input.segment,
        tagline: "Novidade na área — peça pelo WhatsApp",
        emoji: template.emoji,
        cover: template.cover,
        promo: "",
        deliveryFee: 5,
        deliveryTime: "30–45 min",
        minOrder: 20,
        freeDeliveryAbove: 100,
        whatsapp: input.whatsapp.replace(/\D/g, "") || "5516999999999",
        categories: [...template.categories],
        products: [],
        ownerName: input.ownerName.trim() || `Equipe ${input.name.trim()}`,
        email,
        plan: input.plan,
        status: "ativa",
        address: "",
        hours: "Seg a sáb, 9h às 18h",
        open: true,
        color: input.color || template.color,
      };
      setStores((prev) => [...prev, store]);
      return store;
    },
    [stores],
  );

  const updateStore = useCallback(
    (slug: string, patch: Partial<Store>): boolean => {
      if (!canEditStore(slug)) return false;
      // E-mail é login: não pode colidir com o acesso do admin ou de outra loja.
      const nextEmail = patch.email !== undefined ? normalizeEmail(patch.email) : undefined;
      if (nextEmail !== undefined && emailTaken(nextEmail, stores, slug)) return false;
      if (patch.slug && patch.slug !== slug && emailTaken(storeAccessEmail(patch.slug), stores, slug)) {
        return false;
      }
      patch = { ...patch, ...(nextEmail !== undefined ? { email: nextEmail || storeAccessEmail(patch.slug ?? slug) } : {}) };
      // Lojista não muda plano/status/slug da própria loja: isso é da L&E.
      const safePatch: Partial<Store> =
        sessionRef.current?.role === "admin"
          ? patch
          : { ...patch, slug: undefined, plan: undefined, status: undefined };
      setStores((prev) =>
        prev.map((s) => (s.slug === slug ? { ...s, ...safePatch, slug: safePatch.slug ?? s.slug } : s)),
      );
      return true;
    },
    [canEditStore, stores],
  );

  const saveProduct = useCallback(
    (slug: string, product: Product): boolean => {
      if (!canEditStore(slug)) return false;
      setStores((prev) =>
        prev.map((s) => {
          if (s.slug !== slug) return s;
          const exists = s.products.some((p) => p.id === product.id);
          return {
            ...s,
            products: exists
              ? s.products.map((p) => (p.id === product.id ? product : p))
              : [...s.products, product],
          };
        }),
      );
      return true;
    },
    [canEditStore],
  );

  const deleteProduct = useCallback(
    (slug: string, productId: string): boolean => {
      if (!canEditStore(slug)) return false;
      setStores((prev) =>
        prev.map((s) =>
          s.slug === slug ? { ...s, products: s.products.filter((p) => p.id !== productId) } : s,
        ),
      );
      return true;
    },
    [canEditStore],
  );

  const duplicateProduct = useCallback(
    (slug: string, productId: string): boolean => {
      if (!canEditStore(slug)) return false;
      setStores((prev) =>
        prev.map((s) => {
          if (s.slug !== slug) return s;
          const original = s.products.find((p) => p.id === productId);
          if (!original) return s;
          const copy: Product = {
            ...original,
            id: `${original.id}-copia-${Date.now().toString(36)}`,
            name: `${original.name} (cópia)`,
            active: false,
          };
          const index = s.products.findIndex((p) => p.id === productId);
          const products = [...s.products];
          products.splice(index + 1, 0, copy);
          return { ...s, products };
        }),
      );
      return true;
    },
    [canEditStore],
  );

  const setCategories = useCallback(
    (slug: string, categories: string[], rename?: { from: string; to: string }): boolean => {
      if (!canEditStore(slug)) return false;
      setStores((prev) =>
        prev.map((s) => {
          if (s.slug !== slug) return s;
          let products = s.products;
          if (rename) {
            products = products.map((p) =>
              p.category === rename.from ? { ...p, category: rename.to } : p,
            );
          }
          // Produtos de categoria excluída vão para "Outros" (criada se preciso).
          const orphans = products.some((p) => !categories.includes(p.category));
          const finalCategories = orphans && !categories.includes("Outros")
            ? [...categories, "Outros"]
            : categories;
          if (orphans) {
            products = products.map((p) =>
              finalCategories.includes(p.category) ? p : { ...p, category: "Outros" },
            );
          }
          return { ...s, categories: finalCategories, products };
        }),
      );
      return true;
    },
    [canEditStore],
  );

  const resetDemo = useCallback((): boolean => {
    if (sessionRef.current?.role !== "admin") return false;
    setStores(defaultStores);
    return true;
  }, []);

  const value = useMemo<BalcaContextValue>(
    () => ({
      stores,
      session,
      hydrated,
      isAdmin,
      lockedStoreSlug,
      canEditStore,
      login,
      logout,
      createClient,
      updateStore,
      saveProduct,
      deleteProduct,
      duplicateProduct,
      setCategories,
      resetDemo,
    }),
    [
      stores, session, hydrated, isAdmin, lockedStoreSlug, canEditStore,
      login, logout, createClient, updateStore,
      saveProduct, deleteProduct, duplicateProduct, setCategories, resetDemo,
    ],
  );

  return <BalcaContext.Provider value={value}>{children}</BalcaContext.Provider>;
}

export function useBalca(): BalcaContextValue {
  const ctx = useContext(BalcaContext);
  if (!ctx) throw new Error("useBalca precisa estar dentro de <BalcaProvider>");
  return ctx;
}
