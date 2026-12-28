'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFirstZodError, transactionSchema } from '@/lib/validators/schemas'
import type { ActionResult } from './accounts'

function revalidateTransactionPaths() {
  revalidatePath('/dashboard')
  revalidatePath('/transactions')
  revalidatePath('/accounts')
  revalidatePath('/budgets')
}

export async function createTransactionAction(
  formData: FormData
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse({
    type: formData.get('type'),
    description: formData.get('description'),
    amount: formData.get('amount'),
    occurredOn: formData.get('occurredOn'),
    accountId: formData.get('accountId'),
    categoryId: formData.get('categoryId') || undefined,
    notes: formData.get('notes') || undefined,
  })

  if (!parsed.success) {
    return { ok: false, error: getFirstZodError(parsed.error) }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase.from('transactions').insert({
    user_id: user.id,
    type: parsed.data.type,
    description: parsed.data.description,
    amount_cents: parsed.data.amount,
    occurred_on: parsed.data.occurredOn,
    account_id: parsed.data.accountId,
    category_id: parsed.data.categoryId,
    notes: parsed.data.notes,
  })

  if (error) {
    if (error.code === '42501') {
      return {
        ok: false,
        error:
          'Verifique se a conta e a categoria escolhidas são válidas e compatíveis com o tipo da transação.',
      }
    }
    return { ok: false, error: 'Não foi possível salvar a transação.' }
  }

  revalidateTransactionPaths()
  return { ok: true, message: 'Transação registrada com sucesso.' }
}

export async function updateTransactionAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse({
    type: formData.get('type'),
    description: formData.get('description'),
    amount: formData.get('amount'),
    occurredOn: formData.get('occurredOn'),
    accountId: formData.get('accountId'),
    categoryId: formData.get('categoryId') || undefined,
    notes: formData.get('notes') || undefined,
  })

  if (!parsed.success) {
    return { ok: false, error: getFirstZodError(parsed.error) }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('transactions')
    .update({
      type: parsed.data.type,
      description: parsed.data.description,
      amount_cents: parsed.data.amount,
      occurred_on: parsed.data.occurredOn,
      account_id: parsed.data.accountId,
      category_id: parsed.data.categoryId,
      notes: parsed.data.notes,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    if (error.code === '42501') {
      return {
        ok: false,
        error:
          'Verifique se a conta e a categoria escolhidas são válidas e compatíveis com o tipo da transação.',
      }
    }
    return { ok: false, error: 'Não foi possível atualizar a transação.' }
  }

  revalidateTransactionPaths()
  return { ok: true, message: 'Transação atualizada com sucesso.' }
}

export async function deleteTransactionAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { ok: false, error: 'Não foi possível excluir a transação.' }
  }

  revalidateTransactionPaths()
  return { ok: true, message: 'Transação excluída com sucesso.' }
}
