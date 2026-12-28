---
trigger: model_decision
description: Ative sempre que trabalhar com Supabase, banco Postgres, SQL, migrations, tabelas, índices, triggers, políticas RLS, autenticação, chaves/variáveis de ambiente (NEXT_PUBLIC_*, service_role), queries ou Server Actions que acessem dados.
---

# Regras de Segurança e Banco (Supabase)

## Row Level Security (RLS)
- Toda tabela no schema `public` **deve** ter `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.
- Crie políticas explícitas separadas (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) usando `TO authenticated` (nunca use `auth.role()`, que é obsoleto).
- Sempre envolva `auth.uid()` em subselect: `(select auth.uid()) = user_id` para otimização de plano no Postgres.
- Políticas de `UPDATE` **devem** declarar tanto `USING` quanto `WITH CHECK` com `(select auth.uid()) = user_id`.
- Valide posse de chaves estrangeiras (`account_id`, `category_id`) nas políticas de `INSERT`/`UPDATE` para impedir referências cross-tenant (IDOR).
- Revogue permissões de `anon` nas tabelas de dados financeiros (`REVOKE ALL ... FROM anon`).

## Chaves, Triggers e Índices
- Nunca exponha `service_role` ou chaves secretas em variáveis `NEXT_PUBLIC_*` ou código cliente. Use apenas `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` via `.env.local` (nunca commite `.env.local`).
- Funções de trigger (`set_updated_at`, `handle_new_user`) devem ficar no schema `private` com `SET search_path = ''` e `EXECUTE` revogado de `PUBLIC`, `anon` e `authenticated`.
- Toda coluna usada em RLS (`user_id`) e toda chave estrangeira (`account_id`, `category_id`) deve possuir índice de cobertura.
- Após qualquer alteração DDL no Supabase, execute `get_issues` (advisors de segurança, performance e saúde) e corrija todos os alertas críticos ou de segurança.
