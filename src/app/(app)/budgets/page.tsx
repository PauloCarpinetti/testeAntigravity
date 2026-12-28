import { BudgetsManager } from '@/components/budgets/budgets-manager'
import { parseMonthYear } from '@/lib/format'
import { getBudgetsWithUsage, getCategories } from '@/lib/queries/finance'

export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const params = await searchParams
  const { year, month } = parseMonthYear(params)

  const [budgets, expenseCategories] = await Promise.all([
    getBudgetsWithUsage(year, month),
    getCategories('expense'),
  ])

  return (
    <BudgetsManager
      year={year}
      month={month}
      budgets={budgets}
      expenseCategories={expenseCategories}
    />
  )
}
