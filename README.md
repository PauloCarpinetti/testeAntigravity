# FinFlow — Aplicação de Orçamento Pessoal

Aplicação web de controle de orçamento pessoal construída com **Next.js 16 (App Router)**, **TypeScript (`strict`)**, **Tailwind CSS v4**, **Recharts**, **Zod** e **Supabase** (`@supabase/ssr` + Postgres + Row Level Security).

## Funcionalidades

- **Autenticação segura (`/login`, `/register`, `/auth/callback`)**: login, cadastro e logout com sessão SSR via cookies (`src/proxy.ts` + `@supabase/ssr`).
- **Dashboard mensal (`/dashboard`)**: seletor de mês/ano, 4 KPIs (Saldo Total, Receitas, Despesas, Balanço/Taxa de Economia), gráfico de despesas por categoria, evolução receitas vs. despesas (6 meses), progresso de metas e últimas 5 transações.
- **Transações (`/transactions`)**: CRUD completo de receitas e despesas com filtros por período, tipo, categoria, conta e busca por texto, além de resumo dinâmico filtrado.
- **Orçamentos (`/budgets`)**: limites mensais por categoria de despesa com barras de progresso e alertas visuais (amarelo ≥ 80%, vermelho ≥ 100%).
- **Contas e Carteiras (`/accounts`)**: CRUD de contas (conta corrente, cartão, dinheiro, poupança, investimentos) com saldo atual calculado automaticamente e suporte a arquivamento.
- **Categorias (`/categories`)**: CRUD de categorias personalizadas (nome, tipo, cor e ícone) com criação automática de conta e categorias padrão ao cadastrar um novo usuário.

## Decisões Técnicas & Segurança

- **Valores monetários em centavos (`bigint`)**: evita imprecisões de ponto flutuante no banco e no frontend.
- **Row Level Security (RLS)** habilitado em todas as tabelas (`accounts`, `categories`, `transactions`, `budgets`), com políticas explícitas por operação (`TO authenticated` + `(select auth.uid()) = user_id`), validação de `WITH CHECK` em `UPDATE` e verificação de posse de chaves estrangeiras entre tabelas.
- **Funções trigger isoladas no schema `private`**: `private.set_updated_at()` e `private.handle_new_user()` ficam fora do schema `public` e têm `EXECUTE` revogado de `PUBLIC`, `anon` e `authenticated`.

## Como Configurar e Rodar Localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar o projeto no Supabase

1. Crie um projeto no [Supabase Dashboard](https://supabase.com/dashboard) (ou restaure um projeto existente).
2. Abra o **SQL Editor** e execute o conteúdo de [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) — ou aplique com a CLI do Supabase (`supabase db push`).
3. Em **Authentication → URL Configuration**, adicione `http://localhost:3000/auth/callback` às **Redirect URLs** permitidas.
4. *(Opcional)* Para testes locais rápidos sem confirmação de e-mail obrigatória, você pode desativar **Confirm email** em **Authentication → Providers → Email**.

### 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha com os dados do seu projeto (disponíveis em **Project Settings → API / Connect**):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_sua_chave_aqui
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Nota**: o aplicativo também aceita `NEXT_PUBLIC_SUPABASE_ANON_KEY` caso você utilize a chave legada.

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts Disponíveis

- `npm run dev` — inicia o servidor de desenvolvimento.
- `npm run typecheck` — executa `tsc --noEmit`.
- `npm run lint` — executa o ESLint.
- `npm run build` — gera o build de produção do Next.js.
