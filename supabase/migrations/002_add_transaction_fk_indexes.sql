-- Covering indexes for foreign key delete/restrict checks on public.transactions
create index if not exists transactions_account_id_idx
  on public.transactions (account_id);

create index if not exists transactions_category_id_idx
  on public.transactions (category_id);
