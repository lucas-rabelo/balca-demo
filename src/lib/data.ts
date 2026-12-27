import type { PlanName, Store } from "./types";

/**
 * Lojas modelo fictícias da demonstração.
 * Troque os dados aqui (ou ligue numa API depois) sem mexer nos componentes.
 */
export const stores: Store[] = [
  {
    slug: "pizzaria-modelo",
    name: "Pizzaria Modelo",
    segment: "Pizzaria",
    tagline: "Pizza artesanal saindo do forno a lenha",
    emoji: "🍕",
    cover: "/images/cover-pizzaria.jpg",
    promo: "Terça a quinta: borda recheada grátis nas pizzas grandes",
    deliveryFee: 6,
    deliveryTime: "35–50 min",
    minOrder: 30,
    freeDeliveryAbove: 120,
    whatsapp: "5516999999999",
    ownerName: "Equipe Pizzaria Modelo",
    email: "loja@pizzaria-modelo.balca.app.br",
    plan: "Catálogo",
    status: "ativa",
    address: "Rua das Flores, 123 — Centro",
    hours: "Ter a dom, 18h às 23h",
    open: true,
    color: "#c2410c",
    categories: ["Pizzas", "Bordas e adicionais", "Bebidas", "Sobremesas"],
    products: [
      { id: "pz-calabresa", name: "Pizza Calabresa", description: "Molho de tomate, mussarela, calabresa fatiada, cebola e orégano.", price: 49.9, oldPrice: 59.9, category: "Pizzas", emoji: "🍕", active: true, image: "/images/pizza-calabresa.jpg", tag: "Mais pedida",
        addons: [ { id: "borda-catupiry", name: "Borda de catupiry", price: 9 }, { id: "extra-queijo", name: "Queijo extra", price: 8 }, { id: "azeitona", name: "Azeitona preta", price: 4 } ] },
      { id: "pz-marguerita", name: "Pizza Marguerita", description: "Molho, mussarela de búfala, tomate fresco e manjericão.", price: 54.9, category: "Pizzas", emoji: "🍅", active: true, image: "/images/pizza-marguerita.jpg",
        addons: [ { id: "borda-catupiry", name: "Borda de catupiry", price: 9 }, { id: "extra-queijo", name: "Queijo extra", price: 8 } ] },
      { id: "pz-frango", name: "Pizza Frango com Catupiry", description: "Frango desfiado temperado, catupiry original e milho.", price: 52.9, category: "Pizzas", emoji: "🍗", active: true, image: "/images/pizza-frango.jpg",
        addons: [ { id: "borda-cheddar", name: "Borda de cheddar", price: 9 }, { id: "bacon", name: "Bacon crocante", price: 7 } ] },
      { id: "pz-portuguesa", name: "Pizza Portuguesa", description: "Presunto, mussarela, ovo, cebola, pimentão e azeitona.", price: 56.9, category: "Pizzas", emoji: "🫑", active: true, image: "/images/pizza-portuguesa.jpg" },
      { id: "ad-borda", name: "Borda recheada avulsa", description: "Para acompanhar qualquer pizza: catupiry, cheddar ou chocolate.", price: 9, category: "Bordas e adicionais", emoji: "🧀", active: true, image: "/images/borda.jpg" },
      { id: "bb-coca", name: "Refrigerante 2L", description: "Coca-Cola, Guaraná ou Fanta. Gelado.", price: 14, category: "Bebidas", emoji: "🥤", active: true, image: "/images/refrigerante.jpg" },
      { id: "bb-suco", name: "Suco natural 500ml", description: "Laranja, maracujá ou limão, feito na hora.", price: 12, category: "Bebidas", emoji: "🍊", active: true, image: "/images/suco.jpg" },
      { id: "sb-brownie", name: "Brownie com sorvete", description: "Brownie quentinho com bola de sorvete de creme.", price: 18, category: "Sobremesas", emoji: "🍫", active: true, image: "/images/brownie.jpg", tag: "Novo" },
    ],
  },
  {
    slug: "hortifruti-modelo",
    name: "Hortifruti Modelo",
    segment: "Hortifruti",
    tagline: "Frutas e verduras fresquinhas todo dia",
    emoji: "🥦",
    cover: "/images/cover-hortifruti.jpg",
    promo: "Cesta da semana com 20% off até sábado",
    deliveryFee: 5,
    deliveryTime: "60–90 min",
    minOrder: 25,
    freeDeliveryAbove: 100,
    whatsapp: "5516999999999",
    ownerName: "Equipe Hortifruti Modelo",
    email: "loja@hortifruti-modelo.balca.app.br",
    plan: "Catálogo",
    status: "ativa",
    address: "Av. Central, 750 — Centro",
    hours: "Seg a sáb, 7h às 19h",
    open: true,
    color: "#12824e",
    categories: ["Frutas", "Verduras", "Mercearia", "Ofertas da semana"],
    products: [
      { id: "hf-banana", name: "Banana prata (kg)", description: "Cacho selecionado, no ponto de comer.", price: 7.99, category: "Frutas", emoji: "🍌", active: true, image: "/images/banana.jpg" },
      { id: "hf-maca", name: "Maçã gala (kg)", description: "Docinha e crocante, direto do produtor.", price: 12.9, oldPrice: 15.9, category: "Ofertas da semana", emoji: "🍎", active: true, image: "/images/maca.jpg", tag: "Oferta" },
      { id: "hf-morango", name: "Morango bandeja 250g", description: "Selecionado um a um, sem machucados.", price: 9.9, category: "Frutas", emoji: "🍓", active: true, image: "/images/morango.jpg" },
      { id: "hf-alface", name: "Alface crespa (un)", description: "Colhida hoje cedo, folhas crocantes.", price: 4.5, category: "Verduras", emoji: "🥬", active: true, image: "/images/alface.jpg" },
      { id: "hf-tomate", name: "Tomate italiano (kg)", description: "Ideal para molho e salada.", price: 9.9, category: "Verduras", emoji: "🍅", active: true, image: "/images/tomate.jpg" },
      { id: "hf-ovos", name: "Ovos caipira dúzia", description: "De galinhas soltas, gema bem amarela.", price: 16.9, category: "Mercearia", emoji: "🥚", active: true, image: "/images/ovos.jpg" },
      { id: "hf-mel", name: "Mel puro 500g", description: "Mel silvestre de produtor local.", price: 29.9, category: "Mercearia", emoji: "🍯", active: true, image: "/images/mel.jpg" },
      { id: "hf-cesta", name: "Cesta da semana", description: "Mix de frutas e verduras da estação para a família.", price: 59.9, oldPrice: 74.9, category: "Ofertas da semana", emoji: "🧺", active: true, image: "/images/cesta.jpg", tag: "Mais pedida" },
    ],
  },
  {
    slug: "pet-modelo",
    name: "Pet Modelo",
    segment: "Pet shop",
    tagline: "Tudo para o seu melhor amigo",
    emoji: "🐶",
    cover: "/images/cover-pet.jpg",
    promo: "Banho e tosa com hora marcada — consulte pelo WhatsApp",
    deliveryFee: 7,
    deliveryTime: "Mesmo dia",
    minOrder: 40,
    freeDeliveryAbove: 250,
    whatsapp: "5516999999999",
    ownerName: "Equipe Pet Modelo",
    email: "loja@pet-modelo.balca.app.br",
    plan: "Presença",
    status: "ativa",
    address: "Rua dos Animais, 45 — Jardim",
    hours: "Seg a sáb, 8h às 18h",
    open: true,
    color: "#7c3aed",
    categories: ["Rações", "Brinquedos", "Higiene", "Petiscos"],
    products: [
      { id: "pt-racao-cao", name: "Ração premium cães 10kg", description: "Frango e arroz, para cães adultos de porte médio.", price: 189.9, oldPrice: 219.9, category: "Rações", emoji: "🐕", active: true, image: "/images/racao-cao.jpg", tag: "Oferta" },
      { id: "pt-racao-gato", name: "Ração gatos castrados 3kg", description: "Controle de peso e saúde urinária.", price: 119.9, category: "Rações", emoji: "🐈", active: true, image: "/images/racao-gato.jpg" },
      { id: "pt-bolinha", name: "Bolinha interativa", description: "Borracha atóxica que quica e faz barulho.", price: 24.9, category: "Brinquedos", emoji: "🎾", active: true, image: "/images/bolinha.jpg" },
      { id: "pt-arranhador", name: "Arranhador de papelão", description: "Com catnip, salva o seu sofá.", price: 39.9, category: "Brinquedos", emoji: "🐾", active: true, image: "/images/arranhador.jpg" },
      { id: "pt-shampoo", name: "Shampoo neutro 500ml", description: "Para cães e gatos, pH balanceado.", price: 32.9, category: "Higiene", emoji: "🫧", active: true, image: "/images/shampoo.jpg" },
      { id: "pt-areia", name: "Areia higiênica 4kg", description: "Forma torrão e controla odor.", price: 27.9, category: "Higiene", emoji: "🧴", active: true, image: "/images/areia.jpg" },
      { id: "pt-petisco", name: "Petisco natural frango 200g", description: "Sem corantes, assado lentamente.", price: 19.9, category: "Petiscos", emoji: "🍖", active: true, image: "/images/petisco.jpg", tag: "Mais pedido" },
    ],
  },
];

export interface Plan {
  name: string;
  pitch: string;
  features: string[];
  highlight?: boolean;
  badge?: string;
}

export const plans: Plan[] = [
  {
    name: "Presença",
    pitch: "Para ser encontrado e mostrar seus produtos.",
    features: ["Página da loja com sua marca", "Vitrine de produtos para consulta, com foto, preço, busca e categorias", "Botão de WhatsApp para consultar disponibilidade", "Horários, endereço e redes sociais", "Sem carrinho nem pedido online"],
  },
  {
    name: "Catálogo",
    pitch: "Para vender pelo WhatsApp sem bagunça.",
    features: ["Tudo do plano Presença", "Carrinho com adicionais e observações", "Pedido formatado no seu WhatsApp", "Entrega ou retirada, com taxa", "Pedido mínimo e entrega grátis configuráveis"],
    highlight: true,
    badge: "Mais escolhido",
  },
  {
    name: "Loja online",
    pitch: "Para vender com pagamento online.",
    badge: "Em breve",
    features: ["Tudo do plano Catálogo", "Pagamento online (Pix e cartão)", "Controle de pedidos", "Cupons e promoções"],
  },
];

export const planNames: PlanName[] = ["Presença", "Catálogo", "Loja online"];

export const colorOptions: { name: string; hex: string }[] = [
  { name: "Verde Balca", hex: "#12824e" },
  { name: "Laranja", hex: "#ea580c" },
  { name: "Vermelho tijolo", hex: "#c2410c" },
  { name: "Roxo", hex: "#7c3aed" },
  { name: "Azul", hex: "#2563eb" },
  { name: "Rosa", hex: "#db2777" },
  { name: "Marrom café", hex: "#92400e" },
  { name: "Grafite", hex: "#334155" },
];

export interface SegmentTemplate {
  segment: string;
  emoji: string;
  cover: string;
  color: string;
  categories: string[];
}

/** Templates usados ao cadastrar um cliente novo no Admin L&E. */
export const segmentTemplates: SegmentTemplate[] = [
  { segment: "Pizzaria", emoji: "🍕", cover: "/images/cover-pizzaria.jpg", color: "#c2410c", categories: ["Pizzas", "Bordas e adicionais", "Bebidas", "Sobremesas"] },
  { segment: "Hortifruti", emoji: "🥦", cover: "/images/cover-hortifruti.jpg", color: "#12824e", categories: ["Frutas", "Verduras", "Mercearia", "Ofertas da semana"] },
  { segment: "Pet shop", emoji: "🐶", cover: "/images/cover-pet.jpg", color: "#7c3aed", categories: ["Rações", "Brinquedos", "Higiene", "Petiscos"] },
  { segment: "Padaria", emoji: "🥖", cover: "/images/cesta.jpg", color: "#92400e", categories: ["Pães", "Bolos e doces", "Salgados", "Bebidas"] },
  { segment: "Lanchonete", emoji: "🍔", cover: "/images/pizza-frango.jpg", color: "#ea580c", categories: ["Lanches", "Porções", "Bebidas", "Sobremesas"] },
  { segment: "Mercado", emoji: "🛒", cover: "/images/cover-hortifruti.jpg", color: "#2563eb", categories: ["Mercearia", "Bebidas", "Limpeza", "Ofertas"] },
  { segment: "Loja / varejo", emoji: "🛍️", cover: "/images/cesta.jpg", color: "#db2777", categories: ["Novidades", "Mais vendidos", "Promoções"] },
];

/** Fotos locais disponíveis na galeria do painel (public/images/). */
export const galleryImages: string[] = [
  "/images/cover-pizzaria.jpg", "/images/cover-hortifruti.jpg", "/images/cover-pet.jpg",
  "/images/pizza-calabresa.jpg", "/images/pizza-marguerita.jpg", "/images/pizza-frango.jpg",
  "/images/pizza-portuguesa.jpg", "/images/borda.jpg", "/images/refrigerante.jpg",
  "/images/suco.jpg", "/images/brownie.jpg", "/images/banana.jpg", "/images/maca.jpg",
  "/images/morango.jpg", "/images/alface.jpg", "/images/tomate.jpg", "/images/ovos.jpg",
  "/images/mel.jpg", "/images/cesta.jpg", "/images/racao-cao.jpg", "/images/racao-gato.jpg",
  "/images/bolinha.jpg", "/images/arranhador.jpg", "/images/shampoo.jpg", "/images/areia.jpg",
  "/images/petisco.jpg", "/images/hero-pet.jpg", "/images/hero-dogcat.jpg",
];
