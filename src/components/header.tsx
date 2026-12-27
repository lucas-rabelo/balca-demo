"use client";

import Link from "next/link";
import { WHATSAPP_URL } from "@/lib/contact";
import { useBalca } from "@/lib/store";
import { Logo, WhatsAppIcon } from "./sections";

export function Header() {
  const { session, hydrated } = useBalca();
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/85 backdrop-blur-md">
      <p className="bg-pine-700 px-4 py-1.5 text-center text-xs font-medium text-white">
        Demonstração — lojas e dados fictícios; o que você alterar no painel fica salvo só neste navegador.
      </p>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#topo" aria-label="Balca — início"><Logo /></a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink/70 md:flex">
          <a className="transition hover:text-pine-700" href="#como-funciona">Como funciona</a>
          <a className="transition hover:text-pine-700" href="#demo">Demonstração</a>
          <a className="transition hover:text-pine-700" href="#planos">Planos</a>
          <a className="transition hover:text-pine-700" href="#faq">Dúvidas</a>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5 hover:brightness-105"
          >
            <WhatsAppIcon />
            <span className="hidden sm:inline">Falar no WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
          <Link
            href={hydrated && session ? "/painel" : "/login"}
            className="rounded-full bg-pine-600 px-4 py-2 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-pine-700"
          >
            {hydrated && session ? "Abrir painel" : "Entrar"}
          </Link>
        </div>
      </div>
    </header>
  );
}
