"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ADMIN_EMAIL, DEMO_PASSWORD, normalizeEmail, useBalca } from "@/lib/store";
import { Logo } from "./sections";
import { StoreThumb } from "./store-image";

/** Lojas modelo exibidas na caixinha de acessos da demonstração. */
const MODEL_STORE_SLUGS = ["pizzaria-modelo", "hortifruti-modelo", "pet-modelo"];

export function Login() {
  const router = useRouter();
  const { stores, session, hydrated, login, logout } = useBalca();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const modelStores = stores.filter((s) => MODEL_STORE_SLUGS.includes(s.slug));

  function fillDemoAccess(demoEmail: string) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError(null);
    setNotice(null);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    setNotice(null);
    setLoading(true);
    window.setTimeout(() => {
      // Identificação só por e-mail e senha: o sistema abre a área do acesso
      // (Admin da L&E ou painel da própria loja), sem escolha de perfil.
      if (login(email, password)) {
        router.push("/admin");
      } else {
        setLoading(false);
        setError("E-mail ou senha incorretos.");
      }
    }, 650);
  }

  return (
    <div className="min-h-screen bg-cream font-sans text-ink antialiased lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Lado visual (desktop) */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/cover-pizzaria.jpg" alt="" fill sizes="55vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-pine-900/95 via-pine-900/45 to-pine-900/20" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="font-display text-3xl font-extrabold leading-tight">
            Seu balcão no celular do cliente.
          </p>
          <p className="mt-3 max-w-md text-white/80">
            Uma porta só: entre com seu e-mail e senha e o Balca abre a área
            certa para o seu acesso — cada login enxerga o que deve enxergar.
          </p>
        </div>
      </div>

      <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:min-h-0 lg:justify-center lg:py-10">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Balca — voltar à página inicial"><Logo /></Link>
            <Link href="/" className="text-sm font-semibold text-pine-700 hover:text-pine-600">
              ← Voltar ao site
            </Link>
          </div>

          <span className="mt-8 inline-flex rounded-full bg-sand px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink/60">
            Demonstração · credenciais fictícias
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Entrar no Balca</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">
            Entre com seu e-mail e senha. O Balca reconhece o seu acesso e abre
            a área certa para você.
          </p>

          {hydrated && session ? (
            <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
              <p className="text-sm text-ink/70">
                Você já está logado como <strong className="text-ink">{session.name}</strong>{" "}
                ({session.email}).
              </p>
              <div className="mt-4 flex gap-2">
                <Link
                  href="/admin"
                  className="flex-1 rounded-full bg-pine-600 py-3 text-center text-sm font-bold text-white shadow-lift transition hover:bg-pine-700"
                >
                  Abrir painel
                </Link>
                <button
                  onClick={logout}
                  className="rounded-full bg-cream px-5 py-3 text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
                >
                  Sair
                </button>
              </div>
              <p className="mt-3 text-xs text-ink/50">Para entrar com outro acesso, saia e entre de novo.</p>
            </div>
          ) : (
            <>
              <form onSubmit={submit} className="mt-6">
                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wide text-ink/50">E-mail</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                    placeholder="seu@email.com"
                    className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-ink/10 transition placeholder:text-ink/35 focus:ring-2 focus:ring-pine-500"
                  />
                </label>

                <label className="mt-3 block">
                  <span className="block text-xs font-bold uppercase tracking-wide text-ink/50">Senha</span>
                  <span className="relative mt-1.5 block">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                      placeholder="Sua senha"
                      className="w-full rounded-2xl bg-white px-4 py-3 pr-20 text-sm outline-none ring-1 ring-ink/10 transition placeholder:text-ink/35 focus:ring-2 focus:ring-pine-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink/65 ring-1 ring-ink/10"
                    >
                      {showPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </span>
                </label>

                <div className="mt-2.5 text-right text-[13px]">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice("Na demonstração, a senha de todos os acessos é balca123. No produto real, você receberia um link de redefinição por e-mail.")
                    }
                    className="font-medium text-ink/55 hover:text-ink"
                  >
                    Esqueci minha senha
                  </button>
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-100">
                    {error}
                  </p>
                )}
                {notice && !error && (
                  <p className="mt-4 rounded-2xl bg-sand px-4 py-3 text-sm text-ink/75 ring-1 ring-ink/5">{notice}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-5 w-full rounded-full bg-pine-600 py-3.5 font-display text-[15px] font-bold text-white shadow-soft transition hover:bg-pine-700 disabled:opacity-60"
                >
                  {loading ? "Entrando…" : "Entrar"}
                </button>
              </form>

              <div className="mt-6 rounded-3xl bg-white/70 p-4 ring-1 ring-ink/5">
                <p className="text-xs font-bold uppercase tracking-wide text-ink/50">
                  Acessos de demonstração
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink/55">
                  Toque em um acesso para preencher e-mail e senha (balca123) e
                  depois em Entrar. Cada acesso abre a sua área.
                </p>
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => fillDemoAccess(ADMIN_EMAIL)}
                    aria-pressed={normalizeEmail(email) === ADMIN_EMAIL}
                    className={`flex w-full items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-left shadow-sm ring-1 transition ${
                      normalizeEmail(email) === ADMIN_EMAIL ? "ring-2 ring-pine-600" : "ring-ink/5 hover:ring-pine-500/60"
                    }`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pine-600 font-display text-sm font-extrabold text-white">
                      L&amp;E
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">Admin L&amp;E</span>
                      <span className="block truncate text-xs text-ink/50">{ADMIN_EMAIL}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-pine-700">Preencher</span>
                  </button>

                  {modelStores.map((store) => (
                    <button
                      key={store.slug}
                      type="button"
                      onClick={() => fillDemoAccess(store.email)}
                      aria-pressed={normalizeEmail(email) === normalizeEmail(store.email)}
                      className={`flex w-full items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-left shadow-sm ring-1 transition ${
                        normalizeEmail(email) === normalizeEmail(store.email)
                          ? "ring-2 ring-pine-600"
                          : "ring-ink/5 hover:ring-pine-500/60"
                      }`}
                    >
                      <StoreThumb src={store.cover} alt="" size={40} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink">{store.name}</span>
                        <span className="block truncate text-xs text-ink/50">{store.email}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-pine-700">Preencher</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
