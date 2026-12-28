import { TransactionsManager } from '@/components/transactions/transactions-manager'
import { parseMonthYear } from '@/lib/format'
import {
  getAccountsWithBalances,
  getCategories,
  getTransactions,
} from '@/lib/queries/finance'
import type { TransactionType } from '@/types/database'

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string
    year?: string
    type?: string
    category?: string
    account?: string
    q?: string
  }>
}) {
  const params = await searchParams
  const { year, month } = parseMonthYear(params)

  const typeFilter: TransactionType | 'all' =
    params.type === 'income' || params.type === 'expense' ? params.type : 'all'
  const categoryId = params.category ?? ''
  const accountId = params.account ?? ''
  const search = params.q ?? ''

  const [transactions, accounts, categories] = await Promise.all([
    getTransactions({
      year,
      month,
      type: typeFilter,
      categoryId: categoryId || undefined,
      accountId: accountId || undefined,
      search: search || undefined,
    }),
    getAccountsWithBalances(false),
    getCategories(),
  ])

  return (
    <TransactionsManager
      year={year}
      month={month}
      transactions={transactions}
      accounts={accounts}
      categories={categories}
      initialFilters={{
        type: typeFilter,
        categoryId,
        accountId,
        search,
      }}
    />
  )
}
