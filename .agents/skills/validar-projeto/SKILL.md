---
name: validar-projeto
description: >-
  Use esta skill quando o usuário pedir para validar, auditar ou checar a saúde
  do projeto FinFlow antes de um commit ou deploy (TypeScript, ESLint, Next.js
  build e advisors do Supabase).
---

# Fluxo: Validação Completa do Projeto

Execute as verificações abaixo e reporte um resumo objetivo de cada etapa:

1. **Tipagem TypeScript**:
   ```powershell
   npx tsc --noEmit
   ```
2. **Lint (ESLint)**:
   ```powershell
   npm run lint
   ```
3. **Build de Produção (Next.js)**:
   ```powershell
   npm run build
   ```
4. **Advisors do Supabase** (via MCP `supabase_mcp`, projeto `eyqoibrfxmfcuuahpucn`):
   - Chame `get_issues` com `type: "all"` e `severity: "warning"`.
   - Verifique se há alertas de segurança, performance ou saúde.
5. **Resumo**:
   - Se tudo passar, confirme que o projeto está pronto para commit/deploy.
   - Se algum passo falhar, liste exatamente os erros encontrados e proponha (ou aplique) a correção.
