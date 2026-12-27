"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEMO_SELECTED_STORE_KEY, useBalca } from "@/lib/store";
import { StoreImage, StoreThumb } from "./store-image";
import { brl } from "@/lib/format";
import { planHasOrders, type Addon, type CartItem, type Fulfillment, type Payment, type Product, type Store } from "@/lib/types";
import { buildOrderMessage, cartSubtotal, whatsappLink, type CheckoutInfo } from "@/lib/whatsapp";

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.1Z" />
    </svg>
  );
}

export function Demo() {
  const { stores, session, hydrated } = useBalca();
  const [storeSlug, setStoreSlug] = useState<string | null>(null);
  const store = stores.find((s) => s.slug === storeSlug) ?? stores[0];
  const unavailable = store.status === "pausada" || !store.open;
  // Presença: vitrine de consulta, sem carrinho/pedido. Catálogo/Loja online: pedido completo.
  const hasOrders = planHasOrders(store.plan);

  const [category, setCategory] = useState("Todas");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [info, setInfo] = useState<CheckoutInfo>({
    name: "",
    address: "",
    fulfillment: "entrega",
    payment: "Pix",
    changeFor: "",
  });

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Carrinho nunca vaza para uma loja Presença (troca de loja ou de plano).
  useEffect(() => {
    if (!hasOrders) setCart([]);
  }, [hasOrders, store.slug]);

  // "Ver na vitrine" no painel grava a loja escolhida aqui.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DEMO_SELECTED_STORE_KEY);
      if (saved) setStoreSlug(saved);
    } catch {
      // ignora
    }
  }, []);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.products.filter((p) => p.active).filter((p) => {
      const inCategory = category === "Todas" || p.category === category;
      const inQuery = !q || `${p.name} ${p.description}`.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [store, category, query]);

  const subtotal = cartSubtotal(cart);
  const freeDelivery = subtotal >= store.freeDeliveryAbove;
  const fee = info.fulfillment === "entrega" && cart.length > 0 && !freeDelivery ? store.deliveryFee : 0;
  const total = subtotal + fee;
  const belowMin = cart.length > 0 && subtotal < store.minOrder;
  const message = buildOrderMessage(store, cart, info);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function changeStore(slug: string) {
    setStoreSlug(slug);
    setCategory("Todas");
    setQuery("");
    setCart([]);
    setSelected(null);
    setCopied(false);
  }

  function showToast(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }

  function addToCart(product: Product, quantity: number, addons: Addon[], note: string) {
    if (!hasOrders) return; // Presença não monta pedido
    const unitPrice = product.price + addons.reduce((sum, a) => sum + a.price, 0);
    const key = [product.id, ...addons.map((a) => a.id).sort(), note.trim()].join("|");
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...prev, { key, product, quantity, addons, note, unitPrice }];
    });
    setSelected(null);
    showToast(`${product.name} adicionado ao pedido`);
  }

  function changeQuantity(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const progress = Math.min(100, (subtotal / store.freeDeliveryAbove) * 100);

  return (
    <section id="demo" className="relative overflow-hidden bg-sand/60 py-16">
      <div className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-pine-100/80 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <span className="text-xs font-bold uppercase tracking-widest text-pine-700">Demonstração interativa</span>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Teste como se fosse o cliente</h2>
        <p className="mt-3 max-w-2xl text-ink/65">
          Escolha uma loja modelo: nas lojas do plano Catálogo, monte o carrinho e veja a mensagem que
          chegaria no WhatsApp do lojista; na do plano Presença (Pet Modelo), os produtos são vitrine de
          consulta, sem carrinho — o cliente chama a loja no WhatsApp.
          É tudo fictício — nada é enviado de verdade. E os bastidores também funcionam:{" "}
          <Link href={hydrated && session ? "/admin" : "/login"} className="font-semibold text-pine-700 underline decoration-pine-500/50 underline-offset-2 hover:text-pine-600">
            entre na área administrativa
          </Link>{" "}
          para cadastrar clientes e produtos e ver o reflexo aqui na vitrine.
        </p>

        <div className="mt-8 flex flex-wrap gap-2.5" role="tablist" aria-label="Lojas modelo">
          {stores.map((s) => (
            <button
              key={s.slug}
              role="tab"
              aria-selected={s.slug === storeSlug}
              onClick={() => changeStore(s.slug)}
              className={`flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold transition duration-300 ${
                s.slug === storeSlug
                  ? "bg-ink text-white shadow-lift"
                  : "bg-white text-ink/70 shadow-sm ring-1 ring-ink/10 hover:-translate-y-0.5 hover:ring-pine-500"
              }`}
            >
              <StoreThumb src={s.cover} alt="" size={32} className="h-8 w-8 rounded-full object-cover" />
              {s.name}
              {s.plan === "Presença" && (
                <span className="rounded-full bg-pine-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine-700">Presença · consulta</span>
              )}
              {s.status === "pausada" && (
                <span className="rounded-full bg-tangerine/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tangerine">Pausada</span>
              )}
            </button>
          ))}
        </div>

        <div key={store.slug} className="mt-5 animate-fade-up overflow-hidden rounded-[1.8rem] bg-white shadow-soft ring-1 ring-ink/5">
          <div className="grid lg:grid-cols-[1fr_384px]">
            {/* Vitrine */}
            <div className="min-w-0">
              <div className="relative">
                <div className="relative h-44 sm:h-52">
                  <StoreImage src={store.cover} alt={`Capa da ${store.name}`} sizes="(min-width:1024px) 720px, 100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
                  <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {unavailable ? (
                      <><span className="h-2 w-2 rounded-full bg-tangerine" /> {store.status === "pausada" ? "Loja pausada" : "Fechado agora"}</>
                    ) : (
                      <><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Aberto agora</>
                    )}
                  </span>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end gap-3.5 text-white sm:left-7">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-3xl shadow-lift ring-4 ring-white/25" aria-hidden>
                      {store.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">{store.segment}{store.hours ? ` · ${store.hours}` : ""}</p>
                      <h3 className="truncate font-display text-2xl font-extrabold leading-tight sm:text-3xl">{store.name}</h3>
                      <p className="truncate text-sm text-white/85">{store.tagline}</p>
                    </div>
                  </div>
                </div>
                {hasOrders ? (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-ink/5 bg-white px-5 py-3 text-xs font-medium text-ink/65 sm:px-7">
                    <span>🛵 {store.deliveryTime}</span>
                    <span>Entrega {brl(store.deliveryFee)}</span>
                    <span className="font-semibold text-pine-700">Grátis acima de {brl(store.freeDeliveryAbove)}</span>
                    <span>Pedido mínimo {brl(store.minOrder)}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-ink/5 bg-white px-5 py-3 text-xs font-medium text-ink/65 sm:px-7">
                    {store.address && <span>📍 {store.address}</span>}
                    {store.hours && <span>🕐 {store.hours}</span>}
                    <span className="font-semibold text-pine-700">Consulte disponibilidade pelo WhatsApp</span>
                  </div>
                )}
                {store.promo && (
                  <div className="px-5 py-2.5 text-center text-[13px] font-bold text-white sm:px-7" style={{ backgroundColor: store.color }}>
                    {store.promo}
                  </div>
                )}
                {unavailable && (
                  <div className="bg-ink px-5 py-3 text-center text-[13px] font-semibold text-white sm:px-7">
                    {store.status === "pausada"
                      ? hasOrders
                        ? "Esta loja está pausada na plataforma — pedidos temporariamente indisponíveis."
                        : "Esta loja está pausada na plataforma no momento."
                      : `Estamos fechados agora${store.hours ? ` · ${store.hours}` : ""}. Você pode olhar os produtos e voltar no horário de funcionamento.`}
                  </div>
                )}
              </div>

              <div className="px-5 py-5 sm:px-7">
                <div className="relative">
                  <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink/35" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={hasOrders ? "Buscar no catálogo…" : "Buscar produto…"}
                    className="w-full rounded-full bg-cream py-3 pl-11 pr-4 text-sm text-ink outline-none ring-1 ring-ink/10 transition placeholder:text-ink/40 focus:bg-white focus:ring-2 focus:ring-pine-500"
                  />
                </div>

                <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7">
                  {["Todas", ...store.categories].map((c) => (
                    <button
                      key={c}
                      onClick={() => setCategory(c)}
                      style={category === c ? { backgroundColor: store.color } : undefined}
                      className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                        category === c ? "text-white shadow-lift" : "bg-cream text-ink/65 ring-1 ring-ink/10 hover:ring-pine-500"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {products.length === 0 ? (
                  <div className="py-14 text-center">
                    <p className="text-4xl" aria-hidden>🔎</p>
                    <p className="mt-2 text-sm text-ink/50">
                      {store.products.filter((p) => p.active).length === 0
                        ? "Esta loja ainda não tem produtos publicados. Cadastre no painel e eles aparecem aqui."
                        : "Nada encontrado para essa busca."}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {products.map((product) => {
                      const discount = product.oldPrice
                        ? Math.round((1 - product.price / product.oldPrice) * 100)
                        : 0;
                      return (
                        <article
                          key={product.id}
                          className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/[.07] transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                        >
                          <button onClick={() => setSelected(product)} className="relative block h-36 w-full overflow-hidden text-left" aria-label={`Ver ${product.name}`}>
                            <StoreImage
                              src={product.image}
                              alt={product.name}
                              sizes="(min-width:640px) 340px, 100vw"
                              className="object-cover transition duration-500 group-hover:scale-105"
                            />
                            <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition group-hover:opacity-100" />
                            {discount > 0 && (
                              <span className="absolute left-3 top-3 rounded-full bg-tangerine px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                                −{discount}%
                              </span>
                            )}
                            {product.tag && (
                              <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                                {product.tag}
                              </span>
                            )}
                          </button>
                          <div className="flex flex-1 flex-col p-4">
                            <h4 className="text-[15px] font-bold leading-snug text-ink">{product.name}</h4>
                            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink/55">{product.description}</p>
                            <div className="mt-auto flex items-end justify-between pt-3">
                              <p className="leading-tight">
                                {product.oldPrice && (
                                  <span className="block text-xs text-ink/40 line-through">{brl(product.oldPrice)}</span>
                                )}
                                <strong className="font-display text-[17px] font-extrabold" style={{ color: store.color }}>{brl(product.price)}</strong>
                              </p>
                              {hasOrders ? (
                                <button
                                  onClick={() => setSelected(product)}
                                  disabled={unavailable}
                                  style={{ backgroundColor: store.color }}
                                  className="flex items-center gap-1 rounded-full py-2 pl-3.5 pr-4 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <span className="text-base leading-none">+</span> Adicionar
                                </button>
                              ) : (
                                <a
                                  href={unavailable ? undefined : whatsappLink(store, `Olá! Vi o produto "${product.name}" (${brl(product.price)}) na página da ${store.name} e queria consultar a disponibilidade.`)}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-disabled={unavailable}
                                  className={`flex items-center gap-1.5 rounded-full py-2 pl-3 pr-3.5 text-xs font-bold text-white shadow-sm transition ${unavailable ? "pointer-events-none bg-ink/25" : "bg-[#1faa55] hover:brightness-105 active:scale-95"}`}
                                >
                                  <WhatsAppIcon className="h-3.5 w-3.5" /> Consultar
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Carrinho / checkout (Catálogo) ou consulta (Presença) */}
            <aside className="border-t border-ink/5 bg-cream/70 px-5 py-6 sm:px-6 lg:border-l lg:border-t-0">
              {!hasOrders ? (
                <ConsultPanel store={store} unavailable={unavailable} />
              ) : (
              <div className="lg:sticky lg:top-24">
                <h3 className="flex items-center justify-between font-display text-lg font-extrabold text-ink">
                  Seu pedido
                  {itemCount > 0 && (
                    <span key={itemCount} className="animate-pop rounded-full bg-pine-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      {itemCount} {itemCount === 1 ? "item" : "itens"}
                    </span>
                  )}
                </h3>

                {cart.length === 0 ? (
                  <div className="mt-4 rounded-3xl border-2 border-dashed border-ink/10 bg-white/60 px-4 py-8 text-center">
                    <p className="text-4xl" aria-hidden>🧺</p>
                    <p className="mt-2 text-sm font-medium text-ink/55">
                      Carrinho vazio.<br />Adicione um item do catálogo para testar.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-4 rounded-2xl bg-white p-3.5 ring-1 ring-ink/5">
                      <p className="text-xs font-medium text-ink/65">
                        {freeDelivery ? (
                          <span className="font-bold text-pine-700">Você ganhou entrega grátis 🎉</span>
                        ) : (
                          <>Faltam <strong className="text-ink">{brl(store.freeDeliveryAbove - subtotal)}</strong> para entrega grátis</>
                        )}
                      </p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-pine-500 to-pine-600 transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <ul className="mt-3 space-y-2">
                      {cart.map((item) => (
                        <li key={item.key} className="animate-pop rounded-2xl bg-white p-3 ring-1 ring-ink/5">
                          <div className="flex gap-3">
                            <StoreThumb src={item.product.image} alt="" size={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold leading-snug text-ink">{item.product.name}</p>
                                <p className="shrink-0 text-sm font-bold text-pine-700">{brl(item.unitPrice * item.quantity)}</p>
                              </div>
                              {item.addons.length > 0 && (
                                <p className="mt-0.5 text-xs text-ink/50">+ {item.addons.map((a) => a.name).join(", ")}</p>
                              )}
                              {item.note.trim() && <p className="mt-0.5 text-xs italic text-ink/50">“{item.note.trim()}”</p>}
                              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-cream p-1 ring-1 ring-ink/[.07]">
                                <button aria-label="Diminuir" onClick={() => changeQuantity(item.key, -1)} className="grid h-6 w-6 place-items-center rounded-full bg-white font-bold text-ink shadow-sm transition active:scale-90">−</button>
                                <span className="min-w-6 text-center text-sm font-bold">{item.quantity}</span>
                                <button aria-label="Aumentar" onClick={() => changeQuantity(item.key, 1)} className="grid h-6 w-6 place-items-center rounded-full bg-white font-bold text-ink shadow-sm transition active:scale-90">+</button>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink/45">1 · Como você quer receber?</p>
                    <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Entrega ou retirada">
                      {(["entrega", "retirada"] as Fulfillment[]).map((option) => (
                        <button
                          key={option}
                          onClick={() => setInfo({ ...info, fulfillment: option })}
                          className={`rounded-2xl py-2.5 text-sm font-semibold transition ${
                            info.fulfillment === option
                              ? "bg-ink text-white shadow-lift"
                              : "bg-white text-ink/65 ring-1 ring-ink/10 hover:ring-pine-500"
                          }`}
                        >
                          {option === "entrega" ? "🛵 Entrega" : "🏪 Retirada"}
                        </button>
                      ))}
                    </div>

                    <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink/45">2 · Seus dados e pagamento</p>
                    <div className="mt-2 space-y-2">
                      <input
                        value={info.name}
                        onChange={(e) => setInfo({ ...info, name: e.target.value })}
                        placeholder="Seu nome"
                        className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm outline-none ring-1 ring-ink/10 transition placeholder:text-ink/40 focus:ring-2 focus:ring-pine-500"
                      />
                      {info.fulfillment === "entrega" && (
                        <input
                          value={info.address}
                          onChange={(e) => setInfo({ ...info, address: e.target.value })}
                          placeholder="Endereço de entrega"
                          className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm outline-none ring-1 ring-ink/10 transition placeholder:text-ink/40 focus:ring-2 focus:ring-pine-500"
                        />
                      )}
                      <div className="flex gap-2">
                        <select
                          value={info.payment}
                          onChange={(e) => setInfo({ ...info, payment: e.target.value as Payment })}
                          className="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2.5 text-sm outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-pine-500"
                          aria-label="Forma de pagamento"
                        >
                          <option>Pix</option>
                          <option>Cartão na entrega</option>
                          <option>Dinheiro</option>
                        </select>
                        {info.payment === "Dinheiro" && (
                          <input
                            value={info.changeFor}
                            onChange={(e) => setInfo({ ...info, changeFor: e.target.value })}
                            placeholder="Troco para…"
                            className="w-32 rounded-2xl bg-white px-3 py-2.5 text-sm outline-none ring-1 ring-ink/10 placeholder:text-ink/40 focus:ring-2 focus:ring-pine-500"
                          />
                        )}
                      </div>
                    </div>

                    <dl className="mt-4 space-y-1.5 rounded-2xl bg-white p-4 text-sm text-ink/70 ring-1 ring-ink/5">
                      <div className="flex justify-between"><dt>Subtotal</dt><dd>{brl(subtotal)}</dd></div>
                      <div className="flex justify-between">
                        <dt>Entrega</dt>
                        <dd className={fee === 0 ? "font-semibold text-pine-700" : ""}>
                          {info.fulfillment === "retirada" ? "Retirada" : fee === 0 ? "Grátis" : brl(fee)}
                        </dd>
                      </div>
                      <div className="flex justify-between border-t border-dashed border-ink/15 pt-2.5 font-display text-base font-extrabold text-ink">
                        <dt>Total</dt><dd>{brl(total)}</dd>
                      </div>
                    </dl>

                    {belowMin && (
                      <p className="mt-3 rounded-2xl bg-tangerine/10 px-3.5 py-2.5 text-xs font-semibold text-tangerine ring-1 ring-tangerine/20">
                        Faltam {brl(store.minOrder - subtotal)} para o pedido mínimo de {brl(store.minOrder)}.
                      </p>
                    )}

                    <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink/45">3 · É assim que chega no WhatsApp</p>
                    <div className="chat-wallpaper mt-2 rounded-3xl p-3 ring-1 ring-ink/[.07]">
                      <div className="relative ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-3 shadow-sm">
                        <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink/90">
                          {message}
                        </pre>
                        <p className="mt-1.5 text-right text-[10px] text-ink/45">
                          agora <span className="font-bold text-sky-500">✓✓</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <a
                        href={belowMin || unavailable ? undefined : whatsappLink(store, message)}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={belowMin || unavailable}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white transition ${
                          belowMin || unavailable ? "pointer-events-none bg-ink/25" : "bg-[#1faa55] shadow-lift hover:-translate-y-0.5 hover:brightness-105"
                        }`}
                      >
                        <WhatsAppIcon /> Enviar pedido
                      </a>
                      <button
                        onClick={copyMessage}
                        className="rounded-full bg-white px-4 py-3.5 text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500 active:scale-95"
                      >
                        {copied ? "Copiado ✓" : "Copiar"}
                      </button>
                    </div>
                    <p className="mt-2 text-center text-[11px] text-ink/45">Número fictício da demonstração.</p>
                  </>
                )}
              </div>
              )}
            </aside>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 animate-toast items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-soft">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-pine-500 text-[11px]">✓</span>
          {toast}
        </div>
      )}

      {selected && (
        <ProductModal product={selected} store={store} hasOrders={hasOrders} unavailable={unavailable} onClose={() => setSelected(null)} onAdd={addToCart} />
      )}
    </section>
  );
}

/** Painel lateral do plano Presença: sem carrinho, conversa direta no WhatsApp. */
function ConsultPanel({ store, unavailable }: { store: Store; unavailable: boolean }) {
  return (
    <div className="lg:sticky lg:top-24">
      <h3 className="font-display text-lg font-extrabold text-ink">Fale com a loja</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        Nesta loja, os produtos são uma <strong className="text-ink">vitrine de consulta</strong>:
        veja foto e preço aqui e confirme disponibilidade direto com a equipe pelo WhatsApp.
      </p>
      <a
        href={unavailable ? undefined : whatsappLink(store, `Olá! Vi a página da ${store.name} e queria consultar um produto.`)}
        target="_blank"
        rel="noreferrer"
        aria-disabled={unavailable}
        className={`mt-4 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white transition ${
          unavailable ? "pointer-events-none bg-ink/25" : "bg-[#1faa55] shadow-lift hover:-translate-y-0.5 hover:brightness-105"
        }`}
      >
        <WhatsAppIcon /> Chamar no WhatsApp
      </a>
      <p className="mt-2 text-center text-[11px] text-ink/45">Número fictício da demonstração.</p>
      <dl className="mt-4 space-y-2 rounded-2xl bg-white p-4 text-sm text-ink/70 ring-1 ring-ink/5">
        {store.hours && (
          <div className="flex justify-between gap-3"><dt className="font-semibold text-ink/50">Horário</dt><dd className="text-right">{store.hours}</dd></div>
        )}
        {store.address && (
          <div className="flex justify-between gap-3"><dt className="font-semibold text-ink/50">Endereço</dt><dd className="text-right">{store.address}</dd></div>
        )}
        <div className="flex justify-between gap-3"><dt className="font-semibold text-ink/50">Plano</dt><dd>Presença · consulta</dd></div>
      </dl>
      <p className="mt-3 rounded-2xl bg-pine-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-pine-800 ring-1 ring-pine-100">
        É lojista? No plano Catálogo, o cliente monta o pedido aqui e ele chega formatado no seu WhatsApp.
      </p>
    </div>
  );
}

function ProductModal({
  product,
  store,
  hasOrders,
  unavailable,
  onClose,
  onAdd,
}: {
  product: Product;
  store: Store;
  hasOrders: boolean;
  unavailable: boolean;
  onClose: () => void;
  onAdd: (product: Product, quantity: number, addons: Addon[], note: string) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [chosen, setChosen] = useState<Addon[]>([]);
  const [note, setNote] = useState("");

  const unitPrice = product.price + chosen.reduce((sum, a) => sum + a.price, 0);

  function toggle(addon: Addon) {
    setChosen((prev) =>
      prev.some((a) => a.id === addon.id) ? prev.filter((a) => a.id !== addon.id) : [...prev, addon],
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-ink/55 backdrop-blur-[2px] sm:place-items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md animate-pop overflow-auto rounded-t-[1.8rem] bg-white shadow-soft sm:rounded-[1.8rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52">
          <StoreImage src={product.image} alt={product.name} sizes="448px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-lg font-bold text-ink shadow transition hover:rotate-90"
          >
            ×
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <h3 className="font-display text-2xl font-extrabold leading-tight">{product.name}</h3>
            <p className="mt-0.5 text-sm text-white/85">
              {product.oldPrice && <span className="mr-2 line-through opacity-70">{brl(product.oldPrice)}</span>}
              <strong className="text-base">{brl(product.price)}</strong>
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-ink/65">{product.description}</p>

          {hasOrders && product.addons && product.addons.length > 0 && (
            <fieldset className="mt-5">
              <legend className="font-display text-sm font-bold text-ink">Turbine seu pedido</legend>
              <div className="mt-2.5 space-y-2">
                {product.addons.map((addon) => {
                  const active = chosen.some((a) => a.id === addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl px-4 py-3 text-sm ring-1 transition ${
                        active ? "bg-pine-50 ring-2 ring-pine-500" : "bg-cream/70 ring-ink/5 hover:ring-pine-500/50"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-medium">
                        <input type="checkbox" checked={active} onChange={() => toggle(addon)} className="h-4 w-4 accent-pine-600" />
                        {addon.name}
                      </span>
                      <span className="font-bold text-pine-700">+ {brl(addon.price)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {hasOrders && (
          <label className="mt-5 block">
            <span className="font-display text-sm font-bold text-ink">Alguma observação?</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Ex.: sem cebola, ponto da massa…"
              className="mt-2 w-full rounded-2xl bg-cream/70 px-4 py-3 text-sm outline-none ring-1 ring-ink/10 transition placeholder:text-ink/40 focus:bg-white focus:ring-2 focus:ring-pine-500"
            />
          </label>
          )}

          {!hasOrders ? (
            <div className="mt-5">
              <a
                href={unavailable ? undefined : whatsappLink(store, `Olá! Vi o produto "${product.name}" (${brl(product.price)}) na página da ${store.name} e queria consultar a disponibilidade.`)}
                target="_blank"
                rel="noreferrer"
                aria-disabled={unavailable}
                className={`flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white transition ${
                  unavailable ? "pointer-events-none bg-ink/25" : "bg-[#1faa55] shadow-lift hover:brightness-105 active:scale-[.98]"
                }`}
              >
                <WhatsAppIcon /> Consultar pelo WhatsApp
              </a>
              <button onClick={onClose} className="mt-2 w-full rounded-full bg-cream py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">
                Voltar aos produtos
              </button>
              <p className="mt-2 text-center text-[11px] text-ink/45">Consulte disponibilidade pelo WhatsApp · número fictício da demonstração.</p>
            </div>
          ) : (
          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-cream p-1.5 ring-1 ring-ink/[.07]">
              <button aria-label="Diminuir" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white text-lg font-bold shadow-sm transition active:scale-90">−</button>
              <span className="min-w-7 text-center font-display font-extrabold">{quantity}</span>
              <button aria-label="Aumentar" onClick={() => setQuantity(quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white text-lg font-bold shadow-sm transition active:scale-90">+</button>
            </div>
            <button
              onClick={() => onAdd(product, quantity, chosen, note)}
              disabled={unavailable}
              className="flex-1 rounded-full bg-pine-600 py-3.5 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {unavailable ? "Loja indisponível" : `Adicionar · ${brl(unitPrice * quantity)}`}
            </button>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
