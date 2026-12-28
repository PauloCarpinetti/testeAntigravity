'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { budgetSchema, getFirstZodError } from '@/lib/validators/schemas'
import type { ActionResult } from './accounts'

function revalidateBudgetPaths() {
  revalidatePath('/dashboard')
  revalidatePath('/budgets')
}

export async function upsertBudgetAction(
  formData: FormData
): Promise<ActionResult> {
  const parsed = budgetSchema.safeParse({
    categoryId: formData.get('categoryId'),
    year: formData.get('year'),
    month: formData.get('month'),
    limit: formData.get('limit'),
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

  const { error } = await supabase.from('budgets').upsert(
    {
      user_id: user.id,
      category_id: parsed.data.categoryId,
      year: parsed.data.year,
      month: parsed.data.month,
      limit_cents: parsed.data.limit,
    },
    {
      onConflict: 'user_id,category_id,year,month',
    }
  )

  if (error) {
    if (error.code === '42501') {
      return {
        ok: false,
        error: 'Metas só podem ser definidas para categorias de despesa.',
      }
    }
    return { ok: false, error: 'Não foi possível salvar a meta de orçamento.' }
  }

  revalidateBudgetPaths()
  return { ok: true, message: 'Meta de orçamento salva com sucesso.' }
}

export async function deleteBudgetAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { ok: false, error: 'Não foi possível remover a meta.' }
  }

  revalidateBudgetPaths()
  return { ok: true, message: 'Meta removida com sucesso.' }
}
