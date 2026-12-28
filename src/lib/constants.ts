import type { AccountType, TransactionType } from '@/types/database'

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: 'Conta Corrente',
  credit_card: 'Cartão de Crédito',
  cash: 'Dinheiro',
  savings: 'Poupança',
  investment: 'Investimentos',
}

export const ACCOUNT_TYPE_OPTIONS: Array<{ value: AccountType; label: string }> =
  [
    { value: 'checking', label: 'Conta Corrente' },
    { value: 'credit_card', label: 'Cartão de Crédito' },
    { value: 'cash', label: 'Dinheiro' },
    { value: 'savings', label: 'Poupança' },
    { value: 'investment', label: 'Investimentos' },
  ]

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Receita',
  expense: 'Despesa',
}

export const COLOR_PALETTE = [
  '#0f766e',
  '#10b981',
  '#0ea5e9',
  '#2563eb',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#14b8a6',
  '#64748b',
] as const

export const ICON_OPTIONS = [
  { value: 'wallet', label: 'Carteira' },
  { value: 'landmark', label: 'Banco' },
  { value: 'credit-card', label: 'Cartão' },
  { value: 'banknote', label: 'Dinheiro' },
  { value: 'piggy-bank', label: 'Poupança' },
  { value: 'trending-up', label: 'Investimentos' },
  { value: 'briefcase', label: 'Salário' },
  { value: 'laptop', label: 'Freelance' },
  { value: 'utensils', label: 'Alimentação' },
  { value: 'home', label: 'Moradia' },
  { value: 'car', label: 'Transporte' },
  { value: 'heart-pulse', label: 'Saúde' },
  { value: 'gamepad-2', label: 'Lazer' },
  { value: 'graduation-cap', label: 'Educação' },
  { value: 'repeat', label: 'Assinaturas' },
  { value: 'shopping-bag', label: 'Compras' },
  { value: 'zap', label: 'Contas' },
  { value: 'plane', label: 'Viagem' },
  { value: 'gift', label: 'Presentes' },
  { value: 'plus-circle', label: 'Entrada' },
  { value: 'tag', label: 'Geral' },
] as const
