# Balca — landing e demonstração interativa

Demonstração pública do Balca em **Next.js + TypeScript**: landing page e
vitrine interativa com lojas modelo fictícias (pizzaria, hortifruti e pet
shop), carrinho e prévia do pedido formatado no WhatsApp.

Sem backend, sem banco e sem `.env`. Os dados são fictícios e ficam em
`src/lib/data.ts`. Esta versão é só a vitrine para o visitante testar como
cliente — não há área administrativa nem login nela.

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

## O que funciona na demonstração

- **Landing**: hero com mockup e cards flutuantes, benefícios, como
  funciona, planos (sem preços fechados), FAQ e CTA final com contato no
  WhatsApp.
- **Vitrine interativa**: capa e foto em cada produto, busca e categorias.
  Nas lojas do plano **Catálogo** (Pizzaria e Hortifruti Modelo):
  adicionais, observação, carrinho com barra de entrega grátis,
  entrega/retirada com taxa, pedido mínimo, Pix/cartão/dinheiro com troco e
  prévia da mensagem em balão estilo conversa do WhatsApp. Na loja do plano
  **Presença** (Pet Modelo): os produtos aparecem para consulta, sem botão
  adicionar, carrinho ou checkout — o cliente chama a loja no WhatsApp.

A regra de plano mora em `planHasOrders()` (`src/lib/types.ts`): Presença
mostra produtos para consulta, sem carrinho/pedido; Catálogo e Loja online
têm carrinho, checkout e pedido formatado no WhatsApp.

## Estrutura

```
src/
  app/          layout, rota / e estilos globais
  components/   sections.tsx (landing), demo.tsx (vitrine), header.tsx,
                store-image.tsx
  lib/          types.ts, data.ts (lojas modelo e planos), contact.ts
                (WhatsApp comercial), format.ts, whatsapp.ts (mensagem do pedido)
public/images/  fotos locais das lojas e produtos (sem depender de CDN)
```

## Verificações

```bash
npm run typecheck
npm run lint
npm run build
npm run start   # sobe a versão de produção em http://localhost:3000
```
