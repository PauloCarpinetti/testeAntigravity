-- ============================================================================
-- 001_initial_schema.sql
-- Aplicacao de Orcamento Pessoal (Next.js App Router + Supabase)
-- Padrao monetario: centavos em BIGINT (evita erros de ponto flutuante)
-- ============================================================================

-- Schema privado para funcoes internas/triggers (nao exposto na Data API)
create schema if not exists private;

-- ----------------------------------------------------------------------------
-- Funcao utilitaria para atualizar updated_at automaticamente
-- ----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. Contas / Carteiras (public.accounts)
-- ----------------------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  type text not null check (type in ('checking', 'credit_card', 'cash', 'savings', 'investment')),
  initial_balance_cents bigint not null default 0,
  color text not null default '#0f766e' check (color ~ '^#[0-9a-fA-F]{6}$'),
  icon text not null default 'wallet' check (char_length(trim(icon)) between 1 and 40),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists accounts_user_id_idx
  on public.accounts (user_id);

create trigger accounts_set_updated_at
  before update on public.accounts
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Categorias (public.categories)
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  type text not null check (type in ('income', 'expense')),
  color text not null default '#2563eb' check (color ~ '^#[0-9a-fA-F]{6}$'),
  icon text not null default 'tag' check (char_length(trim(icon)) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_user_id_type_idx
  on public.categories (user_id, type);

create unique index if not exists categories_user_type_lower_name_uidx
  on public.categories (user_id, type, lower(trim(name)));

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Transacoes (public.transactions)
-- ----------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount_cents bigint not null check (amount_cents > 0),
  description text not null check (char_length(trim(description)) between 1 and 160),
  notes text check (notes is null or char_length(notes) <= 500),
  occurred_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, occurred_on desc, created_at desc);

create index if not exists transactions_user_category_date_idx
  on public.transactions (user_id, category_id, occurred_on desc);

create index if not exists transactions_user_account_idx
  on public.transactions (user_id, account_id);

create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Orcamentos / Limites Mensais (public.budgets)
-- ----------------------------------------------------------------------------
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  year smallint not null check (year between 2000 and 2100),
  month smallint not null check (month between 1 and 12),
  limit_cents bigint not null check (limit_cents > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budgets_user_category_period_unique unique (user_id, category_id, year, month)
);

create index if not exists budgets_user_period_idx
  on public.budgets (user_id, year, month);

create index if not exists budgets_category_id_idx
  on public.budgets (category_id);

create trigger budgets_set_updated_at
  before update on public.budgets
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Permissoes de Data API (apenas role authenticated; anon sem acesso)
-- ----------------------------------------------------------------------------
revoke all on public.accounts, public.categories, public.transactions, public.budgets from anon;
grant select, insert, update, delete
  on public.accounts, public.categories, public.transactions, public.budgets
  to authenticated;

-- ----------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

-- Accounts policies
create policy "accounts_select_own"
  on public.accounts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "accounts_insert_own"
  on public.accounts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "accounts_update_own"
  on public.accounts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "accounts_delete_own"
  on public.accounts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Categories policies
create policy "categories_select_own"
  on public.categories for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "categories_insert_own"
  on public.categories for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "categories_update_own"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "categories_delete_own"
  on public.categories for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Transactions policies (valida posse de user_id, account_id e category_id)
create policy "transactions_select_own"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "transactions_insert_own"
  on public.transactions for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.accounts a
      where a.id = account_id
        and a.user_id = (select auth.uid())
    )
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = category_id
          and c.user_id = (select auth.uid())
          and c.type = transactions.type
      )
    )
  );

create policy "transactions_update_own"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.accounts a
      where a.id = account_id
        and a.user_id = (select auth.uid())
    )
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = category_id
          and c.user_id = (select auth.uid())
          and c.type = transactions.type
      )
    )
  );

create policy "transactions_delete_own"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Budgets policies (valida posse e garante que a categoria e de despesa)
create policy "budgets_select_own"
  on public.budgets for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "budgets_insert_own"
  on public.budgets for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.categories c
      where c.id = category_id
        and c.user_id = (select auth.uid())
        and c.type = 'expense'
    )
  );

create policy "budgets_update_own"
  on public.budgets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.categories c
      where c.id = category_id
        and c.user_id = (select auth.uid())
        and c.type = 'expense'
    )
  );

create policy "budgets_delete_own"
  on public.budgets for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 7. Seed automatico ao cadastrar novo usuario (conta + categorias padrao)
-- ----------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.accounts (user_id, name, type, initial_balance_cents, color, icon)
  values (new.id, 'Conta Principal', 'checking', 0, '#0f766e', 'landmark');

  insert into public.categories (user_id, name, type, color, icon)
  values
    -- Receitas
    (new.id, 'Salário', 'income', '#10b981', 'briefcase'),
    (new.id, 'Freelance', 'income', '#14b8a6', 'laptop'),
    (new.id, 'Investimentos', 'income', '#0ea5e9', 'trending-up'),
    (new.id, 'Outras Receitas', 'income', '#22c55e', 'plus-circle'),
    -- Despesas
    (new.id, 'Alimentação', 'expense', '#f97316', 'utensils'),
    (new.id, 'Moradia', 'expense', '#6366f1', 'home'),
    (new.id, 'Transporte', 'expense', '#eab308', 'car'),
    (new.id, 'Saúde', 'expense', '#ef4444', 'heart-pulse'),
    (new.id, 'Lazer', 'expense', '#ec4899', 'gamepad-2'),
    (new.id, 'Educação', 'expense', '#8b5cf6', 'graduation-cap'),
    (new.id, 'Assinaturas', 'expense', '#06b6d4', 'repeat'),
    (new.id, 'Outras Despesas', 'expense', '#64748b', 'tag')
  on conflict do nothing;

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated, service_role;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
