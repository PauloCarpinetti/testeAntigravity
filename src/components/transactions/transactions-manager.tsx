'use client'

import { useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeftRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { deleteTransactionAction } from '@/actions/transactions'
import { MonthSelector } from '@/components/layout/month-selector'
import { TransactionFormModal } from '@/components/transactions/transaction-form-modal'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDateBR } from '@/lib/format'
import type {
  AccountWithBalance,
  Category,
  TransactionType,
  TransactionWithRelations,
} from '@/types/database'

interface TransactionsManagerProps {
  year: number
  month: number
  transactions: TransactionWithRelations[]
  accounts: AccountWithBalance[]
  categories: Category[]
  initialFilters: {
    type: TransactionType | 'all'
    categoryId: string
    accountId: string
    search: string
  }
}

export function TransactionsManager({
  year,
  month,
  transactions,
  accounts,
  categories,
  initialFilters,
}: TransactionsManagerProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const toast = useToast()

  const [isPending, startTransition] = useTransition()
  const [searchValue, setSearchValue] = useState(initialFilters.search)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<TransactionWithRelations | null>(null)

  const filteredIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount_cents, 0)
  const filteredExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount_cents, 0)
  const filteredBalance = filteredIncome - filteredExpense

  const hasActiveFilters =
    initialFilters.type !== 'all' ||
    Boolean(initialFilters.categoryId) ||
    Boolean(initialFilters.accountId) ||
    Boolean(initialFilters.search)

  function updateFilterParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('year', String(year))
    params.set('month', String(month))
    if (!value || value === 'all') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateFilterParam('q', searchValue.trim())
  }

  function clearFilters() {
    setSearchValue('')
    router.push(`${pathname}?year=${year}&month=${month}`)
  }

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(tx: TransactionWithRelations) {
    setEditing(tx)
    setModalOpen(true)
  }

  function handleDelete(tx: TransactionWithRelations) {
    if (!window.confirm(`Deseja excluir o lançamento "${tx.description}"?`)) {
      return
    }
    startTransition(async () => {
      const result = await deleteTransactionAction(tx.id)
      if (!result.ok) {
        toast.error(result.error ?? 'Erro ao excluir transação.')
        return
      }
      toast.success(result.message ?? 'Transação excluída.')
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transações
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consulte, filtre e gerencie todas as suas receitas e despesas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector year={year} month={month} />
          <button
            type="button"
            onClick={openCreate}
            disabled={accounts.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Nova transação
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <form onSubmit={handleSearchSubmit} className="md:col-span-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Buscar descrição ou nota..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </form>

          <div className="md:col-span-2">
            <select
              aria-label="Filtrar por tipo"
              value={initialFilters.type}
              onChange={(e) => updateFilterParam('type', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            >
              <option value="all">Todos os tipos</option>
              <option value="income">Receitas</option>
              <option value="expense">Despesas</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar por categoria"
              value={initialFilters.categoryId}
              onChange={(e) => updateFilterParam('category', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            >
              <option value="">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.type === 'income' ? 'Receita' : 'Despesa'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <select
              aria-label="Filtrar por conta"
              value={initialFilters.accountId}
              onChange={(e) => updateFilterParam('account', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            >
              <option value="">Todas as contas</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Limpar filtros"
                className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Resumo dinâmico filtrado */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Receitas ({transactions.filter((t) => t.type === 'income').length})
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-600 tabular-nums">
            + {formatCurrency(filteredIncome)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Despesas ({transactions.filter((t) => t.type === 'expense').length})
          </p>
          <p className="mt-1 text-xl font-bold text-rose-600 tabular-nums">
            - {formatCurrency(filteredExpense)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Saldo filtrado ({transactions.length}{' '}
            {transactions.length === 1 ? 'item' : 'itens'})
          </p>
          <p
            className={`mt-1 text-xl font-bold tabular-nums ${
              filteredBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatCurrency(filteredBalance)}
          </p>
        </div>
      </div>

      {/* Lista de transações */}
      {transactions.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight className="h-6 w-6" />}
          title="Nenhuma transação encontrada"
          description={
            hasActiveFilters
              ? 'Nenhum lançamento corresponde aos filtros aplicados neste mês.'
              : 'Registre sua primeira receita ou despesa deste período.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Limpar filtros
              </button>
            ) : accounts.length > 0 ? (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Nova transação
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col gap-3 px-4 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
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
                    <p className="truncate font-semibold text-slate-900">
                      {tx.description}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span>{formatDateBR(tx.occurred_on)}</span>
                      <span>•</span>
                      <span>{tx.category?.name ?? 'Sem categoria'}</span>
                      <span>•</span>
                      <span>{tx.account?.name ?? 'Conta'}</span>
                    </div>
                    {tx.notes && (
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {tx.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`text-sm font-bold tabular-nums sm:text-base ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}{' '}
                    {formatCurrency(tx.amount_cents)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(tx)}
                      disabled={isPending}
                      aria-label={`Editar ${tx.description}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tx)}
                      disabled={isPending}
                      aria-label={`Excluir ${tx.description}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <TransactionFormModal
          key={editing?.id ?? 'new'}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          editing={editing}
          accounts={accounts}
          categories={categories}
        />
      )}
    </div>
  )
}
