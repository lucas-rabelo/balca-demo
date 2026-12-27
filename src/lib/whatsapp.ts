import { brl } from "./format";
import type { CartItem, Fulfillment, Payment, Store } from "./types";

export interface CheckoutInfo {
  name: string;
  address: string;
  fulfillment: Fulfillment;
  payment: Payment;
  changeFor: string;
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function buildOrderMessage(store: Store, items: CartItem[], info: CheckoutInfo): string {
  const subtotal = cartSubtotal(items);
  const fee = info.fulfillment === "entrega" && subtotal < store.freeDeliveryAbove ? store.deliveryFee : 0;
  const total = subtotal + fee;

  const lines: string[] = [
    `*Novo pedido — ${store.name}*`,
    "",
    ...items.flatMap((item) => {
      const itemLines = [
        `${item.quantity}x ${item.product.name} — ${brl(item.unitPrice * item.quantity)}`,
      ];
      item.addons.forEach((addon) => itemLines.push(`   + ${addon.name} (${brl(addon.price)})`));
      if (item.note.trim()) itemLines.push(`   Obs: ${item.note.trim()}`);
      return itemLines;
    }),
    "",
    `Subtotal: ${brl(subtotal)}`,
    info.fulfillment === "entrega" ? (fee === 0 ? "Entrega: grátis" : `Entrega: ${brl(fee)}`) : "Retirada no local",
    `*Total: ${brl(total)}*`,
    "",
    `Nome: ${info.name || "—"}`,
    info.fulfillment === "entrega" ? `Endereço: ${info.address || "—"}` : "Vou retirar no balcão",
    `Pagamento: ${info.payment}${info.payment === "Dinheiro" && info.changeFor ? ` (troco para ${info.changeFor})` : ""}`,
    "",
    "Pedido feito pelo Balca",
  ];

  return lines.join("\n");
}

export function whatsappLink(store: Store, message: string): string {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}
