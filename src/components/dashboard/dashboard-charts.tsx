'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react'
import { formatCurrency } from '@/lib/format'

interface DashboardChartsProps {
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
}

function formatBRLFromReais(value: number) {
  return formatCurrency(Math.round(value * 100))
}

export function DashboardCharts({
  expensesByCategory,
  sixMonthTrend,
}: DashboardChartsProps) {
  const totalExpenses = expensesByCategory.reduce(
    (sum, item) => sum + item.amountCents,
    0
  )

  const pieData = expensesByCategory.map((item) => ({
    name: item.name,
    value: item.amountCents / 100,
    amountCents: item.amountCents,
    color: item.color,
    share:
      totalExpenses > 0
        ? Math.round((item.amountCents / totalExpenses) * 100)
        : 0,
  }))

  const hasTrendData = sixMonthTrend.some(
    (item) => item.income > 0 || item.expense > 0
  )

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Gráfico de Despesas por Categoria */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Despesas por categoria
            </h2>
            <p className="text-xs text-slate-500">
              Distribuição dos gastos no mês selecionado
            </p>
          </div>
          <PieChartIcon className="h-5 w-5 text-slate-400" />
        </div>

        {pieData.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-slate-50 text-center">
            <p className="text-sm font-medium text-slate-600">
              Nenhuma despesa registrada neste mês
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Adicione despesas para visualizar a proporção por categoria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={2}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) =>
                      formatBRLFromReais(Number(value ?? 0))
                    }
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
              {pieData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-slate-700">
                      {item.name}
                    </span>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(item.amountCents)}
                    </span>
                    <span className="ml-1.5 text-slate-400">
                      ({item.share}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Gráfico de Evolução 6 Meses */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Receitas vs. Despesas (6 meses)
            </h2>
            <p className="text-xs text-slate-500">
              Comparativo mensal até o período selecionado
            </p>
          </div>
          <BarChart3 className="h-5 w-5 text-slate-400" />
        </div>

        {!hasTrendData ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-slate-50 text-center">
            <p className="text-sm font-medium text-slate-600">
              Sem movimentações nos últimos 6 meses
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Os lançamentos registrados aparecerão automaticamente aqui.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sixMonthTrend}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `R$${(v / 1000).toFixed(0)}k` : `R$${v}`
                  }
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatBRLFromReais(Number(value ?? 0)),
                    name === 'income' ? 'Receitas' : 'Despesas',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="income"
                  name="income"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="expense"
                  name="expense"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  )
}
