"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { colorOptions, galleryImages } from "@/lib/data";
import { brl } from "@/lib/format";
import { DEMO_SELECTED_STORE_KEY, useBalca } from "@/lib/store";
import { planHasOrders, type Product, type Store } from "@/lib/types";
import { Logo } from "./sections";
import { StoreImage, StoreThumb } from "./store-image";

type Tab = "geral" | "produtos" | "categorias" | "config";

const inputClass =
  "w-full rounded-2xl border border-ink/10 bg-cream/60 px-4 py-2.5 outline-none transition focus:border-pine-500 focus:bg-white";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-pine-600" : "bg-ink/20"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

function GalleryPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (src: string) => void;
}) {
  return (
    <div>
      <div className="grid max-h-44 grid-cols-6 gap-1.5 overflow-y-auto rounded-2xl bg-cream/60 p-2 ring-1 ring-ink/5 sm:grid-cols-8">
        {galleryImages.map((src) => (
          <button
            key={src}
            type="button"
            onClick={() => onChange(src)}
            aria-pressed={value === src}
            className={`relative aspect-square overflow-hidden rounded-lg ring-2 transition ${
              value === src ? "ring-pine-600" : "ring-transparent hover:ring-pine-500/50"
            }`}
          >
            <StoreImage src={src} alt="" sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <input
        value={value.startsWith("http") ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="…ou cole a URL de uma foto"
        className={`${inputClass} mt-2`}
      />
    </div>
  );
}

function PresenceNotice() {
  return (
    <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200/70">
      <strong>Plano Presença:</strong> seus produtos aparecem na vitrine para
      consulta, com foto, descrição e preço — sem carrinho nem pedido online.
      O cliente vê e chama a sua loja no WhatsApp.
    </p>
  );
}

/* ---------------- Visão geral ---------------- */

function Overview({ store }: { store: Store }) {
  const { updateMyStore } = useBalca();
  const [copied, setCopied] = useState(false);
  const activeProducts = store.products.filter((p) => p.active).length;

  function viewStorefront() {
    try {
      window.localStorage.setItem(DEMO_SELECTED_STORE_KEY, store.slug);
    } catch {
      // ignora
    }
  }

  async function copyLink() {
    viewStorefront();
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#demo`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4">
      {store.plan === "Presença" && <PresenceNotice />}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-widest text-ink/45">Plano</p>
          <p className="mt-1 font-display text-2xl font-extrabold">{store.plan}</p>
          <p className="mt-1 text-sm text-ink/55">
            {planHasOrders(store.plan)
              ? "Carrinho e pedido pelo WhatsApp liberados."
              : "Vitrine de consulta, sem carrinho."}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-widest text-ink/45">Produtos ativos</p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {activeProducts}
            <span className="text-base font-semibold text-ink/40"> / {store.products.length}</span>
          </p>
          <p className="mt-1 text-sm text-ink/55">em {store.categories.length} categorias</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-widest text-ink/45">Loja agora</p>
          <div className="mt-2 flex items-center gap-3">
            <Toggle
              checked={store.open}
              onChange={(open) => updateMyStore({ open })}
              label="Loja aberta ou fechada"
            />
            <span className={`font-display text-lg font-extrabold ${store.open ? "text-pine-700" : "text-ink/50"}`}>
              {store.open ? "Aberta" : "Fechada"}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink/55">{store.hours}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
        <p className="font-display text-lg font-extrabold">Sua página na vitrine</p>
        <p className="mt-1 text-sm text-ink/60">
          É o link que você divulga no Instagram, no Google e no QR code do balcão.
          Nesta demonstração, ele abre a vitrine já na sua loja.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/#demo"
            onClick={viewStorefront}
            className="rounded-full bg-pine-600 px-5 py-2.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-pine-700"
          >
            Ver minha vitrine
          </Link>
          <button
            type="button"
            onClick={copyLink}
            className="rounded-full bg-white px-5 py-2.5 font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
          >
            {copied ? "Link copiado!" : "Copiar link da loja"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Produtos ---------------- */

interface ProductDraft {
  id: string | null;
  name: string;
  description: string;
  price: string;
  oldPrice: string;
  category: string;
  image: string;
  tag: string;
  active: boolean;
}

function parseMoney(value: string): number {
  const parsed = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}
function moneyInput(value: number | undefined): string {
  return value ? value.toFixed(2).replace(".", ",") : "";
}

function Products({ store }: { store: Store }) {
  const { saveProduct, deleteProduct, duplicateProduct } = useBalca();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.products;
    return store.products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
    );
  }, [store.products, query]);

  function flash(message: string) {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 2500);
  }

  function newProduct() {
    setDraft({
      id: null,
      name: "",
      description: "",
      price: "",
      oldPrice: "",
      category: store.categories[0] ?? "Outros",
      image: store.cover,
      tag: "",
      active: true,
    });
  }

  function editProduct(product: Product) {
    setDraft({
      id: product.id,
      name: product.name,
      description: product.description,
      price: moneyInput(product.price),
      oldPrice: moneyInput(product.oldPrice),
      category: product.category,
      image: product.image,
      tag: product.tag ?? "",
      active: product.active,
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft || !draft.name.trim()) return;
    const original = draft.id ? store.products.find((p) => p.id === draft.id) : undefined;
    const oldPrice = parseMoney(draft.oldPrice);
    saveProduct({
      id: draft.id ?? `p-${Math.random().toString(36).slice(2, 10)}`,
      name: draft.name.trim(),
      description: draft.description.trim(),
      price: parseMoney(draft.price),
      oldPrice: oldPrice > 0 ? oldPrice : undefined,
      category: draft.category,
      emoji: original?.emoji ?? store.emoji,
      image: draft.image.trim() || store.cover,
      tag: draft.tag.trim() || undefined,
      active: draft.active,
      addons: original?.addons,
    });
    setDraft(null);
    flash(draft.id ? "Produto atualizado — já aparece assim na vitrine." : "Produto cadastrado — já aparece na vitrine.");
  }

  return (
    <div className="space-y-4">
      {store.plan === "Presença" && <PresenceNotice />}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar produto ou categoria…"
          className={`${inputClass} min-w-52 flex-1`}
        />
        <button
          type="button"
          onClick={newProduct}
          className="rounded-full bg-pine-600 px-5 py-2.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-pine-700"
        >
          + Novo produto
        </button>
      </div>
      {feedback && (
        <p role="status" className="rounded-2xl bg-pine-50 px-4 py-3 text-sm font-medium text-pine-700 ring-1 ring-pine-100">
          {feedback}
        </p>
      )}

      {draft && (
        <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-pine-100">
          <p className="font-display text-lg font-extrabold">
            {draft.id ? "Editar produto" : "Novo produto"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome">
              <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inputClass} placeholder="Ex.: Pizza Calabresa" />
            </Field>
            <Field label="Categoria">
              <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={inputClass}>
                {store.categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Preço (R$)">
              <input inputMode="decimal" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={inputClass} placeholder="49,90" />
            </Field>
            <Field label="Preço antigo / promoção (R$, opcional)">
              <input inputMode="decimal" value={draft.oldPrice} onChange={(e) => setDraft({ ...draft, oldPrice: e.target.value })} className={inputClass} placeholder="59,90" />
            </Field>
            <Field label="Selo (opcional)">
              <input value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} className={inputClass} placeholder="Ex.: Mais pedida, Oferta, Novo" />
            </Field>
            <div className="flex items-end gap-3 pb-1">
              <Toggle checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} label="Produto ativo na vitrine" />
              <span className="text-sm font-semibold">{draft.active ? "Ativo na vitrine" : "Pausado (some da vitrine)"}</span>
            </div>
          </div>
          <Field label="Descrição">
            <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={2} className={inputClass} placeholder="O que o cliente precisa saber sobre este produto" />
          </Field>
          <Field label="Foto">
            <GalleryPicker value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-pine-600 px-6 py-2.5 font-bold text-white transition hover:bg-pine-700">
              Salvar produto
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-full bg-white px-6 py-2.5 font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500">
              Cancelar
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-2.5">
        {visible.map((product) => (
          <li key={product.id} className="flex items-center gap-3 rounded-3xl bg-white p-3.5 shadow-sm ring-1 ring-ink/5">
            <StoreThumb src={product.image} alt="" size={52} className={`h-[52px] w-[52px] rounded-2xl object-cover ${product.active ? "" : "opacity-40 grayscale"}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                {product.name}
                {product.tag && (
                  <span className="ml-2 rounded-full bg-tangerine/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tangerine">
                    {product.tag}
                  </span>
                )}
                {!product.active && (
                  <span className="ml-2 rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink/55">
                    Pausado
                  </span>
                )}
              </p>
              <p className="truncate text-sm text-ink/55">
                {product.category} · {brl(product.price)}
                {product.oldPrice ? ` · de ${brl(product.oldPrice)}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
              <button type="button" onClick={() => editProduct(product)} className="rounded-full bg-cream px-3.5 py-1.5 text-sm font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500">
                Editar
              </button>
              <button
                type="button"
                onClick={() => { duplicateProduct(product.id); flash("Produto duplicado."); }}
                className="rounded-full bg-cream px-3.5 py-1.5 text-sm font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500"
              >
                Duplicar
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(product)}
                className="rounded-full bg-red-50 px-3.5 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-red-100 transition hover:ring-red-300"
              >
                Excluir
              </button>
            </div>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="rounded-3xl bg-white p-6 text-center text-sm text-ink/55 ring-1 ring-ink/5">
            Nenhum produto encontrado. Cadastre o primeiro em “Novo produto”.
          </li>
        )}
      </ul>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-[1.75rem] bg-white p-6 shadow-soft">
            <p className="font-display text-lg font-extrabold">Excluir “{confirmDelete.name}”?</p>
            <p className="mt-2 text-sm text-ink/60">O produto sai da vitrine na hora. Essa ação não tem desfazer.</p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => { deleteProduct(confirmDelete.id); setConfirmDelete(null); flash("Produto excluído."); }}
                className="flex-1 rounded-full bg-red-600 py-2.5 font-bold text-white transition hover:bg-red-700"
              >
                Excluir
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-full bg-white py-2.5 font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Categorias ---------------- */

function Categories({ store }: { store: Store }) {
  const { setCategories } = useBalca();
  const [newCategory, setNewCategory] = useState("");
  const [renaming, setRenaming] = useState<{ from: string; to: string } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function flash(message: string) {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 2500);
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    if (store.categories.includes(name)) {
      flash("Essa categoria já existe.");
      return;
    }
    setCategories([...store.categories, name]);
    setNewCategory("");
    flash(`Categoria “${name}” criada.`);
  }

  function confirmRename() {
    if (!renaming) return;
    const to = renaming.to.trim();
    if (!to || to === renaming.from) {
      setRenaming(null);
      return;
    }
    setCategories(
      store.categories.map((c) => (c === renaming.from ? to : c)),
      { from: renaming.from, to },
    );
    setRenaming(null);
    flash("Categoria renomeada — os produtos acompanharam.");
  }

  function remove(category: string) {
    setCategories(store.categories.filter((c) => c !== category));
    flash(`Categoria “${category}” excluída — os produtos dela foram para “Outros”.`);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Nova categoria…"
          className={`${inputClass} min-w-52 flex-1`}
        />
        <button type="submit" className="rounded-full bg-pine-600 px-5 py-2.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-pine-700">
          + Adicionar
        </button>
      </form>
      {feedback && (
        <p role="status" className="rounded-2xl bg-pine-50 px-4 py-3 text-sm font-medium text-pine-700 ring-1 ring-pine-100">
          {feedback}
        </p>
      )}
      <ul className="space-y-2.5">
        {store.categories.map((category) => {
          const count = store.products.filter((p) => p.category === category).length;
          const isRenaming = renaming?.from === category;
          return (
            <li key={category} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
              {isRenaming ? (
                <>
                  <input
                    autoFocus
                    value={renaming.to}
                    onChange={(e) => setRenaming({ from: category, to: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && confirmRename()}
                    className={`${inputClass} flex-1`}
                  />
                  <button type="button" onClick={confirmRename} className="rounded-full bg-pine-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-pine-700">
                    Salvar
                  </button>
                  <button type="button" onClick={() => setRenaming(null)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500">
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{category}</p>
                    <p className="text-sm text-ink/55">{count} {count === 1 ? "produto" : "produtos"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRenaming({ from: category, to: category })}
                    className="rounded-full bg-cream px-3.5 py-1.5 text-sm font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500"
                  >
                    Renomear
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(category)}
                    className="rounded-full bg-red-50 px-3.5 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-red-100 transition hover:ring-red-300"
                  >
                    Excluir
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-ink/55">
        Ao excluir uma categoria, os produtos dela vão para “Outros” — nada some da vitrine.
      </p>
    </div>
  );
}

/* ---------------- Configuração da página ---------------- */

function Settings({ store }: { store: Store }) {
  const { updateMyStore } = useBalca();
  const [form, setForm] = useState({
    name: store.name,
    tagline: store.tagline,
    whatsapp: store.whatsapp,
    address: store.address,
    hours: store.hours,
    promo: store.promo,
    color: store.color,
    cover: store.cover,
    deliveryFee: moneyInput(store.deliveryFee),
    deliveryTime: store.deliveryTime,
    minOrder: moneyInput(store.minOrder),
    freeDeliveryAbove: moneyInput(store.freeDeliveryAbove),
  });
  const [saved, setSaved] = useState(false);
  const hasOrders = planHasOrders(store.plan);

  function submit(event: FormEvent) {
    event.preventDefault();
    updateMyStore({
      name: form.name.trim() || store.name,
      tagline: form.tagline.trim(),
      whatsapp: form.whatsapp.replace(/\D/g, "") || store.whatsapp,
      address: form.address.trim(),
      hours: form.hours.trim(),
      promo: form.promo.trim(),
      color: form.color,
      cover: form.cover.trim() || store.cover,
      ...(hasOrders
        ? {
            deliveryFee: parseMoney(form.deliveryFee),
            deliveryTime: form.deliveryTime.trim(),
            minOrder: parseMoney(form.minOrder),
            freeDeliveryAbove: parseMoney(form.freeDeliveryAbove),
          }
        : {}),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_320px]">
      <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
        {store.plan === "Presença" && <PresenceNotice />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome da loja">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Slogan">
            <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className={inputClass} />
          </Field>
          <Field label="WhatsApp da loja (com DDD)">
            <input inputMode="numeric" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={inputClass} placeholder="5516999999999" />
          </Field>
          <Field label="Horário de funcionamento">
            <input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} className={inputClass} placeholder="Seg a sáb, 8h às 18h" />
          </Field>
          <Field label="Endereço">
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Promoção em destaque">
            <input value={form.promo} onChange={(e) => setForm({ ...form, promo: e.target.value })} className={inputClass} placeholder="Ex.: Entrega grátis acima de R$ 100" />
          </Field>
        </div>

        {hasOrders && (
          <div className="grid gap-4 border-t border-ink/5 pt-4 sm:grid-cols-2">
            <Field label="Taxa de entrega (R$)">
              <input inputMode="decimal" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Tempo estimado de entrega">
              <input value={form.deliveryTime} onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })} className={inputClass} placeholder="35–50 min" />
            </Field>
            <Field label="Pedido mínimo (R$)">
              <input inputMode="decimal" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Entrega grátis acima de (R$)">
              <input inputMode="decimal" value={form.freeDeliveryAbove} onChange={(e) => setForm({ ...form, freeDeliveryAbove: e.target.value })} className={inputClass} />
            </Field>
          </div>
        )}

        <Field label="Cor principal da página">
          <span className="flex flex-wrap gap-2">
            {colorOptions.map((option) => (
              <button
                key={option.hex}
                type="button"
                title={option.name}
                aria-label={option.name}
                aria-pressed={form.color === option.hex}
                onClick={() => setForm({ ...form, color: option.hex })}
                className={`h-9 w-9 rounded-full ring-2 ring-offset-2 transition ${
                  form.color === option.hex ? "ring-ink" : "ring-transparent hover:ring-ink/30"
                }`}
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </span>
        </Field>

        <Field label="Foto de capa">
          <GalleryPicker value={form.cover} onChange={(cover) => setForm({ ...form, cover })} />
        </Field>

        <div className="flex items-center gap-3">
          <button type="submit" className="rounded-full bg-pine-600 px-6 py-2.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-pine-700">
            Salvar alterações
          </button>
          {saved && <span role="status" className="text-sm font-semibold text-pine-700">Salvo — a vitrine já mostra assim.</span>}
        </div>
      </form>

      {/* Prévia simples da página da loja */}
      <div className="overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ink/5">
        <div className="relative h-36">
          <StoreImage src={form.cover || store.cover} alt="" sizes="320px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">{store.segment}</p>
            <p className="font-display text-xl font-extrabold leading-tight">{form.name || store.name}</p>
            <p className="truncate text-xs text-white/85">{form.tagline}</p>
          </div>
          <span
            className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow"
            style={{ backgroundColor: form.color }}
          >
            {store.open ? "Aberto" : "Fechado"}
          </span>
        </div>
        <div className="space-y-1.5 px-4 py-4 text-sm text-ink/65">
          {form.promo && (
            <p className="rounded-xl px-3 py-2 font-semibold text-white" style={{ backgroundColor: form.color }}>
              {form.promo}
            </p>
          )}
          <p>🕐 {form.hours}</p>
          <p>📍 {form.address}</p>
          {hasOrders && (
            <p>🛵 {form.deliveryTime} · entrega {brl(parseMoney(form.deliveryFee))} · mínimo {brl(parseMoney(form.minOrder))}</p>
          )}
          <p className="pt-1 text-xs text-ink/45">Prévia simplificada — a vitrine completa fica na página inicial.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Painel ---------------- */

const tabs: { id: Tab; label: string }[] = [
  { id: "geral", label: "Visão geral" },
  { id: "produtos", label: "Produtos" },
  { id: "categorias", label: "Categorias" },
  { id: "config", label: "Configuração" },
];

export function StorePanel() {
  const { session, myStore, hydrated, logout } = useBalca();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("geral");

  useEffect(() => {
    if (hydrated && !session) router.replace("/login");
  }, [hydrated, session, router]);

  if (!hydrated || !session || !myStore) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream font-sans text-ink">
        <p className="text-sm font-medium text-ink/55">Carregando o painel da sua loja…</p>
      </main>
    );
  }

  function viewStorefront() {
    try {
      window.localStorage.setItem(DEMO_SELECTED_STORE_KEY, myStore!.slug);
    } catch {
      // ignora
    }
  }

  return (
    <main className="min-h-screen bg-cream font-sans text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/85 backdrop-blur-md">
        <p className="bg-pine-700 px-4 py-1.5 text-center text-xs font-medium text-white">
          Demonstração — lojas e dados fictícios; o que você alterar fica salvo só neste navegador.
        </p>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="Balca — página inicial"><Logo /></Link>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-ink/10">
            <span aria-hidden>🔒</span>
            Você está gerenciando: {myStore.name}
            <span className="rounded-full bg-pine-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine-700">
              {myStore.plan}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/#demo"
              onClick={viewStorefront}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-ink/10 transition hover:ring-pine-500"
            >
              Ver vitrine
            </Link>
            <button
              type="button"
              onClick={() => { logout(); router.push("/login"); }}
              className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Painel da loja
        </h1>
        <p className="mt-1.5 text-ink/60">
          {myStore.emoji} {myStore.name} · {session.email}
        </p>

        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Seções do painel">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-ink text-white shadow-lift"
                  : "bg-white text-ink/70 ring-1 ring-ink/10 hover:-translate-y-0.5 hover:ring-pine-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          {tab === "geral" && <Overview store={myStore} />}
          {tab === "produtos" && <Products store={myStore} />}
          {tab === "categorias" && <Categories store={myStore} />}
          {tab === "config" && <Settings key={myStore.slug} store={myStore} />}
        </div>
      </div>
    </main>
  );
}
