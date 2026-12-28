'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { TransactionFormModal } from '@/components/transactions/transaction-form-modal'
import type { AccountWithBalance, Category } from '@/types/database'

interface QuickTransactionButtonProps {
  accounts: AccountWithBalance[]
  categories: Category[]
}

export function QuickTransactionButton({
  accounts,
  categories,
}: QuickTransactionButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={accounts.length === 0}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-4 w-4" />
        Nova transação
      </button>

      {open && (
        <TransactionFormModal
          open={open}
          onClose={() => setOpen(false)}
          editing={null}
          accounts={accounts}
          categories={categories}
        />
      )}
    </>
  )
}
