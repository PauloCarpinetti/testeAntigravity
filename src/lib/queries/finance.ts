import { createClient } from '@/lib/supabase/server'
import { getLastNMonths, getMonthRange } from '@/lib/format'
import type {
  AccountWithBalance,
  BudgetWithUsage,
  Category,
  TransactionType,
  TransactionWithRelations,
} from '@/types/database'

export async function getAuthenticatedUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function getAccountsWithBalances(
  includeArchived = false
): Promise<AccountWithBalance[]> {
  const supabase = await createClient()

  let accountQuery = supabase
    .from('accounts')
    .select('*')
    .order('is_archived', { ascending: true })
    .order('name', { ascending: true })

  if (!includeArchived) {
    accountQuery = accountQuery.eq('is_archived', false)
  }

  const [{ data: accounts, error: accError }, { data: transactions, error: txError }] =
    await Promise.all([
      accountQuery,
      supabase.from('transactions').select('account_id, type, amount_cents'),
    ])

  if (accError) throw accError
  if (txError) throw txError

  const deltaByAccount = new Map<string, { delta: number; count: number }>()
  for (const tx of transactions ?? []) {
    const entry = deltaByAccount.get(tx.account_id) ?? { delta: 0, count: 0 }
    entry.delta += tx.type === 'income' ? tx.amount_cents : -tx.amount_cents
    entry.count += 1
    deltaByAccount.set(tx.account_id, entry)
  }

  return (accounts ?? []).map((account) => {
    const stats = deltaByAccount.get(account.id) ?? { delta: 0, count: 0 }
    return {
      ...account,
      current_balance_cents: account.initial_balance_cents + stats.delta,
      transaction_count: stats.count,
    }
  })
}

export async function getCategories(type?: TransactionType): Promise<Category[]> {
  const supabase = await createClient()
  let query = supabase
    .from('categories')
    .select('*')
    .order('type', { ascending: true })
    .order('name', { ascending: true })

  if (type) {
    query = query.eq('type', type)
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export interface TransactionFiltersInput {
  year: number
  month: number
  type?: TransactionType | 'all'
  categoryId?: string
  accountId?: string
  search?: string
}

export async function getTransactions(
  filters: TransactionFiltersInput
): Promise<TransactionWithRelations[]> {
  const supabase = await createClient()
  const { start, end } = getMonthRange(filters.year, filters.month)

  let query = supabase
    .from('transactions')
    .select(
      `
      *,
      account:accounts (id, name, color, icon, type),
      category:categories (id, name, color, icon, type)
    `
    )
    .gte('occurred_on', start)
    .lte('occurred_on', end)
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })

  if (filters.type && filters.type !== 'all') {
    query = query.eq('type', filters.type)
  }
  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId)
  }
  if (filters.accountId) {
    query = query.eq('account_id', filters.accountId)
  }
  if (filters.search?.trim()) {
    const safeSearch = filters.search.trim().replace(/[%_]/g, '')
    if (safeSearch) {
      query = query.or(
        `description.ilike.%${safeSearch}%,notes.ilike.%${safeSearch}%`
      )
    }
  }

  const { data, error } = await query
  if (error) throw error

  return (data ?? []) as unknown as TransactionWithRelations[]
}

export async function getBudgetsWithUsage(
  year: number,
  month: number
): Promise<BudgetWithUsage[]> {
  const supabase = await createClient()
  const { start, end } = getMonthRange(year, month)

  const [{ data: budgets, error: budgetError }, { data: expenses, error: txError }] =
    await Promise.all([
      supabase
        .from('budgets')
        .select(
          `
          *,
          category:categories (id, name, color, icon)
        `
        )
        .eq('year', year)
        .eq('month', month)
        .order('created_at', { ascending: true }),
      supabase
        .from('transactions')
        .select('category_id, amount_cents')
        .eq('type', 'expense')
        .gte('occurred_on', start)
        .lte('occurred_on', end),
    ])

  if (budgetError) throw budgetError
  if (txError) throw txError

  const spentByCategory = new Map<string, number>()
  for (const tx of expenses ?? []) {
    if (!tx.category_id) continue
    spentByCategory.set(
      tx.category_id,
      (spentByCategory.get(tx.category_id) ?? 0) + tx.amount_cents
    )
  }

  const list = (budgets ?? []) as unknown as Array<
    Omit<BudgetWithUsage, 'spent_cents' | 'remaining_cents' | 'percentage'>
  >

  return list
    .map((budget) => {
      const spent_cents = spentByCategory.get(budget.category_id) ?? 0
      const remaining_cents = budget.limit_cents - spent_cents
      const percentage =
        budget.limit_cents > 0
          ? Math.round((spent_cents / budget.limit_cents) * 100)
          : 0
      return {
        ...budget,
        spent_cents,
        remaining_cents,
        percentage,
      }
    })
    .sort((a, b) => b.percentage - a.percentage)
}

export interface DashboardData {
  totalBalanceCents: number
  monthlyIncomeCents: number
  monthlyExpenseCents: number
  monthlySavingsCents: number
  expensesByCategory: Array<{
    categoryId: string
    name: string
    color: string
    amountCents: number
  }>
  sixMonthTrend: Array<{
    label: string
    income: number
    expense: number
  }>
  budgets: BudgetWithUsage[]
  recentTransactions: TransactionWithRelations[]
}

export async function getDashboardData(
  year: number,
  month: number
): Promise<DashboardData> {
  const supabase = await createClient()
  const monthsWindow = getLastNMonths(year, month, 6)
  const oldestMonth = monthsWindow[0]
  const newestRange = getMonthRange(year, month)
  const oldestRange = getMonthRange(oldestMonth.year, oldestMonth.month)

  const [accounts, budgets, monthTransactions, sixMonthResult] =
    await Promise.all([
      getAccountsWithBalances(false),
      getBudgetsWithUsage(year, month),
      getTransactions({ year, month }),
      supabase
        .from('transactions')
        .select('type, amount_cents, occurred_on')
        .gte('occurred_on', oldestRange.start)
        .lte('occurred_on', newestRange.end),
    ])

  if (sixMonthResult.error) throw sixMonthResult.error

  const totalBalanceCents = accounts.reduce(
    (sum, acc) => sum + acc.current_balance_cents,
    0
  )

  let monthlyIncomeCents = 0
  let monthlyExpenseCents = 0
  const categoryTotals = new Map<
    string,
    { categoryId: string; name: string; color: string; amountCents: number }
  >()

  for (const tx of monthTransactions) {
    if (tx.type === 'income') {
      monthlyIncomeCents += tx.amount_cents
    } else {
      monthlyExpenseCents += tx.amount_cents
      const key = tx.category?.id ?? 'uncategorized'
      const existing = categoryTotals.get(key)
      if (existing) {
        existing.amountCents += tx.amount_cents
      } else {
        categoryTotals.set(key, {
          categoryId: key,
          name: tx.category?.name ?? 'Sem categoria',
          color: tx.category?.color ?? '#94a3b8',
          amountCents: tx.amount_cents,
        })
      }
    }
  }

  const trendMap = new Map<
    string,
    { label: string; income: number; expense: number }
  >()
  for (const item of monthsWindow) {
    trendMap.set(item.key, {
      label: item.shortLabel,
      income: 0,
      expense: 0,
    })
  }

  for (const tx of sixMonthResult.data ?? []) {
    const key = tx.occurred_on.slice(0, 7)
    const bucket = trendMap.get(key)
    if (!bucket) continue
    if (tx.type === 'income') {
      bucket.income += tx.amount_cents / 100
    } else {
      bucket.expense += tx.amount_cents / 100
    }
  }

  return {
    totalBalanceCents,
    monthlyIncomeCents,
    monthlyExpenseCents,
    monthlySavingsCents: monthlyIncomeCents - monthlyExpenseCents,
    expensesByCategory: Array.from(categoryTotals.values()).sort(
      (a, b) => b.amountCents - a.amountCents
    ),
    sixMonthTrend: Array.from(trendMap.values()),
    budgets,
    recentTransactions: monthTransactions.slice(0, 5),
  }
}
