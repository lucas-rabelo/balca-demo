"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { stores as modelStores } from "@/lib/data";
import { useBalca } from "@/lib/store";
import { Logo } from "./sections";

export function Login() {
  const { session, hydrated, login, logout, myStore } = useBalca();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hydrated && session) router.replace("/painel");
  }, [hydrated, session, router]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    window.setTimeout(() => {
      if (login(email, password)) {
        router.push("/painel");
      } else {
        setError("E-mail ou senha incorretos");
        setLoading(false);
      }
    }, 350);
  }

  function fillDemoAccess(storeEmail: string) {
    setEmail(storeEmail);
    setPassword("balca123");
    setError(null);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-10 font-sans text-ink">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Balca — voltar para a página inicial"><Logo /></Link>
          <Link href="/#demo" className="text-sm font-semibold text-pine-700 hover:text-pine-600">
            Ver a demonstração
          </Link>
        </div>

        <div className="mt-6 rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ink/5 sm:p-9">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Entrar no Balca</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">
            Área do lojista: entre com o e-mail da sua loja para gerenciar
            produtos, categorias e a página da vitrine.
          </p>

          {hydrated && session && myStore ? (
            <div className="mt-6 rounded-2xl bg-pine-50 p-4 text-sm text-ink/75 ring-1 ring-pine-100">
              <p>
                Você já está conectado como <strong>{myStore.name}</strong> ({session.email}).
              </p>
              <div className="mt-3 flex gap-2">
                <Link href="/painel" className="rounded-full bg-pine-600 px-4 py-2 font-semibold text-white transition hover:bg-pine-700">
                  Abrir painel
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full bg-white px-4 py-2 font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
                >
                  Sair
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="text-sm font-semibold">E-mail</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="loja@sualoja.com.br"
                  className="mt-1.5 w-full rounded-2xl border border-ink/10 bg-cream/60 px-4 py-3 outline-none transition focus:border-pine-500 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="password" className="text-sm font-semibold">Senha</label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Sua senha"
                    className="w-full rounded-2xl border border-ink/10 bg-cream/60 px-4 py-3 pr-20 outline-none transition focus:border-pine-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-pine-700 hover:text-pine-600"
                  >
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-100">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-pine-600 py-3.5 font-bold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-pine-700 disabled:opacity-60"
              >
                {loading ? "Entrando…" : "Entrar"}
              </button>

              <p className="text-center text-sm text-ink/55">
                Esqueceu a senha?{" "}
                <span className="font-semibold text-pine-700">Fale com a L&amp;E Solutions</span>{" "}
                para recuperar o acesso da sua loja.
              </p>
            </form>
          )}
        </div>

        <div className="mt-4 rounded-[1.5rem] bg-white/70 p-5 ring-1 ring-ink/5">
          <p className="text-xs font-bold uppercase tracking-widest text-ink/45">
            Acessos de demonstração
          </p>
          <p className="mt-1.5 text-sm text-ink/60">
            Toque numa loja modelo para preencher e-mail e senha, depois toque em Entrar.
            Cada acesso abre só o painel da própria loja.
          </p>
          <div className="mt-3 space-y-2">
            {modelStores.map((store) => (
              <button
                key={store.slug}
                type="button"
                onClick={() => fillDemoAccess(store.email)}
                aria-pressed={email === store.email}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ring-1 transition ${
                  email === store.email
                    ? "bg-pine-50 ring-pine-500"
                    : "bg-white ring-ink/10 hover:ring-pine-500"
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold">
                    {store.emoji} {store.name}
                    <span className="ml-2 rounded-full bg-pine-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine-700">
                      {store.plan}
                    </span>
                  </span>
                  <span className="block truncate text-xs text-ink/50">{store.email}</span>
                </span>
                <span className="text-xs font-semibold text-pine-700">Preencher</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink/45">
            Lojas e dados fictícios — o que você alterar fica salvo só neste navegador.
          </p>
        </div>
      </div>
    </main>
  );
}
