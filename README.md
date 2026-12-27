# Balca — landing, demonstração e painel do lojista

Demonstração pública do Balca em **Next.js + TypeScript**: landing page,
vitrine interativa com lojas modelo fictícias (pizzaria, hortifruti e pet
shop), carrinho com prévia do pedido formatado no WhatsApp e o painel do
lojista para testar o outro lado.

Sem backend, sem banco e sem `.env`. Os dados são fictícios, começam em
`src/lib/data.ts` e as alterações do painel ficam salvas no `localStorage`
do navegador, refletindo na vitrine da página inicial.

## Como rodar

Pré-requisito: Node.js 18.18+ (testado com Node 24).

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## Publicar na Vercel

Não precisa de nenhuma variável de ambiente nem de banco: é só front-end.

1. Suba esta pasta para um repositório no GitHub (ou use o upload da Vercel).
2. Na Vercel, **Add New → Project** e importe o repositório.
3. Framework: **Next.js** (detectado automaticamente). Build e output ficam
   no padrão — não altere nada e não cadastre variáveis de ambiente.
4. **Deploy**. Ao terminar, a Vercel mostra o link público da demonstração.

## Rotas

| Rota      | O que é                                                              |
| --------- | -------------------------------------------------------------------- |
| `/`       | Landing page com a demonstração interativa (vitrine + carrinho)      |
| `/login`  | Login do lojista (e-mail e senha da loja)                            |
| `/painel` | Painel da loja (protegido: sem sessão, volta para `/login`)          |
| `/admin`  | Redireciona para o painel da loja                                    |

## Acessos de demonstração

A tela de login tem uma caixinha **Acessos de demonstração** que preenche
e-mail e senha com um toque — depois é só tocar em Entrar. São as três lojas
modelo, todas com a senha fictícia `balca123`:

- **Pizzaria Modelo** (plano Catálogo) — `loja@pizzaria-modelo.balca.app.br`
- **Hortifruti Modelo** (plano Catálogo) — `loja@hortifruti-modelo.balca.app.br`
- **Pet Modelo** (plano Presença) — `loja@pet-modelo.balca.app.br`

Cada acesso abre **só o painel da própria loja**: o lojista vê e altera os
dados dela e não consegue trocar de loja. Qualquer outro e-mail ou senha
errada recebe o mesmo erro genérico ("E-mail ou senha incorretos").

## O que funciona na demonstração

- **Landing + vitrine**: hero com mockup e cards flutuantes, benefícios,
  como funciona, planos (sem preços fechados), FAQ, CTA final com contato
  no WhatsApp e a demo com as lojas modelo: capa e foto em cada produto,
  busca e categorias em todas. Nas lojas do plano **Catálogo** (Pizzaria e
  Hortifruti Modelo): adicionais, observação, carrinho com barra de entrega
  grátis, entrega/retirada com taxa, pedido mínimo, Pix/cartão/dinheiro com
  troco e prévia da mensagem em balão estilo conversa do WhatsApp. Na loja
  do plano **Presença** (Pet Modelo): os produtos aparecem para consulta,
  sem botão adicionar, carrinho ou checkout — o cliente chama a loja no
  WhatsApp.
- **Painel da loja** (`/painel`): visão geral (aberto/fechado, plano, link
  da vitrine), produtos (buscar, criar/editar com foto da galeria ou URL,
  preço/promoção, ativo/pausado, duplicar, excluir com confirmação),
  categorias (adicionar, renomear, excluir movendo os produtos para
  "Outros") e configuração da página (nome, slogan, WhatsApp, endereço,
  horário, promoção, cor e capa) com prévia. Taxa, pedido mínimo, entrega
  grátis e tempo estimado só aparecem nos planos com pedido
  (Catálogo/Loja online); no Presença, um aviso no painel explica a regra
  sem bloquear o cadastro de produtos.
- **Estado compartilhado**: o que muda no painel reflete na vitrine
  (produto pausado some do catálogo, loja fechada é sinalizada) e fica
  salvo neste aparelho.

A regra de plano mora em `planHasOrders()` (`src/lib/types.ts`): Presença
mostra produtos para consulta, sem carrinho/pedido; Catálogo e Loja online
têm carrinho, checkout e pedido formatado no WhatsApp.

A regra de acesso mora em `src/lib/store.tsx`: a sessão guarda só a loja do
login e toda escrita passa por `mutateMyStore()`, que aplica a alteração
exclusivamente nessa loja. Plano, status, slug e e-mail não são editáveis
pelo painel.

## Estrutura

```
src/
  app/          layout, rotas /, /login, /painel e estilos globais
  components/   sections.tsx (landing), demo.tsx (vitrine), header.tsx,
                login.tsx, store-panel.tsx (painel da loja), store-image.tsx
  lib/          types.ts, data.ts (lojas modelo, planos, galeria),
                store.tsx (estado compartilhado + sessão do lojista),
                contact.ts (WhatsApp comercial), format.ts,
                whatsapp.ts (mensagem do pedido)
public/images/  fotos locais das lojas e produtos (sem depender de CDN)
```

## Verificações

```bash
npm run typecheck
npm run lint
npm run build
npm run start   # sobe a versão de produção em http://localhost:3000
```
