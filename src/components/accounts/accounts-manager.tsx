'use client'

import { useState, useTransition } from 'react'
import {
  Archive,
  ArchiveRestore,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react'
import {
  createAccountAction,
  deleteAccountAction,
  toggleArchiveAccountAction,
  updateAccountAction,
} from '@/actions/accounts'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import {
  ACCOUNT_TYPE_LABELS,
  ACCOUNT_TYPE_OPTIONS,
  COLOR_PALETTE,
  ICON_OPTIONS,
} from '@/lib/constants'
import { centsToInputValue, formatCurrency } from '@/lib/format'
import type { AccountWithBalance } from '@/types/database'

interface AccountsManagerProps {
  accounts: AccountWithBalance[]
}

export function AccountsManager({ accounts }: AccountsManagerProps) {
  const toast = useToast()
  const [isPending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AccountWithBalance | null>(null)
  const [selectedColor, setSelectedColor] = useState<string>(COLOR_PALETTE[0])
  const [selectedIcon, setSelectedIcon] = useState<string>('wallet')
  const [formError, setFormError] = useState<string | null>(null)

  const activeAccounts = accounts.filter((acc) => !acc.is_archived)
  const archivedAccounts = accounts.filter((acc) => acc.is_archived)
  const totalBalance = activeAccounts.reduce(
    (sum, acc) => sum + acc.current_balance_cents,
    0
  )

  function openCreate() {
    setEditing(null)
    setSelectedColor(COLOR_PALETTE[0])
    setSelectedIcon('wallet')
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(account: AccountWithBalance) {
    setEditing(account)
    setSelectedColor(account.color)
    setSelectedIcon(account.icon)
    setFormError(null)
    setModalOpen(true)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set('color', selectedColor)
    formData.set('icon', selectedIcon)
    setFormError(null)

    startTransition(async () => {
      const result = editing
        ? await updateAccountAction(editing.id, formData)
        : await createAccountAction(formData)

      if (!result.ok) {
        setFormError(result.error ?? 'Erro ao salvar conta.')
        return
      }

      toast.success(result.message ?? 'Conta salva.')
      setModalOpen(false)
    })
  }

  function handleToggleArchive(account: AccountWithBalance) {
    startTransition(async () => {
      const result = await toggleArchiveAccountAction(
        account.id,
        !account.is_archived
      )
      if (!result.ok) {
        toast.error(result.error ?? 'Erro ao atualizar conta.')
        return
      }
      toast.success(result.message ?? 'Status atualizado.')
    })
  }

  function handleDelete(account: AccountWithBalance) {
    if (
      !window.confirm(
        `Deseja excluir a conta "${account.name}"? Esta ação não pode ser desfeita.`
      )
    ) {
      return
    }

    startTransition(async () => {
      const result = await deleteAccountAction(account.id)
      if (!result.ok) {
        toast.error(result.error ?? 'Erro ao excluir conta.')
        return
      }
      toast.success(result.message ?? 'Conta excluída.')
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Contas e Carteiras
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Acompanhe o saldo consolidado e individual de cada conta.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Nova conta
        </button>
      </div>

      {/* Saldo Consolidado */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <p className="text-sm font-medium text-slate-500">
          Saldo total em contas ativas ({activeAccounts.length})
        </p>
        <p
          className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${
            totalBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
          }`}
        >
          {formatCurrency(totalBalance)}
        </p>
      </div>

      {activeAccounts.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-6 w-6" />}
          title="Nenhuma conta ativa cadastrada"
          description="Adicione sua conta corrente, carteira ou cartão para começar a registrar transações."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Adicionar primeira conta
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeAccounts.map((account) => (
            <div
              key={account.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-xs"
                      style={{ backgroundColor: account.color }}
                    >
                      <DynamicIcon name={account.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {account.name}
                      </h3>
                      <p className="text-xs font-medium text-slate-500">
                        {ACCOUNT_TYPE_LABELS[account.type]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(account)}
                      disabled={isPending}
                      aria-label={`Editar ${account.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleArchive(account)}
                      disabled={isPending}
                      aria-label={`Arquivar ${account.name}`}
                      title="Arquivar conta"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-amber-600"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(account)}
                      disabled={isPending}
                      aria-label={`Excluir ${account.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-medium text-slate-400">
                    Saldo atual
                  </p>
                  <p
                    className={`mt-0.5 text-2xl font-bold tracking-tight tabular-nums ${
                      account.current_balance_cents >= 0
                        ? 'text-slate-900'
                        : 'text-rose-600'
                    }`}
                  >
                    {formatCurrency(account.current_balance_cents)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Inicial: {formatCurrency(account.initial_balance_cents)}
                </span>
                <span>
                  {account.transaction_count}{' '}
                  {account.transaction_count === 1 ? 'lançamento' : 'lançamentos'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {archivedAccounts.length > 0 && (
        <div className="space-y-3 pt-4">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Contas arquivadas ({archivedAccounts.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {archivedAccounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 px-4 py-3"
              >
                <div className="flex items-center gap-3 opacity-75">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: account.color }}
                  >
                    <DynamicIcon name={account.icon} className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {account.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Saldo: {formatCurrency(account.current_balance_cents)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(account)}
                    disabled={isPending}
                    title="Reativar conta"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-emerald-700"
                  >
                    <ArchiveRestore className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(account)}
                    disabled={isPending}
                    title="Excluir conta"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar conta' : 'Nova conta'}
        description="Configure o nome, tipo e saldo inicial da sua carteira."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </p>
          )}

          <div>
            <label
              htmlFor="account-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nome da conta
            </label>
            <input
              id="account-name"
              name="name"
              type="text"
              required
              maxLength={80}
              defaultValue={editing?.name ?? ''}
              placeholder="Ex.: Nubank, Carteira, Poupança..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="account-type"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tipo
              </label>
              <select
                id="account-type"
                name="type"
                defaultValue={editing?.type ?? 'checking'}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              >
                {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="account-balance"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Saldo inicial (R$)
              </label>
              <input
                id="account-balance"
                name="initialBalance"
                type="text"
                inputMode="decimal"
                defaultValue={
                  editing
                    ? centsToInputValue(editing.initial_balance_cents)
                    : '0,00'
                }
                placeholder="0,00"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Cor
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Selecionar cor ${color}`}
                  className={`h-8 w-8 rounded-full transition ${
                    selectedColor === color
                      ? 'ring-2 ring-slate-900 ring-offset-2'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Ícone
            </span>
            <div className="grid grid-cols-7 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedIcon(opt.value)}
                  title={opt.label}
                  className={`flex h-10 items-center justify-center rounded-xl border transition ${
                    selectedIcon === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <DynamicIcon name={opt.value} className="h-4 w-4" />
                </button>
              ))}
            </div>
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
              {isPending ? 'Salvando...' : editing ? 'Salvar alterações' : 'Criar conta'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
