'use client'

import { useState, useTransition } from 'react'
import { AlertTriangle, Pencil, Plus, Target, Trash2 } from 'lucide-react'
import { deleteBudgetAction, upsertBudgetAction } from '@/actions/budgets'
import { MonthSelector } from '@/components/layout/month-selector'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import {
  centsToInputValue,
  formatCurrency,
  getMonthName,
} from '@/lib/format'
import type { BudgetWithUsage, Category } from '@/types/database'

interface BudgetsManagerProps {
  year: number
  month: number
  budgets: BudgetWithUsage[]
  expenseCategories: Category[]
}

export function BudgetsManager({
  year,
  month,
  budgets,
  expenseCategories,
}: BudgetsManagerProps) {
  const toast = useToast()
  const [isPending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<BudgetWithUsage | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const totalLimit = budgets.reduce((sum, b) => sum + b.limit_cents, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent_cents, 0)
  const totalRemaining = totalLimit - totalSpent

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(budget: BudgetWithUsage) {
    setEditing(budget)
    setFormError(null)
    setModalOpen(true)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set('year', String(year))
    formData.set('month', String(month))
    if (editing) {
      formData.set('categoryId', editing.category_id)
    }
    setFormError(null)

    startTransition(async () => {
      const result = await upsertBudgetAction(formData)
      if (!result.ok) {
        setFormError(result.error ?? 'Erro ao salvar meta.')
        return
      }
      toast.success(result.message ?? 'Meta salva.')
      setModalOpen(false)
    })
  }

  function handleDelete(budget: BudgetWithUsage) {
    if (
      !window.confirm(
        `Deseja remover a meta de "${budget.category?.name ?? 'categoria'}" para ${getMonthName(month)}/${year}?`
      )
    ) {
      return
    }

    startTransition(async () => {
      const result = await deleteBudgetAction(budget.id)
      if (!result.ok) {
        toast.error(result.error ?? 'Erro ao remover meta.')
        return
      }
      toast.success(result.message ?? 'Meta removida.')
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Orçamentos Mensais
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Defina limites por categoria de despesa e monitore o consumo em
            tempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector year={year} month={month} />
          <button
            type="button"
            onClick={openCreate}
            disabled={expenseCategories.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Definir meta
          </button>
        </div>
      </div>

      {budgets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total orçado</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(totalLimit)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Total gasto (categorias com meta)
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(totalSpent)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              {totalRemaining >= 0 ? 'Disponível' : 'Excedido'}
            </p>
            <p
              className={`mt-1.5 text-2xl font-bold tabular-nums ${
                totalRemaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {formatCurrency(Math.abs(totalRemaining))}
            </p>
          </div>
        </div>
      )}

      {budgets.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" />}
          title={`Nenhuma meta definida para ${getMonthName(month)} ${year}`}
          description="Estabeleça limites mensais para suas principais categorias de despesa e receba alertas visuais ao se aproximar do teto."
          action={
            expenseCategories.length > 0 ? (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Criar primeira meta
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {budgets.map((budget) => {
            const isOver = budget.percentage >= 100
            const isWarning = budget.percentage >= 80 && budget.percentage < 100
            const barColor = isOver
              ? 'bg-rose-500'
              : isWarning
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            const badgeStyle = isOver
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : isWarning
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'

            return (
              <div
                key={budget.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                      style={{
                        backgroundColor: budget.category?.color ?? '#64748b',
                      }}
                    >
                      <DynamicIcon
                        name={budget.category?.icon ?? 'tag'}
                        className="h-5 w-5"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {budget.category?.name ?? 'Categoria removida'}
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatCurrency(budget.spent_cents)} de{' '}
                        {formatCurrency(budget.limit_cents)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${badgeStyle}`}
                    >
                      {(isOver || isWarning) && (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {budget.percentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => openEdit(budget)}
                      disabled={isPending}
                      aria-label="Editar meta"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(budget)}
                      disabled={isPending}
                      aria-label="Remover meta"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  {isOver ? (
                    <span className="font-medium text-rose-600 tabular-nums">
                      Excedido em {formatCurrency(Math.abs(budget.remaining_cents))}
                    </span>
                  ) : isWarning ? (
                    <span className="font-medium text-amber-700 tabular-nums">
                      Atenção: restam {formatCurrency(budget.remaining_cents)}
                    </span>
                  ) : (
                    <span className="text-slate-500 tabular-nums">
                      Restam {formatCurrency(budget.remaining_cents)}
                    </span>
                  )}
                  <span className="text-slate-400">
                    {getMonthName(month)}/{year}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar meta mensal' : 'Definir meta mensal'}
        description={`Limite de despesa para ${getMonthName(month)} de ${year}.`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </p>
          )}

          <div>
            <label
              htmlFor="budget-category"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Categoria de despesa
            </label>
            <select
              id="budget-category"
              name="categoryId"
              required
              disabled={Boolean(editing)}
              defaultValue={editing?.category_id ?? expenseCategories[0]?.id ?? ''}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-100"
            >
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Limite mensal (R$)
            </label>
            <input
              id="budget-limit"
              name="limit"
              type="text"
              inputMode="decimal"
              required
              defaultValue={
                editing ? centsToInputValue(editing.limit_cents) : ''
              }
              placeholder="Ex.: 1.200,00"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isPending ? 'Salvando...' : 'Salvar meta'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
