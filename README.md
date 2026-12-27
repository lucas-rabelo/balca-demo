# Balca — landing, vitrine, login e área administrativa (demonstração)

O conjunto completo do Balca em **Next.js + TypeScript**, para rodar localmente:
landing page, vitrine demonstrável, login único, Admin da L&E
(clientes) e Painel da loja (produtos, categorias e configuração da página).

Sem backend, sem banco e sem `.env`: é uma demonstração. Os dados são
fictícios, começam em `src/lib/data.ts` e as alterações ficam salvas no
`localStorage` do navegador. É um projeto único (nada de monorepo).

## Como rodar

Pré-requisito: Node.js 18.18+ (testado com Node 24).

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## Publicar na Vercel (demonstração)

Não precisa de nenhuma variável de ambiente nem de banco: é só front-end.

1. Suba esta pasta para um repositório no GitHub (ou use o upload da Vercel).
2. Na Vercel, **Add New → Project** e importe o repositório.
3. Framework: **Next.js** (detectado automaticamente). Build e output ficam
   no padrão — não altere nada e não cadastre variáveis de ambiente.
4. **Deploy**. Ao terminar, a Vercel mostra o link público da demonstração.

Aviso: continua sendo demonstração. Os dados são fictícios e cada visitante
vê apenas as alterações feitas no próprio navegador (`localStorage`); nada
é enviado para um servidor e o login usa as credenciais fictícias abaixo.
Não cadastre dados reais de clientes nesta versão.

## Rotas

| Rota     | O que é                                                              |
| -------- | -------------------------------------------------------------------- |
| `/`      | Landing page com a demonstração interativa (vitrine + carrinho)      |
| `/login` | Login único: e-mail e senha identificam o acesso                    |
| `/admin` | Área administrativa (protegida: sem sessão, volta para `/login`)     |

## Acessos de demonstração

Não há escolha de perfil: a identificação é só por **e-mail e senha**, e o
sistema abre a área daquele acesso. As credenciais são fictícias e a tela de
login tem uma caixinha **Acessos de demonstração** que preenche e-mail e
senha com um toque — depois é só tocar em Entrar.

- **Admin L&E** — `admin@balca.app.br` / `balca123`
  Vê todos os clientes, cadastra/edita/pausa lojas e pode **trocar de cliente**
  para criar ou alterar dados de qualquer loja.
- **Lojista** — o e-mail cadastrado do cliente / `balca123`
  (nas lojas modelo: `loja@<slug>.balca.app.br`, ex.:
  `loja@pet-modelo.balca.app.br`). Entra travado na própria loja: só vê e
  altera os dados dela, **não consegue trocar de loja** nem ver o Admin da
  L&E. Para ver outra loja, é preciso sair e entrar com o login dela.
  Cliente novo cadastrado no Admin loga pelo e-mail informado no cadastro
  (ou pelo acesso gerado `loja@<slug>.balca.app.br`, se o e-mail ficar vazio).

## O que funciona na demonstração

- **Landing + vitrine**: hero com mockup e cards flutuantes, benefícios,
  como funciona, planos (sem preços fechados), FAQ, CTA final e a demo com
  lojas modelo (pizzaria, hortifruti, pet shop e clientes que você cadastrar):
  capa e foto em cada produto, busca e categorias em todas. Nas lojas do
  plano **Catálogo** (Pizzaria e Hortifruti Modelo): adicionais, observação,
  carrinho com barra de entrega grátis, entrega/retirada com taxa, pedido
  mínimo, Pix/cartão/dinheiro com troco e prévia da mensagem em balão estilo
  conversa do WhatsApp (enviar para número fictício e copiar). Na loja do
  plano **Presença** (Pet Modelo): os produtos aparecem para consulta, sem
  botão adicionar, carrinho ou checkout — o cliente chama a loja no WhatsApp.
- **Admin L&E**: visão geral com cards calculados, lista de clientes com
  plano/status/link, novo cliente (slug automático, categorias-template do
  segmento), editar cliente, pausar/ativar e entrar na loja de qualquer cliente.
- **Painel da loja**: visão geral (aberto/fechado, link copiável, ver na
  vitrine), produtos (busca, filtro, foto da galeria ou upload, preço/promo,
  ativo/pausado, duplicar, excluir) e categorias (adicionar, renomear,
  reordenar, excluir) em qualquer plano, e configuração da página (nome,
  slogan, WhatsApp, endereço, horário, promoção, cor, capa) com prévia ao
  vivo em moldura de celular. Taxa, pedido mínimo, entrega grátis e tempo
  estimado só aparecem nos planos com pedido (Catálogo/Loja online); no
  Presença, um aviso no painel explica a regra sem bloquear o cadastro.
- **Estado compartilhado**: o que muda no painel reflete na vitrine
  (produto pausado some do catálogo, loja pausada/fechada é sinalizada,
  cliente novo vira aba da demonstração) e fica salvo neste aparelho.
  O botão **Restaurar demonstração** (só no Admin L&E) volta ao estado original.

## Estrutura

```
src/
  app/          layout, rotas /, /login, /admin e estilos globais
  components/   sections.tsx (landing), demo.tsx (vitrine), header.tsx,
                login.tsx, admin.tsx (Admin L&E), store-panel.tsx
                (painel da loja), admin-ui.tsx, store-image.tsx
  lib/          types.ts, data.ts (lojas modelo, planos, templates, galeria),
                store.tsx (estado compartilhado + sessão + regra de acesso),
                format.ts, whatsapp.ts (mensagem do pedido)
public/images/  fotos locais das lojas e produtos (sem depender de CDN)
```

A regra de plano mora em `planHasOrders()` (`src/lib/types.ts`): Presença
mostra produtos para consulta, sem carrinho/pedido; Catálogo e Loja online
têm carrinho, checkout e pedido formatado no WhatsApp.

A identificação do login também mora em `src/lib/store.tsx` (`login()`):
e-mail do admin libera o Admin da L&E; e-mail cadastrado de uma loja (ou o
acesso gerado `loja@<slug>.balca.app.br`) libera só o painel dela; qualquer
outro e-mail ou senha errada recebe o mesmo erro genérico. A regra de
acesso é a mesma função de sempre: toda escrita passa por
`canEditStore(slug)` — admin pode tudo; lojista só escreve na loja do
próprio login, e criar cliente/restaurar/mudar plano, status ou slug são
ações exclusivas do admin, mesmo que a interface fosse contornada.

## Verificações

```bash
npm run typecheck
npm run lint
npm run build
npm run start   # sobe a versão de produção em http://localhost:3000
```
