'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { accountSchema, getFirstZodError } from '@/lib/validators/schemas'

export interface ActionResult {
  ok: boolean
  error?: string
  message?: string
}

function revalidateFinancePaths() {
  revalidatePath('/dashboard')
  revalidatePath('/accounts')
  revalidatePath('/transactions')
}

export async function createAccountAction(
  formData: FormData
): Promise<ActionResult> {
  const parsed = accountSchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    initialBalance: formData.get('initialBalance') ?? '0',
    color: formData.get('color') || '#0f766e',
    icon: formData.get('icon') || 'wallet',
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

  const { error } = await supabase.from('accounts').insert({
    user_id: user.id,
    name: parsed.data.name,
    type: parsed.data.type,
    initial_balance_cents: parsed.data.initialBalance,
    color: parsed.data.color,
    icon: parsed.data.icon,
  })

  if (error) {
    return { ok: false, error: 'Não foi possível criar a conta.' }
  }

  revalidateFinancePaths()
  return { ok: true, message: 'Conta criada com sucesso.' }
}

export async function updateAccountAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const parsed = accountSchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    initialBalance: formData.get('initialBalance') ?? '0',
    color: formData.get('color') || '#0f766e',
    icon: formData.get('icon') || 'wallet',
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
    .from('accounts')
    .update({
      name: parsed.data.name,
      type: parsed.data.type,
      initial_balance_cents: parsed.data.initialBalance,
      color: parsed.data.color,
      icon: parsed.data.icon,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { ok: false, error: 'Não foi possível atualizar a conta.' }
  }

  revalidateFinancePaths()
  return { ok: true, message: 'Conta atualizada com sucesso.' }
}

export async function toggleArchiveAccountAction(
  id: string,
  isArchived: boolean
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('accounts')
    .update({ is_archived: isArchived })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { ok: false, error: 'Não foi possível alterar o status da conta.' }
  }

  revalidateFinancePaths()
  return {
    ok: true,
    message: isArchived ? 'Conta arquivada.' : 'Conta reativada.',
  }
}

export async function deleteAccountAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('accounts')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    if (error.code === '23503') {
      return {
        ok: false,
        error:
          'Esta conta possui transações vinculadas. Arquive a conta ou remova as transações antes de excluí-la.',
      }
    }
    return { ok: false, error: 'Não foi possível excluir a conta.' }
  }

  revalidateFinancePaths()
  return { ok: true, message: 'Conta excluída com sucesso.' }
}
