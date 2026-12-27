export interface Addon {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  category: string;
  emoji: string;
  image: string;
  tag?: string;
  /** Produto pausado (false) some do catálogo da vitrine. */
  active: boolean;
  addons?: Addon[];
}

export type PlanName = "Presença" | "Catálogo" | "Loja online";

/**
 * Regra de plano: no Presença os produtos aparecem na vitrine para consulta,
 * mas sem carrinho/pedido — o cliente chama a loja no WhatsApp.
 * Catálogo e Loja online têm carrinho, checkout e pedido formatado.
 */
export function planHasOrders(plan: PlanName): boolean {
  return plan !== "Presença";
}
export type StoreStatus = "ativa" | "pausada";

export interface Store {
  slug: string;
  name: string;
  segment: string;
  tagline: string;
  emoji: string;
  cover: string;
  promo: string;
  deliveryFee: number;
  deliveryTime: string;
  minOrder: number;
  freeDeliveryAbove: number;
  whatsapp: string;
  categories: string[];
  products: Product[];
  // Campos administrativos (cliente da L&E)
  ownerName: string;
  email: string;
  plan: PlanName;
  status: StoreStatus;
  address: string;
  hours: string;
  /** Loja aberta/fechada agora (controlado pelo lojista). */
  open: boolean;
  /** Cor principal da página da loja (hex). */
  color: string;
}

export interface CartItem {
  key: string;
  product: Product;
  quantity: number;
  addons: Addon[];
  note: string;
  unitPrice: number;
}

export type Fulfillment = "entrega" | "retirada";
export type Payment = "Pix" | "Cartão na entrega" | "Dinheiro";

/**
 * Sessão demonstrável.
 * - admin: equipe L&E, enxerga e troca de cliente livremente.
 * - lojista: travado na própria loja (storeSlug fixo, definido no login).
 */
export type Session =
  | { role: "admin"; email: string; name: string }
  | { role: "lojista"; email: string; name: string; storeSlug: string };
