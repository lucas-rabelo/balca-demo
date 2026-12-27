"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { planNames, segmentTemplates } from "@/lib/data";
import { ADMIN_EMAIL, normalizeEmail, slugify, storeAccessEmail, useBalca, type NewClientInput } from "@/lib/store";
import type { PlanName, Store } from "@/lib/types";
import { ColorPicker, Field, Modal, Toggle, inputClass } from "./admin-ui";
import { Logo } from "./sections";
import { StorePanel, type StoreTab } from "./store-panel";
import { StoreThumb } from "./store-image";

type Screen =
  | "platform-overview"
  | "clients"
  | "store-overview"
  | "store-products"
  | "store-categories"
  | "store-config";

const storeTabOf = (screen: Screen): StoreTab =>
  screen === "store-products"
    ? "products"
    : screen === "store-categories"
      ? "categories"
      : screen === "store-config"
        ? "config"
        : "overview";

export function Admin() {
  const router = useRouter();
  const { stores, session, hydrated, isAdmin, lockedStoreSlug, logout, resetDemo } = useBalca();
  const [screen, setScreen] = useState<Screen>("platform-overview");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [clientForm, setClientForm] = useState<"new" | Store | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  // Rota protegida: sem sessão, volta ao login.
  useEffect(() => {
    if (hydrated && !session) router.replace("/login");
  }, [hydrated, session, router]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function notify(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  // Lojista: tela e loja são forçadas pela sessão — sem troca possível.
  const effectiveScreen: Screen =
    session?.role === "lojista"
      ? screen.startsWith("store-")
        ? screen
        : "store-overview"
      : screen;

  const currentSlug =
    session?.role === "lojista" ? lockedStoreSlug : (selectedSlug ?? stores[0]?.slug);
  const currentStore = stores.find((s) => s.slug === currentSlug) ?? stores[0];

  const navItems = useMemo(() => {
    const storeItems: { screen: Screen; label: string; icon: string }[] = [
      { screen: "store-overview", label: "Visão geral da loja", icon: "🏠" },
      { screen: "store-products", label: "Produtos", icon: "🧺" },
      { screen: "store-categories", label: "Categorias", icon: "🗂️" },
      { screen: "store-config", label: "Página da loja", icon: "🎨" },
    ];
    if (!isAdmin) return storeItems;
    return [
      { screen: "platform-overview" as Screen, label: "Visão geral", icon: "📊" },
      { screen: "clients" as Screen, label: "Clientes", icon: "🏪" },
      ...storeItems,
    ];
  }, [isAdmin]);

  if (!hydrated || !session || !currentStore) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream font-sans text-ink">
        <div className="text-center">
          <Logo />
          <p className="mt-3 text-sm text-ink/55">Carregando painel…</p>
        </div>
      </div>
    );
  }

  const inStoreScreen = effectiveScreen.startsWith("store-");

  return (
    <div className="min-h-screen bg-cream font-sans text-ink antialiased lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-ink/5 bg-white px-4 py-5 lg:flex">
        <div className="flex items-center justify-between px-1">
          <Link href="/" aria-label="Balca — página inicial"><Logo /></Link>
          <span className="rounded-full bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink/55">Demo</span>
        </div>

        <div className="mt-5 rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/5">
          <p className="truncate text-sm font-bold text-ink">{session.name}</p>
          <p className="truncate text-xs text-ink/55">
            {session.role === "admin" ? "Admin L&E · todos os clientes" : `Lojista · ${currentStore.name}`}
          </p>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="mt-2 text-xs font-bold text-red-600 hover:text-red-700"
          >
            Sair
          </button>
        </div>

        {session.role === "lojista" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-pine-50 px-4 py-3 text-[13px] leading-relaxed text-pine-900 ring-1 ring-pine-100">
            <span aria-hidden>🔒</span>
            <span>
              Você está gerenciando: <strong>{currentStore.name}</strong>
              <span className="block text-xs text-pine-900/70">Seu login só acessa a sua loja.</span>
            </span>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-pine-50 px-4 py-3 text-[13px] leading-relaxed text-pine-900 ring-1 ring-pine-100">
            Admin L&amp;E: você pode trocar de cliente e criar ou alterar dados em qualquer loja.
          </div>
        )}

        <nav className="mt-5 flex-1 space-y-1 overflow-auto" aria-label="Painel">
          {isAdmin && <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-ink/40">Plataforma</p>}
          {navItems.map((item, index) => (
            <div key={item.screen}>
              {isAdmin && index === 2 && (
                <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-ink/40">
                  Loja selecionada
                </p>
              )}
              <button
                onClick={() => setScreen(item.screen)}
                aria-current={effectiveScreen === item.screen ? "page" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  effectiveScreen === item.screen
                    ? "bg-ink text-white shadow-lift"
                    : "text-ink/65 hover:bg-cream hover:text-ink"
                }`}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </button>
            </div>
          ))}
        </nav>

        <div className="space-y-2 pt-4">
          <Link href="/" className="block rounded-full bg-cream py-2.5 text-center text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500">
            ← Voltar ao site
          </Link>
          {isAdmin && (
            <button
              onClick={() => setConfirmRestore(true)}
              className="w-full rounded-full py-2 text-center text-xs font-semibold text-ink/50 transition hover:text-red-600"
            >
              Restaurar demonstração
            </button>
          )}
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="min-w-0 pb-24 lg:pb-10">
        {/* Topo mobile */}
        <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" aria-label="Balca — página inicial"><Logo /></Link>
            <div className="flex items-center gap-2">
              <span className="hidden max-w-36 truncate text-xs font-semibold text-ink/60 min-[420px]:block">
                {session.role === "admin" ? "Admin L&E" : currentStore.name}
              </span>
              <button
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-red-600 ring-1 ring-ink/10"
              >
                Sair
              </button>
            </div>
          </div>
          {session.role === "lojista" && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-pine-800">
              <span aria-hidden>🔒</span> Você está gerenciando: <strong>{currentStore.name}</strong>
            </p>
          )}
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
          {inStoreScreen && (
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <StoreThumb src={currentStore.cover} alt="" size={52} className="h-[52px] w-[52px] rounded-2xl object-cover shadow-sm" />
              <div className="min-w-0 flex-1">
                <h1 className="truncate font-display text-2xl font-extrabold tracking-tight">{currentStore.name}</h1>
                <p className="truncate text-sm text-ink/55">
                  {currentStore.segment} · plano {currentStore.plan} · balca.app.br/{currentStore.slug}
                  {currentStore.status === "pausada" ? " · pausada" : ""}
                </p>
              </div>
              {isAdmin && (
                <label className="flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 shadow-sm ring-1 ring-ink/10">
                  <span className="text-xs font-bold uppercase tracking-wide text-ink/50">Trocar de cliente</span>
                  <select
                    value={currentStore.slug}
                    onChange={(e) => {
                      setSelectedSlug(e.target.value);
                      const next = stores.find((s) => s.slug === e.target.value);
                      if (next) notify(`Agora gerenciando ${next.name}`);
                    }}
                    aria-label="Trocar de cliente"
                    className="max-w-44 rounded-full bg-cream px-3 py-1.5 text-sm font-semibold outline-none ring-1 ring-ink/5 focus:ring-2 focus:ring-pine-500"
                  >
                    {stores.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          {effectiveScreen === "platform-overview" && isAdmin && (
            <PlatformOverview
              onOpenClients={() => setScreen("clients")}
              onEnterStore={(slug) => {
                setSelectedSlug(slug);
                setScreen("store-overview");
              }}
              onNewClient={() => setClientForm("new")}
            />
          )}

          {effectiveScreen === "clients" && isAdmin && (
            <ClientsTab
              notify={notify}
              onEnterStore={(slug) => {
                setSelectedSlug(slug);
                setScreen("store-overview");
              }}
              onNewClient={() => setClientForm("new")}
              onEditClient={(store) => setClientForm(store)}
            />
          )}

          {inStoreScreen && (
            <StorePanel
              key={currentStore.slug}
              store={currentStore}
              tab={storeTabOf(effectiveScreen)}
              setTab={(tab) => setScreen(`store-${tab}` as Screen)}
              notify={notify}
            />
          )}

          <p className="mt-8 text-center text-xs text-ink/40 lg:text-left">
            Demonstração — dados fictícios salvos só neste aparelho.
          </p>
        </main>
      </div>

      {/* Barra inferior (celular) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/5 bg-white/95 backdrop-blur-md lg:hidden"
        aria-label="Painel"
      >
        <div className={`grid ${isAdmin ? "grid-cols-5" : "grid-cols-4"}`}>
          {(isAdmin
            ? [
                ["platform-overview", "Plataforma", "📊"],
                ["clients", "Clientes", "🏪"],
                ["store-overview", "Loja", "🏠"],
                ["store-products", "Produtos", "🧺"],
                ["store-config", "Página", "🎨"],
              ]
            : [
                ["store-overview", "Início", "🏠"],
                ["store-products", "Produtos", "🧺"],
                ["store-categories", "Categorias", "🗂️"],
                ["store-config", "Página", "🎨"],
              ]
          ).map(([target, label, icon]) => (
            <button
              key={target}
              onClick={() => setScreen(target as Screen)}
              aria-current={effectiveScreen === target ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition ${
                effectiveScreen === target ? "text-pine-700" : "text-ink/50"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden>{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </nav>

      {clientForm && isAdmin && (
        <ClientForm
          store={clientForm === "new" ? null : clientForm}
          onClose={() => setClientForm(null)}
          onCreated={(store) => {
            setClientForm(null);
            setSelectedSlug(store.slug);
            setScreen("store-overview");
            notify(`Cliente "${store.name}" cadastrado — monte o catálogo dele`);
          }}
          onUpdated={(store) => {
            setClientForm(null);
            setSelectedSlug(store.slug);
            notify(`Cliente "${store.name}" atualizado`);
          }}
        />
      )}

      {confirmRestore && isAdmin && (
        <Modal title="Restaurar demonstração?" onClose={() => setConfirmRestore(false)}>
          <p className="text-sm leading-relaxed text-ink/70">
            Clientes criados, produtos e configurações voltam ao estado original
            (as 3 lojas modelo). Sua sessão de admin continua ativa.
          </p>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setConfirmRestore(false)} className="flex-1 rounded-full bg-white py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">Cancelar</button>
            <button
              onClick={() => {
                resetDemo();
                setSelectedSlug(null);
                setScreen("platform-overview");
                setConfirmRestore(false);
                notify("Demonstração restaurada");
              }}
              className="flex-1 rounded-full bg-red-600 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-red-700"
            >
              Restaurar
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 animate-toast items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white shadow-soft lg:bottom-6">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pine-500 text-[11px]">✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}

/* ---------------- Visão L&E ---------------- */

function PlatformOverview({
  onOpenClients,
  onEnterStore,
  onNewClient,
}: {
  onOpenClients: () => void;
  onEnterStore: (slug: string) => void;
  onNewClient: () => void;
}) {
  const { stores } = useBalca();
  const activeStores = stores.filter((s) => s.status === "ativa").length;
  const totalProducts = stores.reduce((sum, s) => sum + s.products.length, 0);
  const activeProducts = stores.reduce(
    (sum, s) => sum + s.products.filter((p) => p.active).length,
    0,
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-pine-700">Admin Balca · L&amp;E</span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Visão geral da plataforma</h1>
          <p className="mt-1 text-sm text-ink/60">Todos os clientes do Balca, num lugar só.</p>
        </div>
        <button
          onClick={onNewClient}
          className="rounded-full bg-pine-600 px-5 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700"
        >
          ＋ Novo cliente
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Clientes cadastrados", String(stores.length), "lojas na plataforma"],
          ["Lojas ativas", String(activeStores), `${stores.length - activeStores} pausada(s)`],
          ["Produtos cadastrados", String(totalProducts), `${activeProducts} ativos nas vitrines`],
        ].map(([label, value, hint]) => (
          <div key={label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
            <p className="text-xs font-bold uppercase tracking-wide text-ink/45">{label}</p>
            <p className="mt-2 font-display text-4xl font-extrabold text-ink">{value}</p>
            <p className="mt-1 text-xs text-ink/50">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold">Clientes</h2>
          <button onClick={onOpenClients} className="text-sm font-semibold text-pine-700 hover:text-pine-600">
            Ver todos →
          </button>
        </div>
        <ul className="mt-4 divide-y divide-ink/5">
          {stores.map((store) => (
            <li key={store.slug} className="flex items-center gap-3.5 py-3">
              <StoreThumb src={store.cover} alt="" size={48} className="h-12 w-12 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-ink">{store.name}</p>
                <p className="truncate text-xs text-ink/55">
                  {store.segment} · plano {store.plan} · {store.products.length} produtos
                </p>
              </div>
              <StatusBadge store={store} />
              <button
                onClick={() => onEnterStore(store.slug)}
                className="shrink-0 rounded-full bg-cream px-3.5 py-2 text-xs font-bold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
              >
                Entrar na loja
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function StatusBadge({ store }: { store: Store }) {
  return store.status === "ativa" ? (
    <span className="shrink-0 rounded-full bg-pine-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-pine-700 ring-1 ring-pine-100">
      Ativa
    </span>
  ) : (
    <span className="shrink-0 rounded-full bg-tangerine/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-tangerine">
      Pausada
    </span>
  );
}

function ClientsTab({
  notify,
  onEnterStore,
  onNewClient,
  onEditClient,
}: {
  notify: (text: string) => void;
  onEnterStore: (slug: string) => void;
  onNewClient: () => void;
  onEditClient: (store: Store) => void;
}) {
  const { stores, updateStore } = useBalca();
  const [query, setQuery] = useState("");
  const filtered = stores.filter((s) =>
    `${s.name} ${s.segment} ${s.ownerName}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-pine-700">Admin Balca · L&amp;E</span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Clientes</h1>
          <p className="mt-1 text-sm text-ink/60">Cadastre a loja, escolha o plano e monte o catálogo dela.</p>
        </div>
        <button
          onClick={onNewClient}
          className="rounded-full bg-pine-600 px-5 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700"
        >
          ＋ Novo cliente
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar cliente…"
        className={`${inputClass} mt-5 shadow-sm`}
      />

      <ul className="mt-4 space-y-3">
        {filtered.map((store) => (
          <li key={store.slug} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5 sm:p-5">
            <div className="flex items-start gap-3.5">
              <StoreThumb src={store.cover} alt="" size={60} className="h-[60px] w-[60px] shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-extrabold leading-tight text-ink">{store.name}</p>
                  <StatusBadge store={store} />
                  <span className="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white" style={{ backgroundColor: store.color }}>
                    {store.plan}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-ink/60">
                  {store.segment} · {store.ownerName} · {store.products.length} produtos
                </p>
                <p className="truncate text-xs text-ink/50">
                  balca.app.br/{store.slug} · login do lojista: loja@{store.slug}.balca.app.br
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => onEnterStore(store.slug)}
                className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white shadow-lift transition hover:bg-pine-800"
              >
                Entrar na loja
              </button>
              <button
                onClick={() => onEditClient(store)}
                className="rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
              >
                Editar cliente
              </button>
              <span className="ml-auto flex items-center gap-2 text-xs font-semibold text-ink/55">
                {store.status === "ativa" ? "Ativa" : "Pausada"}
                <Toggle
                  checked={store.status === "ativa"}
                  label={`${store.status === "ativa" ? "Pausar" : "Ativar"} ${store.name}`}
                  onChange={(active) => {
                    updateStore(store.slug, { status: active ? "ativa" : "pausada" });
                    notify(active ? `"${store.name}" reativada` : `"${store.name}" pausada — vitrine avisa o cliente`);
                  }}
                />
              </span>
            </div>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="rounded-3xl border-2 border-dashed border-ink/10 bg-white/60 px-4 py-10 text-center text-sm font-medium text-ink/55">
            Nenhum cliente encontrado para essa busca.
          </li>
        )}
      </ul>
    </div>
  );
}

function ClientForm({
  store,
  onClose,
  onCreated,
  onUpdated,
}: {
  store: Store | null;
  onClose: () => void;
  onCreated: (store: Store) => void;
  onUpdated: (store: Store) => void;
}) {
  const { stores, createClient, updateStore } = useBalca();
  const [name, setName] = useState(store?.name ?? "");
  const [ownerName, setOwnerName] = useState(store?.ownerName ?? "");
  const [email, setEmail] = useState(store?.email ?? "");
  const [whatsapp, setWhatsapp] = useState(store?.whatsapp ?? "5516");
  const [segment, setSegment] = useState(store?.segment ?? segmentTemplates[0].segment);
  const [plan, setPlan] = useState<PlanName>(store?.plan ?? "Catálogo");
  const [slug, setSlug] = useState(store?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(store));
  const [color, setColor] = useState(store?.color ?? segmentTemplates[0].color);
  const [error, setError] = useState<string | null>(null);

  const effectiveSlug = slugify(slugTouched ? slug : name);
  const slugTaken = stores.some((s) => s.slug === effectiveSlug && s.slug !== store?.slug);
  // O e-mail cadastrado é o login do lojista: precisa ser único entre os acessos.
  const normalizedEmail = normalizeEmail(email);
  const emailTaken =
    normalizedEmail.length > 0 &&
    (normalizedEmail === ADMIN_EMAIL ||
      stores.some(
        (s) =>
          s.slug !== store?.slug &&
          (normalizeEmail(s.email) === normalizedEmail ||
            storeAccessEmail(s.slug) === normalizedEmail),
      ));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError("Informe o nome da loja.");
    if (!effectiveSlug) return setError("Informe um endereço de página válido.");
    if (slugTaken) return setError("Esse endereço já está em uso por outro cliente.");
    if (emailTaken) return setError("Esse e-mail já é o acesso de outra loja. Use outro e-mail.");

    if (store) {
      const ok = updateStore(store.slug, {
        name: name.trim(),
        ownerName: ownerName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.replace(/\D/g, ""),
        segment,
        plan,
        slug: effectiveSlug,
        color,
      });
      if (ok) onUpdated({ ...store, name: name.trim(), slug: effectiveSlug });
      return;
    }

    const input: NewClientInput = {
      name,
      ownerName,
      email,
      whatsapp,
      segment,
      plan,
      slug: effectiveSlug,
      color,
    };
    const created = createClient(input);
    if (!created) return setError("Não foi possível cadastrar. Confira o endereço da página.");
    onCreated(created);
  }

  return (
    <Modal title={store ? "Editar cliente" : "Novo cliente"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome da loja">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Padaria do Zé" className={inputClass} />
          </Field>
          <Field label="Responsável">
            <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Nome de quem toca a loja" className={inputClass} />
          </Field>
          <Field
            label="E-mail do cliente"
            hint={
              emailTaken
                ? "Esse e-mail já é o acesso de outra loja."
                : "É o e-mail de acesso do lojista ao painel (senha da demonstração: balca123). Se ficar vazio, geramos loja@<endereço>.balca.app.br."
            }
          >
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="cliente@email.com" className={inputClass} />
          </Field>
          <Field label="WhatsApp da loja" hint="Com DDI e DDD, só números">
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Segmento" hint={store ? undefined : "Define as categorias iniciais da loja"}>
            <select
              value={segment}
              onChange={(e) => {
                setSegment(e.target.value);
                const template = segmentTemplates.find((t) => t.segment === e.target.value);
                if (template && !store) setColor(template.color);
              }}
              className={inputClass}
            >
              {segmentTemplates.map((t) => (
                <option key={t.segment}>{t.segment}</option>
              ))}
              {!segmentTemplates.some((t) => t.segment === segment) && <option>{segment}</option>}
            </select>
          </Field>
          <Field
            label="Plano"
            hint={
              plan === "Presença"
                ? "Produtos aparecem para consulta, sem carrinho/pedido"
                : "Produtos com carrinho e pedido no WhatsApp"
            }
          >
            <select value={plan} onChange={(e) => setPlan(e.target.value as PlanName)} className={inputClass}>
              {planNames.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field
          label="Endereço da página"
          hint={slugTaken ? "Esse endereço já está em uso." : `balca.app.br/${effectiveSlug || "sua-loja"} · login do lojista: loja@${effectiveSlug || "sua-loja"}.balca.app.br`}
        >
          <div className="flex items-center gap-0 overflow-hidden rounded-2xl bg-white ring-1 ring-ink/10 focus-within:ring-2 focus-within:ring-pine-500">
            <span className="shrink-0 bg-cream px-3.5 py-2.5 text-sm font-medium text-ink/50">balca.app.br/</span>
            <input
              value={slugTouched ? slug : effectiveSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="sua-loja"
              className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none"
            />
          </div>
        </Field>
        <div>
          <span className="block text-xs font-bold uppercase tracking-wide text-ink/50">Cor principal da página</span>
          <div className="mt-2">
            <ColorPicker value={color} onChange={setColor} />
          </div>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-100">{error}</p>}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink ring-1 ring-ink/10">Cancelar</button>
          <button type="submit" className="flex-1 rounded-full bg-pine-600 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-pine-700">
            {store ? "Salvar cliente" : "Cadastrar e montar a loja"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
