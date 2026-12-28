import { z } from 'zod'
import { parseCurrencyToCents } from '@/lib/format'

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida. Use um código hexadecimal.')

const iconSchema = z
  .string()
  .trim()
  .min(1, 'Escolha um ícone.')
  .max(40, 'Nome do ícone muito longo.')

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
})

export const registerSchema = z
  .object({
    email: z.string().trim().email('Informe um e-mail válido.'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
    confirmPassword: z.string().min(6, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  })

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome da conta.')
    .max(80, 'O nome deve ter no máximo 80 caracteres.'),
  type: z.enum(['checking', 'credit_card', 'cash', 'savings', 'investment'], {
    error: 'Selecione um tipo de conta válido.',
  }),
  initialBalance: z
    .string()
    .transform((value, ctx) => {
      const cents = parseCurrencyToCents(value || '0')
      if (cents === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Informe um saldo inicial válido (ex.: 1.500,00).',
        })
        return z.NEVER
      }
      return cents
    }),
  color: hexColorSchema.default('#0f766e'),
  icon: iconSchema.default('wallet'),
})

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome da categoria.')
    .max(60, 'O nome deve ter no máximo 60 caracteres.'),
  type: z.enum(['income', 'expense'], {
    error: 'Selecione o tipo da categoria.',
  }),
  color: hexColorSchema.default('#2563eb'),
  icon: iconSchema.default('tag'),
})

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense'], {
    error: 'Selecione se é receita ou despesa.',
  }),
  description: z
    .string()
    .trim()
    .min(1, 'Informe uma descrição.')
    .max(160, 'A descrição deve ter no máximo 160 caracteres.'),
  amount: z.string().transform((value, ctx) => {
    const cents = parseCurrencyToCents(value)
    if (cents === null || cents <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Informe um valor maior que zero.',
      })
      return z.NEVER
    }
    return cents
  }),
  occurredOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe uma data válida.'),
  accountId: z.string().uuid('Selecione uma conta válida.'),
  categoryId: z
    .string()
    .optional()
    .transform((val) => (val && val.trim() ? val.trim() : null))
    .refine((val) => val === null || z.string().uuid().safeParse(val).success, {
      message: 'Categoria inválida.',
    }),
  notes: z
    .string()
    .max(500, 'As observações devem ter no máximo 500 caracteres.')
    .optional()
    .transform((val) => (val && val.trim() ? val.trim() : null)),
})

export const budgetSchema = z.object({
  categoryId: z.string().uuid('Selecione uma categoria de despesa.'),
  year: z.coerce
    .number()
    .int()
    .min(2000, 'Ano inválido.')
    .max(2100, 'Ano inválido.'),
  month: z.coerce
    .number()
    .int()
    .min(1, 'Mês inválido.')
    .max(12, 'Mês inválido.'),
  limit: z.string().transform((value, ctx) => {
    const cents = parseCurrencyToCents(value)
    if (cents === null || cents <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Informe um limite maior que zero.',
      })
      return z.NEVER
    }
    return cents
  }),
})

export function getFirstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Dados inválidos. Verifique os campos.'
}
