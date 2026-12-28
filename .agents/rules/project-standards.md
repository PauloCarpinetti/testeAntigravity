---
trigger: always_on
description: Padrões técnicos, convenções de arquitetura e regras de qualidade do projeto FinFlow (Next.js 16 + Supabase).
---

# Regras do Projeto FinFlow

## Stack e Arquitetura
- **Next.js 16 (App Router)** com TypeScript em modo `strict`.
- Use `src/proxy.ts` (não `middleware.ts`) para atualização de sessão do `@supabase/ssr` e proteção de rotas.
- Prefira **Server Components** para leitura de dados (`src/lib/queries/`) e **Server Actions** (`src/actions/`) para mutações. Use `'use client'` apenas onde houver interatividade (formulários, modais, filtros, gráficos).
- Valide todos os inputs de Server Actions com **Zod v4** (`src/lib/validators/schemas.ts`), usando `parsed.error.issues[0]?.message` para retornar mensagens claras em português.

## Domínio Financeiro e UI
- **Valores monetários**: sempre armazene e calcule em **centavos inteiros (`bigint`)**. Converta para `R$` somente na camada de apresentação usando `formatCurrency` e `parseCurrencyToCents` em `src/lib/format.ts`.
- **Idioma e formatação**: toda a interface, mensagens de erro e validações devem estar em **português (pt-BR)**, moeda **BRL (`R$`)** e datas `dd/MM/yyyy`. Use a classe `tabular-nums` para valores numéricos.
- **Estados de UI**: nunca deixe dados mockados em telas finais; exiba estados vazios amigáveis com botão de ação e feedback via `useToast()` ou alertas inline.

## Verificação Obrigatória
- Antes de concluir qualquer alteração de código, execute `npx tsc --noEmit`, `npm run lint` e `npm run build` e corrija todos os erros.
