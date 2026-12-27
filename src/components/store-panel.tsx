"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { segmentTemplates } from "@/lib/data";
import { brl } from "@/lib/format";
import { DEMO_SELECTED_STORE_KEY, useBalca } from "@/lib/store";
import { planHasOrders, type Product, type Store } from "@/lib/types";
import {
  ColorPicker,
  Field,
  ImagePicker,
  Modal,
  MoneyInput,
  Toggle,
  inputClass,
  moneyToInput,
  parseMoney,
} from "./admin-ui";
import { StoreImage, StoreThumb } from "./store-image";

export type StoreTab = "overview" | "products" | "categories" | "config";

export function StorePanel({
  store,
  tab,
  setTab,
  notify,
}: {
  store: Store;
  tab: StoreTab;
  setTab: (tab: StoreTab) => void;
  notify: (text: string) => void;
}) {
  return (
    <div className="space-y-4">
      {!planHasOrders(store.plan) && (
        <div className="rounded-3xl bg-pine-50 px-5 py-4 ring-1 ring-pine-100" role="note">
          <p className="text-sm leading-relaxed text-pine-900">
            <strong>Plano Presença:</strong> seus produtos aparecem na página para consulta, sem
            carrinho nem pedido — o cliente chama você no WhatsApp. Cadastre produtos e categorias
            normalmente. No <strong>plano Catálogo</strong>, o cliente monta o pedido na página e
            ele chega formatado no seu WhatsApp.
          </p>
        </div>
      )}
      {tab === "products" ? (
        <ProductsTab store={store} notify={notify} />
      ) : tab === "categories" ? (
        <CategoriesTab store={store} notify={notify} />
      ) : tab === "config" ? (
        <ConfigTab store={store} notify={notify} />
      ) : (
        <OverviewTab store={store} setTab={setTab} notify={notify} />
      )}
    </div>
  );
}

function viewStorefront(slug: string) {
  try {
    window.localStorage.setItem(DEMO_SELECTED_STORE_KEY, slug);
  } catch {
    // ignora
  }
}

function OverviewTab({
  store,
  setTab,
  notify,
}: {
  store: Store;
  setTab: (tab: StoreTab) => void;
  notify: (text: string) => void;
}) {
  const { updateStore } = useBalca();
  const activeProducts = store.products.filter((p) => p.active).length;
  const link = `balca.app.br/${store.slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      notify("Link da página copiado");
    } catch {
      notify(link);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink/45">Status da loja</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="font-display text-lg font-extrabold text-ink">
              {store.status === "pausada" ? "Pausada" : store.open ? "Aberta agora" : "Fechada agora"}
            </p>
            <Toggle
              checked={store.open}
              label="Loja aberta"
              onChange={(open) => {
                updateStore(store.slug, { open });
                notify(open ? "Loja aberta" : "Loja fechada — vitrine avisa o cliente");
              }}
            />
          </div>
          <p className="mt-1 text-xs text-ink/50">{store.hours || "Horário não informado"}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink/45">Produtos ativos</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">
            {activeProducts}
            <span className="text-base font-semibold text-ink/40"> / {store.products.length}</span>
          </p>
          <button onClick={() => setTab("products")} className="mt-1 text-xs font-semibold text-pine-700 hover:text-pine-600">
            Gerenciar produtos →
          </button>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink/45">Plano</p>
          <p className="mt-2 font-display text-lg font-extrabold text-ink">{store.plan}</p>
          <p className="mt-1 text-xs text-ink/50">
            {store.segment} · {store.categories.length} categorias
            {!planHasOrders(store.plan) && " · produtos para consulta, sem pedido"}
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
        <p className="text-xs font-bold uppercase tracking-wide text-ink/45">Página da loja</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-pine-800 ring-1 ring-ink/5">{link}</code>
          <button onClick={copyLink} className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500">
            Copiar link
          </button>
          <Link
            href="/#demo"
            onClick={() => viewStorefront(store.slug)}
            className="rounded-full bg-pine-600 px-4 py-2 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700"
          >
            Ver na vitrine
          </Link>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          Divulgue esse link no Instagram, no Google e com QR code no balcão.
          Tudo que você mudar aqui — produto, preço, foto{planHasOrders(store.plan) ? ", taxa" : ""} — aparece na página na hora.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["products", "＋ Novo produto", "Cadastre um item com foto e preço"],
            ["categories", "Organizar categorias", "Ordem e nomes das seções do catálogo"],
            ["config", "Configurar a página", planHasOrders(store.plan) ? "Capa, cor, taxa de entrega e promoção" : "Capa, cor, WhatsApp e promoção"],
          ] as [StoreTab, string, string][]
        ).map(([target, title, text]) => (
          <button
            key={target}
            onClick={() => setTab(target)}
            className="rounded-3xl bg-white p-5 text-left shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <p className="font-display font-bold text-ink">{title}</p>
            <p className="mt-1 text-sm text-ink/55">{text}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Produtos ---------------- */

function ProductsTab({ store, notify }: { store: Store; notify: (text: string) => void }) {
  const { saveProduct, deleteProduct, duplicateProduct } = useBalca();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.products.filter((p) => {
      const inCategory = category === "Todas" || p.category === category;
      const inQuery = !q || `${p.name} ${p.description}`.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [store.products, query, category]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar produto…"
          className={`${inputClass} min-w-44 flex-1 shadow-sm`}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filtrar por categoria"
          className="rounded-2xl bg-white px-3.5 py-2.5 text-sm shadow-sm outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-pine-500"
        >
          {["Todas", ...store.categories].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={() => setEditing("new")}
          className="rounded-full bg-pine-600 px-4 py-2.5 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700"
        >
          ＋ Novo produto
        </button>
      </div>

      {products.length === 0 ? (
        <div className="mt-4 rounded-3xl border-2 border-dashed border-ink/10 bg-white/60 px-4 py-10 text-center">
          <p className="text-4xl" aria-hidden>🧺</p>
          <p className="mt-2 text-sm font-medium text-ink/55">
            {store.products.length === 0
              ? "Nenhum produto ainda. Cadastre o primeiro e ele aparece na vitrine."
              : "Nada encontrado para esse filtro."}
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {products.map((product) => (
            <li
              key={product.id}
              className={`flex gap-3.5 rounded-3xl bg-white p-3.5 shadow-sm ring-1 ring-ink/5 transition ${product.active ? "" : "opacity-60"}`}
            >
              <StoreThumb src={product.image} alt="" size={64} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-bold leading-snug text-ink">{product.name}</p>
                  {!product.active && (
                    <span className="rounded-full bg-tangerine/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tangerine">Pausado</span>
                  )}
                  {product.tag && (
                    <span className="rounded-full bg-pine-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine-700">{product.tag}</span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-1 text-[13px] text-ink/55">{product.description}</p>
                <p className="mt-1 text-sm">
                  <span className="mr-2 rounded-full bg-cream px-2 py-0.5 text-xs font-medium text-ink/60">{product.category}</span>
                  {product.oldPrice && <span className="mr-1.5 text-xs text-ink/40 line-through">{brl(product.oldPrice)}</span>}
                  <strong className="font-display font-extrabold" style={{ color: store.color }}>{brl(product.price)}</strong>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button onClick={() => setEditing(product)} className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500">Editar</button>
                  <button
                    onClick={() => {
                      duplicateProduct(store.slug, product.id);
                      notify(`"${product.name}" duplicado (cópia pausada)`);
                    }}
                    className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
                  >
                    Duplicar
                  </button>
                  <button onClick={() => setConfirmDelete(product)} className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-100 transition hover:bg-red-100">Excluir</button>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-1 pt-1">
                <Toggle
                  checked={product.active}
                  label={`${product.active ? "Pausar" : "Ativar"} ${product.name}`}
                  onChange={(active) => {
                    saveProduct(store.slug, { ...product, active });
                    notify(active ? `"${product.name}" voltou ao catálogo` : `"${product.name}" pausado — sumiu da vitrine`);
                  }}
                />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-ink/40">
                  {product.active ? "Ativo" : "Pausado"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ProductForm
          store={store}
          product={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(product) => {
            saveProduct(store.slug, product);
            setEditing(null);
            notify(editing === "new" ? `"${product.name}" cadastrado — já está na vitrine` : `"${product.name}" atualizado`);
          }}
        />
      )}

      {confirmDelete && (
        <Modal title="Excluir produto?" onClose={() => setConfirmDelete(null)}>
          <p className="text-sm leading-relaxed text-ink/70">
            <strong className="text-ink">{confirmDelete.name}</strong> sai do catálogo de {store.name} e não volta.
            Se for só falta temporária, prefira pausar pelo interruptor.
          </p>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setConfirmDelete(null)} className="flex-1 rounded-full bg-white py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">Cancelar</button>
            <button
              onClick={() => {
                deleteProduct(store.slug, confirmDelete.id);
                notify(`"${confirmDelete.name}" excluído`);
                setConfirmDelete(null);
              }}
              className="flex-1 rounded-full bg-red-600 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-red-700"
            >
              Excluir
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function ProductForm({
  store,
  product,
  onClose,
  onSave,
}: {
  store: Store;
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(moneyToInput(product?.price ?? 0));
  const [oldPrice, setOldPrice] = useState(moneyToInput(product?.oldPrice ?? 0));
  const [category, setCategory] = useState(product?.category ?? store.categories[0] ?? "Outros");
  const [tag, setTag] = useState(product?.tag ?? "");
  const [image, setImage] = useState(product?.image ?? store.cover);
  const [active, setActive] = useState(product?.active ?? true);
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError("Dê um nome ao produto.");
    if (parseMoney(price) <= 0) return setError("Informe um preço maior que zero.");
    const promo = parseMoney(oldPrice);
    onSave({
      id: product?.id ?? `produto-${Date.now().toString(36)}`,
      name: name.trim(),
      description: description.trim(),
      price: parseMoney(price),
      oldPrice: promo > parseMoney(price) ? promo : undefined,
      category,
      emoji: product?.emoji ?? store.emoji,
      image,
      tag: tag.trim() || undefined,
      active,
      addons: product?.addons,
    });
  }

  return (
    <Modal title={product ? "Editar produto" : "Novo produto"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <ImagePicker value={image} onChange={setImage} label="Foto do produto" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Pizza Calabresa" className={inputClass} />
          </Field>
          <Field label="Categoria">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {store.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Descrição">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="O que o cliente precisa saber sobre o produto"
            className={inputClass}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Preço">
            <MoneyInput value={price} onChange={setPrice} />
          </Field>
          <Field label="Preço antigo (promo)" hint="Opcional; maior que o preço">
            <MoneyInput value={oldPrice} onChange={setOldPrice} />
          </Field>
          <Field label="Selo" hint="Ex.: Mais pedida, Novo">
            <input value={tag} onChange={(e) => setTag(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-ink/5">
          <span className="text-sm font-medium text-ink">
            Produto ativo
            <span className="block text-xs font-normal text-ink/50">Pausado, ele some do catálogo sem ser excluído</span>
          </span>
          <Toggle checked={active} onChange={setActive} label="Produto ativo" />
        </div>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-100">{error}</p>}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">Cancelar</button>
          <button type="submit" className="flex-1 rounded-full bg-pine-600 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700">
            {product ? "Salvar alterações" : "Cadastrar produto"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Categorias ---------------- */

function CategoriesTab({ store, notify }: { store: Store; notify: (text: string) => void }) {
  const { setCategories } = useBalca();
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function move(index: number, delta: number) {
    const next = [...store.categories];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setCategories(store.slug, next);
  }

  function add() {
    const name = newName.trim();
    if (!name) return;
    if (store.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      notify("Essa categoria já existe");
      return;
    }
    setCategories(store.slug, [...store.categories, name]);
    setNewName("");
    notify(`Categoria "${name}" criada`);
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Nova categoria…"
          className={`${inputClass} flex-1 shadow-sm`}
        />
        <button onClick={add} className="shrink-0 rounded-full bg-pine-600 px-4 py-2.5 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700">
          ＋ Adicionar
        </button>
      </div>
      <p className="mt-2 text-xs text-ink/50">A ordem aqui é a ordem das abas no catálogo do cliente.</p>

      <ul className="mt-4 space-y-2.5">
        {store.categories.map((category, index) => {
          const count = store.products.filter((p) => p.category === category).length;
          return (
            <li key={category} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream font-display text-sm font-extrabold text-ink/60">
                {index + 1}
              </span>
              {renaming === category ? (
                <span className="flex min-w-0 flex-1 gap-2">
                  <input
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    autoFocus
                    className={`${inputClass} min-w-0 flex-1`}
                  />
                  <button
                    onClick={() => {
                      const to = renameValue.trim();
                      if (to && to !== category) {
                        setCategories(
                          store.slug,
                          store.categories.map((c) => (c === category ? to : c)),
                          { from: category, to },
                        );
                        notify(`Categoria renomeada para "${to}"`);
                      }
                      setRenaming(null);
                    }}
                    className="shrink-0 rounded-full bg-pine-600 px-4 text-sm font-bold text-white"
                  >
                    Salvar
                  </button>
                </span>
              ) : (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-ink">{category}</span>
                    <span className="block text-xs text-ink/50">{count} {count === 1 ? "produto" : "produtos"}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <button aria-label={`Subir ${category}`} disabled={index === 0} onClick={() => move(index, -1)} className="grid h-8 w-8 place-items-center rounded-full bg-cream font-bold text-ink ring-1 ring-ink/10 transition enabled:hover:ring-pine-500 disabled:opacity-30">↑</button>
                    <button aria-label={`Descer ${category}`} disabled={index === store.categories.length - 1} onClick={() => move(index, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-cream font-bold text-ink ring-1 ring-ink/10 transition enabled:hover:ring-pine-500 disabled:opacity-30">↓</button>
                    <button
                      onClick={() => {
                        setRenaming(category);
                        setRenameValue(category);
                      }}
                      className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
                    >
                      Renomear
                    </button>
                    <button onClick={() => setConfirmDelete(category)} className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-100 transition hover:bg-red-100">
                      Excluir
                    </button>
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>

      {confirmDelete && (
        <Modal title="Excluir categoria?" onClose={() => setConfirmDelete(null)}>
          <p className="text-sm leading-relaxed text-ink/70">
            A categoria <strong className="text-ink">{confirmDelete}</strong> sai do catálogo.
            Os produtos dela não são excluídos: vão para a categoria <strong className="text-ink">Outros</strong>.
          </p>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setConfirmDelete(null)} className="flex-1 rounded-full bg-white py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">Cancelar</button>
            <button
              onClick={() => {
                setCategories(store.slug, store.categories.filter((c) => c !== confirmDelete));
                notify(`Categoria "${confirmDelete}" excluída`);
                setConfirmDelete(null);
              }}
              className="flex-1 rounded-full bg-red-600 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-red-700"
            >
              Excluir
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Configuração da página ---------------- */

function ConfigTab({ store, notify }: { store: Store; notify: (text: string) => void }) {
  const { updateStore } = useBalca();
  const [draft, setDraft] = useState<Store>(store);
  const [savedSlug, setSavedSlug] = useState(store.slug);

  // Troca de cliente (admin) ou dados externos: recarrega o formulário.
  if (savedSlug !== store.slug) {
    setSavedSlug(store.slug);
    setDraft(store);
  }

  const preview: Store = { ...store, ...draft };
  const dirty = JSON.stringify(draft) !== JSON.stringify(store);

  function set<K extends keyof Store>(key: K, value: Store[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    const { products: _products, categories: _categories, slug: _slug, plan: _plan, status: _status, ...patch } = draft;
    void _products; void _categories; void _slug; void _plan; void _status;
    if (updateStore(store.slug, patch)) notify("Página atualizada — já reflete na vitrine");
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome da loja">
            <input value={draft.name} onChange={(e) => set("name", e.target.value)} className={inputClass} />
          </Field>
          <Field label="Segmento">
            <select value={draft.segment} onChange={(e) => set("segment", e.target.value)} className={inputClass}>
              {segmentTemplates.map((t) => (
                <option key={t.segment}>{t.segment}</option>
              ))}
              {!segmentTemplates.some((t) => t.segment === draft.segment) && <option>{draft.segment}</option>}
            </select>
          </Field>
        </div>
        <Field label="Slogan da página">
          <input value={draft.tagline} onChange={(e) => set("tagline", e.target.value)} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={planHasOrders(store.plan) ? "WhatsApp de pedidos" : "WhatsApp da loja"} hint="Com DDI e DDD, só números">
            <input value={draft.whatsapp} onChange={(e) => set("whatsapp", e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Horário de funcionamento">
            <input value={draft.hours} onChange={(e) => set("hours", e.target.value)} placeholder="Seg a sáb, 9h às 18h" className={inputClass} />
          </Field>
        </div>
        <Field label="Endereço">
          <input value={draft.address} onChange={(e) => set("address", e.target.value)} placeholder="Rua, número — bairro" className={inputClass} />
        </Field>
        {planHasOrders(store.plan) ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Taxa de entrega">
            <MoneyInput value={moneyToInput(draft.deliveryFee)} onChange={(v) => set("deliveryFee", parseMoney(v))} />
          </Field>
          <Field label="Pedido mínimo">
            <MoneyInput value={moneyToInput(draft.minOrder)} onChange={(v) => set("minOrder", parseMoney(v))} />
          </Field>
          <Field label="Entrega grátis acima de">
            <MoneyInput value={moneyToInput(draft.freeDeliveryAbove)} onChange={(v) => set("freeDeliveryAbove", parseMoney(v))} />
          </Field>
          <Field label="Tempo estimado">
            <input value={draft.deliveryTime} onChange={(e) => set("deliveryTime", e.target.value)} placeholder="35–50 min" className={inputClass} />
          </Field>
        </div>
        ) : (
          <div className="rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-ink/60 ring-1 ring-ink/5">
            Taxa de entrega, pedido mínimo, entrega grátis e tempo estimado são configurações do
            plano Catálogo — no Presença não há carrinho nem pedido, então elas ficam ocultas aqui.
          </div>
        )}
        <Field label="Faixa de promoção" hint="Texto da faixa colorida no topo da página; vazio esconde a faixa">
          <input value={draft.promo} onChange={(e) => set("promo", e.target.value)} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wide text-ink/50">Cor principal</span>
            <div className="mt-2">
              <ColorPicker value={draft.color} onChange={(hex) => set("color", hex)} />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/5">
            <span className="text-sm font-medium text-ink">
              Loja aberta agora
              <span className="block text-xs font-normal text-ink/50">
                {planHasOrders(store.plan) ? "Fechada, a vitrine avisa e bloqueia pedidos" : "Fechada, a vitrine avisa o cliente"}
              </span>
            </span>
            <Toggle checked={draft.open} onChange={(open) => set("open", open)} label="Loja aberta" />
          </div>
        </div>
        <ImagePicker value={draft.cover} onChange={(cover) => set("cover", cover)} label="Foto de capa" />
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={save}
            disabled={!dirty}
            className="rounded-full bg-pine-600 px-6 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700 disabled:opacity-40"
          >
            Salvar configuração
          </button>
          {dirty && (
            <button onClick={() => setDraft(store)} className="rounded-full bg-cream px-5 py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">
              Descartar alterações
            </button>
          )}
          <Link
            href="/#demo"
            onClick={() => viewStorefront(store.slug)}
            className="rounded-full bg-cream px-5 py-3 text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
          >
            Ver na vitrine
          </Link>
        </div>
      </div>

      {/* Prévia ao vivo */}
      <div className="mx-auto w-full max-w-[340px] xl:sticky xl:top-6">
        <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-ink/45">
          Prévia ao vivo · celular do cliente
        </p>
        <div className="rounded-[2.2rem] bg-ink p-2 shadow-soft">
          <div className="overflow-hidden rounded-[1.9rem] bg-white">
            <div className="relative h-36">
              <StoreImage src={preview.cover} alt="" sizes="340px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                <span className={`h-2 w-2 rounded-full ${preview.open && preview.status === "ativa" ? "animate-pulse bg-emerald-400" : "bg-tangerine"}`} />
                {preview.status === "pausada" ? "Pausada" : preview.open ? "Aberto agora" : "Fechado agora"}
              </span>
              <div className="absolute bottom-3 left-4 right-4 flex items-end gap-2.5 text-white">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow ring-4 ring-white/25" aria-hidden>
                  {preview.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-lg font-extrabold leading-tight">{preview.name || "Sua loja"}</span>
                  <span className="block truncate text-xs text-white/85">{preview.tagline}</span>
                </span>
              </div>
            </div>
            {preview.promo && (
              <div className="px-4 py-2 text-center text-xs font-bold text-white" style={{ backgroundColor: preview.color }}>
                {preview.promo}
              </div>
            )}
            <div className="space-y-1 px-4 py-3 text-xs text-ink/65">
              {planHasOrders(preview.plan) ? (
                <>
                  <p>🛵 {preview.deliveryTime} · entrega {brl(preview.deliveryFee)} · grátis acima de {brl(preview.freeDeliveryAbove)}</p>
                  <p>Pedido mínimo {brl(preview.minOrder)}{preview.hours ? ` · ${preview.hours}` : ""}</p>
                </>
              ) : (
                <p className="font-semibold text-pine-700">Consulte disponibilidade pelo WhatsApp{preview.hours ? ` · ${preview.hours}` : ""}</p>
              )}
              {preview.address && <p className="truncate">📍 {preview.address}</p>}
            </div>
            <div className="space-y-2 px-4 pb-4">
              {preview.products.filter((p) => p.active).slice(0, 3).map((product) => (
                <div key={product.id} className="flex items-center gap-2.5 rounded-2xl bg-cream px-3 py-2">
                  <StoreThumb src={product.image} alt="" size={36} className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{product.name}</span>
                  <span className="text-[13px] font-bold" style={{ color: preview.color }}>{brl(product.price)}</span>
                </div>
              ))}
              {preview.products.filter((p) => p.active).length === 0 && (
                <p className="rounded-2xl bg-cream px-3 py-3 text-center text-xs text-ink/50">
                  Nenhum produto ativo ainda
                </p>
              )}
              <div className="rounded-full py-2.5 text-center text-[13px] font-bold text-white" style={{ backgroundColor: preview.color }}>
                {planHasOrders(preview.plan) ? "Pedir pelo WhatsApp" : "Chamar no WhatsApp"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
