---
name: nova-migration
description: >-
  Use esta skill quando precisar criar, alterar ou aplicar alterações de schema
  SQL (tabelas, colunas, índices, triggers ou políticas RLS) no banco Supabase
  do projeto testeAntigravity.
---

# Fluxo: Nova Migration no Supabase

## 1. Inspecionar o Estado Atual
- Liste as migrations existentes em `supabase/migrations/` para definir o próximo número sequencial (`003_...sql`, `004_...sql`, etc.).
- Use `list_tables` do MCP `supabase_mcp` no projeto `testeAntigravity` (`eyqoibrfxmfcuuahpucn`) para confirmar o schema atual antes de escrever SQL.

## 2. Escrever o Arquivo SQL
Crie `supabase/migrations/<NNN>_<nome_em_snake_case>.sql` respeitando:
- Valores monetários em centavos (`bigint`), nunca `float`/`double`.
- RLS habilitado (`ENABLE ROW LEVEL SECURITY`) com políticas `TO authenticated` usando `(select auth.uid()) = user_id` e `WITH CHECK` em `UPDATE`.
- Índices em todas as colunas de filtro RLS (`user_id`) e em todas as chaves estrangeiras.
- Funções internas/triggers no schema `private` com `SET search_path = ''` e `REVOKE EXECUTE` de `PUBLIC`, `anon`, `authenticated`.

## 3. Aplicar e Auditar
1. Aplique a migration no projeto remoto com `apply_migration` (MCP `supabase_mcp`).
2. Rode `get_issues` (`type: "all"`, `severity: "info"`) para confirmar **0 alertas de segurança**, **0 alertas de saúde** e **0 chaves estrangeiras sem índice**.
3. Atualize `src/types/database.ts` (ou use `generate_typescript_types`) para manter o TypeScript sincronizado.
4. Valide com `npx tsc --noEmit`.
