import Link from 'next/link'
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
  Target,
  Wallet,
} from 'lucide-react'
import { DashboardCharts } from '@/components/dashboard/dashboard-charts'
import { QuickTransactionButton } from '@/components/dashboard/quick-transaction-button'
import { MonthSelector } from '@/components/layout/month-selector'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import {
  formatCurrency,
  formatDateBR,
  getMonthName,
  parseMonthYear,
} from '@/lib/format'
import {
  getAccountsWithBalances,
  getCategories,
  getDashboardData,
} from '@/lib/queries/finance'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const params = await searchParams
  const { year, month } = parseMonthYear(params)

  const [dashboard, accounts, categories] = await Promise.all([
    getDashboardData(year, month),
    getAccountsWithBalances(false),
    getCategories(),
  ])

  const savingsRate =
    dashboard.monthlyIncomeCents > 0
      ? Math.round(
          (dashboard.monthlySavingsCents / dashboard.monthlyIncomeCents) * 100
        )
      : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Resumo financeiro de {getMonthName(month)} de {year}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector year={year} month={month} />
          <QuickTransactionButton accounts={accounts} categories={categories} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Saldo Total
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
              dashboard.totalBalanceCents >= 0
                ? 'text-slate-900'
                : 'text-rose-600'
            }`}
          >
            {formatCurrency(dashboard.totalBalanceCents)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Em {accounts.length}{' '}
            {accounts.length === 1 ? 'conta ativa' : 'contas ativas'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Receitas do Mês
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
            {formatCurrency(dashboard.monthlyIncomeCents)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Entradas em {getMonthName(month)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Despesas do Mês
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-rose-600 tabular-nums">
            {formatCurrency(dashboard.monthlyExpenseCents)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Saídas em {getMonthName(month)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Balanço do Mês
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
              dashboard.monthlySavingsCents >= 0
                ? 'text-slate-900'
                : 'text-rose-600'
            }`}
          >
            {formatCurrency(dashboard.monthlySavingsCents)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {savingsRate !== null
              ? `Taxa de economia: ${savingsRate}%`
              : 'Sem receitas registradas no mês'}
          </p>
        </div>
      </div>

      {/* Gráficos */}
      <DashboardCharts
        expensesByCategory={dashboard.expensesByCategory}
        sixMonthTrend={dashboard.sixMonthTrend}
      />

      {/* Metas + Últimas Transações */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Metas do mês */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Metas de orçamento
              </h2>
              <p className="text-xs text-slate-500">
                Alertas visuais acima de 80% e 100% do limite
              </p>
            </div>
            <Link
              href={`/budgets?year=${year}&month=${month}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Gerenciar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {dashboard.budgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-10 text-center">
              <Target className="mb-2 h-6 w-6 text-slate-400" />
              <p className="text-sm font-medium text-slate-600">
                Nenhuma meta cadastrada para este mês
              </p>
              <Link
                href={`/budgets?year=${year}&month=${month}`}
                className="mt-3 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Definir metas
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboard.budgets.map((budget) => {
                const isOver = budget.percentage >= 100
                const isWarning =
                  budget.percentage >= 80 && budget.percentage < 100
                const barColor = isOver
                  ? 'bg-rose-500'
                  : isWarning
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'

                return (
                  <div key={budget.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              budget.category?.color ?? '#64748b',
                          }}
                        />
                        <span className="truncate font-medium text-slate-800">
                          {budget.category?.name ?? 'Categoria'}
                        </span>
                        {(isOver || isWarning) && (
                          <AlertTriangle
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isOver ? 'text-rose-500' : 'text-amber-500'
                            }`}
                          />
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-slate-700 tabular-nums">
                        {formatCurrency(budget.spent_cents)}{' '}
                        <span className="font-normal text-slate-400">
                          / {formatCurrency(budget.limit_cents)} (
                          {budget.percentage}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{
                          width: `${Math.min(budget.percentage, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Últimas 5 transações */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Últimas transações
              </h2>
              <p className="text-xs text-slate-500">
                5 lançamentos mais recentes do período
              </p>
            </div>
            <Link
              href={`/transactions?year=${year}&month=${month}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {dashboard.recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Nenhum lançamento neste mês
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Clique em &ldquo;Nova transação&rdquo; para registrar sua
                primeira movimentação.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboard.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{
                        backgroundColor: tx.category?.color ?? '#64748b',
                      }}
                    >
                      <DynamicIcon
                        name={tx.category?.icon ?? 'tag'}
                        className="h-4 w-4"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {tx.description}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {formatDateBR(tx.occurred_on)} •{' '}
                        {tx.category?.name ?? 'Sem categoria'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-bold tabular-nums ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}{' '}
                    {formatCurrency(tx.amount_cents)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
