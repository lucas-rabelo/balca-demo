import Image from "next/image";
import { plans } from "@/lib/data";
import { LE_SOLUTIONS_URL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/contact";

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.9-4.45 9.9-9.91C21.94 6.45 17.5 2 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 4.54 0 8.23 3.7 8.23 8.23 0 4.54-3.7 8.24-8.23 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-pine-500 to-pine-700 font-display text-lg font-extrabold text-white shadow-lift">B</span>
      <span className={`font-display text-xl font-extrabold tracking-tight ${dark ? "text-white" : "text-ink"}`}>Balca</span>
    </span>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-pine-600" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.14" />
      <path d="m6.5 10.2 2.4 2.4 4.6-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero() {
  return (
    <section id="topo" className="relative overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-pine-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-64 h-80 w-80 rounded-full bg-tangerine/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:pt-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-pine-700 shadow-sm ring-1 ring-pine-100">
            <span className="h-2 w-2 rounded-full bg-pine-500" />
            Catálogo online + pedidos no WhatsApp
          </span>
          <h1 className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-6xl">
            Seu balcão no{" "}
            <span className="relative whitespace-nowrap text-pine-600">
              celular
              <svg className="absolute -bottom-1 left-0 w-full text-tangerine" viewBox="0 0 200 9" preserveAspectRatio="none" aria-hidden>
                <path d="M2 7C60 2 140 2 198 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
              </svg>
            </span>{" "}
            do cliente.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            O Balca transforma seu cardápio ou catálogo numa página de pedidos:
            o cliente escolhe, monta o carrinho e o pedido chega formatado no seu WhatsApp.
            Sem aplicativo para baixar, sem comissão por pedido.
          </p>

          <ul className="mt-6 space-y-2.5 text-[15px] font-medium text-ink/80">
            {["Pedido pronto: itens, adicionais, endereço e total", "Link para Instagram, Google e QR code no balcão", "Preço e disponibilidade você muda em segundos"].map((item) => (
              <li key={item} className="flex items-center gap-2.5"><Check />{item}</li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#demo" className="rounded-full bg-pine-600 px-6 py-3.5 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-pine-700">
              Ver a demonstração interativa
            </a>
            <a href="#planos" className="rounded-full bg-white px-6 py-3.5 font-semibold text-ink shadow-sm ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:ring-pine-500">
              Conhecer os planos
            </a>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {["/images/pizza-calabresa.jpg", "/images/morango.jpg", "/images/cover-pet.jpg", "/images/cesta.jpg"].map((src) => (
                <Image key={src} src={src} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover ring-2 ring-cream" />
              ))}
            </div>
            <p className="text-sm text-ink/60">
              Para pizzarias, hortifrutis, pet shops<br className="hidden sm:block" /> e lojas de bairro.
            </p>
          </div>
        </div>

        {/* Composição visual: celular + cards flutuantes */}
        <div className="relative mx-auto w-full max-w-[400px] animate-fade-up [animation-delay:120ms]">
          <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-pine-100 via-sand to-transparent" />
          <div className="rotate-1 rounded-[2.2rem] bg-ink p-2.5 shadow-soft transition duration-500 hover:rotate-0">
            <div className="overflow-hidden rounded-[1.9rem] bg-white">
              <div className="relative h-36">
                <Image src="/images/cover-pizzaria.jpg" alt="Pizza artesanal da Pizzaria Modelo" fill sizes="400px" className="object-cover" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">Pizzaria Modelo</p>
                  <p className="font-display text-lg font-bold leading-tight">Pizza artesanal</p>
                  <p className="text-xs text-white/85">Aberto agora · 35–50 min · entrega R$ 6,00</p>
                </div>
                <span className="absolute right-3 top-3 rounded-full bg-pine-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">Aberto</span>
              </div>
              <div className="space-y-2.5 px-4 py-4">
                {[
                  ["/images/pizza-calabresa.jpg", "Pizza Calabresa", "Mais pedida", "R$ 49,90"],
                  ["/images/pizza-marguerita.jpg", "Pizza Marguerita", "Mussarela de búfala", "R$ 54,90"],
                  ["/images/brownie.jpg", "Brownie com sorvete", "Sobremesa", "R$ 18,00"],
                ].map(([src, name, sub, price]) => (
                  <div key={name} className="flex items-center gap-3 rounded-2xl bg-cream px-3 py-2.5">
                    <Image src={src} alt="" width={44} height={44} className="h-11 w-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{name}</p>
                      <p className="text-xs text-ink/50">{sub}</p>
                    </div>
                    <span className="text-sm font-bold text-pine-700">{price}</span>
                  </div>
                ))}
                <div className="rounded-full bg-pine-600 py-3 text-center text-sm font-bold text-white">
                  Ver carrinho · R$ 123,80
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -left-6 bottom-10 w-60 -rotate-2 animate-float rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-ink/5 sm:-left-14">
            <p className="flex items-center gap-1.5 text-xs font-bold text-pine-700">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-pine-500 text-[10px] text-white">✓</span>
              Pedido recebido no WhatsApp
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/65">
              2x Pizza Calabresa + borda de catupiry<br />
              Total <strong className="text-ink">R$ 123,80</strong> · Pix · entrega
            </p>
          </div>

          <div className="absolute -right-3 top-6 rotate-2 rounded-2xl bg-ink px-3.5 py-2.5 text-white shadow-soft sm:-right-8">
            <p className="text-[11px] uppercase tracking-wide text-white/60">Sem comissão</p>
            <p className="font-display text-sm font-bold">por pedido</p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden border-y border-ink/5 bg-white/60 py-3.5">
        <div className="flex w-max animate-marquee gap-10 pr-10 font-display text-sm font-bold uppercase tracking-widest text-ink/40">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex gap-10" aria-hidden={copy === 1}>
              {["Pizzarias", "Hortifrutis", "Pet shops", "Lanchonetes", "Padarias", "Mercados", "Açougues", "Lojas de bairro"].map((s) => (
                <span key={s} className="flex items-center gap-10">{s}<span className="text-tangerine">•</span></span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const benefits = [
  {
    title: "Pedido pronto no WhatsApp",
    text: "O cliente monta o carrinho e você recebe a mensagem formatada: itens, adicionais, endereço, pagamento e total. Sem print, sem áudio confuso.",
    icon: (
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-14.5Z" />
    ),
  },
  {
    title: "Sem aplicativo para baixar",
    text: "É um link. O cliente abre no celular, escolhe e pede. Você divulga no Instagram, no Google e no balcão com QR code.",
    icon: (
      <>
        <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
        <path d="M11 18.5h2" />
      </>
    ),
  },
  {
    title: "Você no controle",
    text: "Preço, foto, pausa de item e taxa de entrega mudam em segundos. Acabou o produto? Pausa e ele some da vitrine na hora.",
    icon: (
      <>
        <path d="M4 8h10M18 8h2M4 16h4M12 16h8" />
        <circle cx="16" cy="8" r="2.2" />
        <circle cx="10" cy="16" r="2.2" />
      </>
    ),
  },
];

export function Benefits() {
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3">
      {benefits.map((b) => (
        <article key={b.title} className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pine-50 text-pine-600 transition group-hover:bg-pine-600 group-hover:text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {b.icon}
            </svg>
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">{b.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">{b.text}</p>
        </article>
      ))}
    </section>
  );
}

const steps = [
  { n: "01", title: "A gente monta sua loja", text: "Você manda o cardápio ou a lista de produtos e a gente deixa a página pronta, com a sua marca, fotos e preços." },
  { n: "02", title: "Você divulga o link", text: "Bio do Instagram, Google, QR code no balcão e na embalagem. O cliente não baixa nada." },
  { n: "03", title: "O pedido chega pronto", text: "Itens, adicionais, endereço e pagamento formatados no seu WhatsApp. É só confirmar e produzir." },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="relative overflow-hidden bg-pine-900 py-16 text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pine-500/25 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <span className="text-xs font-bold uppercase tracking-widest text-pine-100/70">Como funciona</span>
        <h2 className="mt-2 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Do cardápio de papel para o pedido organizado
        </h2>
        <p className="mt-3 max-w-2xl text-white/70">Sem você virar programador e sem pagar comissão para aplicativo de entrega.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <article key={s.n} className="rounded-3xl bg-white/[.06] p-6 ring-1 ring-white/10 transition duration-300 hover:bg-white/[.09]">
              <span className="font-display text-4xl font-extrabold text-transparent [-webkit-text-stroke:1.5px_#ff7a29]">{s.n}</span>
              <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Plans() {
  return (
    <section id="planos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <span className="text-xs font-bold uppercase tracking-widest text-pine-700">Planos</span>
      <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Para cada momento da loja</h2>
      <p className="mt-3 max-w-2xl text-ink/65">Comece mostrando seus produtos para consulta, venda com carrinho pelo catálogo e evolua para a loja online quando fizer sentido.</p>
      <div className="mt-12 grid items-stretch gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`relative flex flex-col rounded-[1.8rem] p-7 ring-1 transition duration-300 hover:-translate-y-1 ${
              plan.highlight
                ? "bg-gradient-to-b from-pine-600 to-pine-900 text-white shadow-soft ring-pine-700 md:scale-[1.03]"
                : "bg-white text-ink shadow-sm ring-ink/5 hover:shadow-lift"
            }`}
          >
            {plan.badge && (
              <span className={`absolute -top-3.5 left-7 rounded-full px-3.5 py-1 text-xs font-bold shadow ${plan.highlight ? "bg-tangerine text-white" : "bg-sand text-ink/70"}`}>
                {plan.badge}
              </span>
            )}
            <h3 className="font-display text-xl font-extrabold">{plan.name}</h3>
            <p className={`mt-1.5 text-sm ${plan.highlight ? "text-white/80" : "text-ink/60"}`}>{plan.pitch}</p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <svg viewBox="0 0 20 20" className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${plan.highlight ? "text-pine-100" : "text-pine-600"}`} width="18" height="18" fill="none" aria-hidden>
                    <path d="m4 10.5 4 4L16 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#demo"
              className={`mt-7 rounded-full px-5 py-3 text-center text-sm font-bold transition ${
                plan.highlight ? "bg-white text-pine-700 hover:bg-pine-50" : "bg-cream text-ink ring-1 ring-ink/10 hover:ring-pine-500"
              }`}
            >
              Testar na demonstração
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "O cliente precisa baixar algum aplicativo?",
    a: "Não. O catálogo é um link: o cliente abre no navegador do celular, monta o pedido e envia. Você divulga esse link onde quiser — Instagram, Google, QR code no balcão.",
  },
  {
    q: "Qual a diferença entre Presença e Catálogo?",
    a: "Nos dois, seus produtos aparecem na página com foto, preço, busca e categorias. No Presença, é uma vitrine de consulta: o cliente vê e chama você no WhatsApp, sem carrinho. No Catálogo, ele monta o pedido na página e ele chega formatado no seu WhatsApp, com entrega ou retirada e total calculado.",
  },
  {
    q: "Como o pedido chega para mim?",
    a: "Formatado no seu WhatsApp: itens com adicionais e observações, nome, endereço (ou retirada), forma de pagamento e total já calculado. É só confirmar com o cliente.",
  },
  {
    q: "E se um produto acabar ou o preço mudar?",
    a: "Você pausa o item ou ajusta o preço e a vitrine atualiza na hora. Nada de cliente pedindo o que não tem mais.",
  },
  {
    q: "Vocês cobram comissão por pedido?",
    a: "Não. Diferente dos aplicativos de entrega, o Balca é uma mensalidade fixa pelo plano — o valor de cada venda é 100% da sua loja.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
      <h2 className="text-center font-display text-3xl font-extrabold tracking-tight text-ink">Perguntas frequentes</h2>
      <div className="mt-8 space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-3xl bg-white px-6 py-5 shadow-sm ring-1 ring-ink/5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-pine-50 font-sans text-pine-700 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pine-700 via-pine-900 to-ink px-6 py-12 text-center text-white shadow-soft sm:px-12">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(60%_80%_at_50%_50%,black,transparent)]" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Pronto para receber pedidos sem bagunça?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Teste a demonstração como se fosse o seu cliente e imagine a sua loja ali, com a sua marca.
            Gostou? Chama a gente no WhatsApp que montamos a sua página.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a href="#demo" className="inline-block rounded-full bg-tangerine px-7 py-3.5 font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:brightness-110">
              Testar a demonstração
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Quero o Balca na minha loja
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink py-12 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
        <div>
          <Logo dark />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
            Seu balcão no celular do cliente. Um produto da L&amp;E Solutions.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-7 gap-y-2 text-sm text-white/65">
          <a className="transition hover:text-white" href="#como-funciona">Como funciona</a>
          <a className="transition hover:text-white" href="#demo">Demonstração</a>
          <a className="transition hover:text-white" href="#planos">Planos</a>
          <a className="transition hover:text-white" href="#faq">Dúvidas</a>
        </nav>
        <div className="text-sm">
          <p className="font-display font-bold text-white">Fale com a gente</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-2 font-semibold text-[#25D366] transition hover:brightness-110"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
          <p className="mt-2 text-white/60">
            <a className="transition hover:text-white" href={LE_SOLUTIONS_URL} target="_blank" rel="noopener noreferrer">
              L&amp;E Solutions — leesolutions.com.br
            </a>
          </p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-6 text-xs text-white/40 sm:px-6">
        Demonstração com lojas fictícias — nenhum pedido real é enviado.
      </div>
    </footer>
  );
}
