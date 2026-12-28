'use client'

import { useState, useTransition } from 'react'
import {
  createTransactionAction,
  updateTransactionAction,
} from '@/actions/transactions'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { centsToInputValue, getTodayISODate } from '@/lib/format'
import type {
  AccountWithBalance,
  Category,
  TransactionType,
  TransactionWithRelations,
} from '@/types/database'

interface TransactionFormModalProps {
  open: boolean
  onClose: () => void
  editing: TransactionWithRelations | null
  accounts: AccountWithBalance[]
  categories: Category[]
}

export function TransactionFormModal({
  open,
  onClose,
  editing,
  accounts,
  categories,
}: TransactionFormModalProps) {
  const toast = useToast()
  const [isPending, startTransition] = useTransition()
  const [type, setType] = useState<TransactionType>(editing?.type ?? 'expense')
  const [categoryId, setCategoryId] = useState<string>(
    editing?.category_id ?? ''
  )
  const [formError, setFormError] = useState<string | null>(null)

  const filteredCategories = categories.filter((cat) => cat.type === type)

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType)
    const stillValid = categories.some(
      (cat) => cat.id === categoryId && cat.type === nextType
    )
    if (!stillValid) {
      setCategoryId('')
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set('type', type)
    formData.set('categoryId', categoryId)
    setFormError(null)

    startTransition(async () => {
      const result = editing
        ? await updateTransactionAction(editing.id, formData)
        : await createTransactionAction(formData)

      if (!result.ok) {
        setFormError(result.error ?? 'Erro ao salvar transação.')
        return
      }

      toast.success(result.message ?? 'Transação salva.')
      onClose()
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Editar transação' : 'Nova transação'}
      description="Registre uma entrada ou saída vinculada à sua conta."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {formError}
          </p>
        )}

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Tipo de lançamento
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                type === 'expense'
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                type === 'income'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Receita
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-description"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Descrição
          </label>
          <input
            id="tx-description"
            name="description"
            type="text"
            required
            maxLength={160}
            defaultValue={editing?.description ?? ''}
            placeholder="Ex.: Supermercado, Aluguel, Salário mensal..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Valor (R$)
            </label>
            <input
              id="tx-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              required
              defaultValue={
                editing ? centsToInputValue(editing.amount_cents) : ''
              }
              placeholder="0,00"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Data
            </label>
            <input
              id="tx-date"
              name="occurredOn"
              type="date"
              required
              defaultValue={editing?.occurred_on ?? getTodayISODate()}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-account"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Conta / Carteira
            </label>
            <select
              id="tx-account"
              name="accountId"
              required
              defaultValue={editing?.account_id ?? accounts[0]?.id ?? ''}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Categoria
            </label>
            <select
              id="tx-category"
              name="categoryId"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Sem categoria</option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-notes"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Observações (opcional)
          </label>
          <textarea
            id="tx-notes"
            name="notes"
            rows={2}
            maxLength={500}
            defaultValue={editing?.notes ?? ''}
            placeholder="Detalhes adicionais sobre este lançamento..."
            className="w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending || accounts.length === 0}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {isPending
              ? 'Salvando...'
              : editing
                ? 'Salvar alterações'
                : 'Registrar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
