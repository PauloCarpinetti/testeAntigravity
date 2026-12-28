---
name: nova-funcionalidade
description: >-
  Use esta skill quando o usuário pedir para implementar uma nova funcionalidade
  ou módulo completo no FinFlow (Next.js 16 + Supabase), garantindo alinhamento
  entre banco de dados, validação Zod, Server Actions, UI em pt-BR e build.
---

# Fluxo: Nova Funcionalidade no FinFlow

Siga estas etapas em ordem ao adicionar qualquer nova feature:

## 1. Planejamento Rápido
- Verifique quais tabelas, queries (`src/lib/queries/`), actions (`src/actions/`), schemas Zod (`src/lib/validators/schemas.ts`) e rotas (`src/app/(app)/`) serão afetados.
- Se envolver mudança no banco, siga também os critérios da skill `nova-migration`.

## 2. Camada de Dados e Validação
1. Atualize os tipos em `src/types/database.ts`.
2. Adicione ou ajuste o schema Zod em `src/lib/validators/schemas.ts` (lembre-se de converter valores monetários para centavos inteiros).
3. Implemente as consultas server-side em `src/lib/queries/finance.ts` e as mutações em `src/actions/*.ts`, validando `supabase.auth.getUser()` e chamando `revalidatePath` nas rotas impactadas.

## 3. Interface do Usuário
- Crie ou atualize a página Server Component em `src/app/(app)/...` e os componentes interativos em `src/components/...`.
- Mantenha consistência visual (Tailwind CSS, paleta `slate`/`emerald`/`rose`/`amber`, `lucide-react`, `tabular-nums`, textos em pt-BR, layout mobile-first e estados vazios).
- Dê feedback visual claro de sucesso e erro com `useToast()`.

## 4. Verificação Final
1. Execute `npx tsc --noEmit`.
2. Execute `npm run lint`.
3. Execute `npm run build`.
4. Se houve alteração no Supabase, valide com `get_issues` via MCP.
