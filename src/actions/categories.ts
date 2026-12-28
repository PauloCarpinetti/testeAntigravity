'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { categorySchema, getFirstZodError } from '@/lib/validators/schemas'
import type { ActionResult } from './accounts'

function revalidateCategoryPaths() {
  revalidatePath('/dashboard')
  revalidatePath('/categories')
  revalidatePath('/transactions')
  revalidatePath('/budgets')
}

export async function createCategoryAction(
  formData: FormData
): Promise<ActionResult> {
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    color: formData.get('color') || '#2563eb',
    icon: formData.get('icon') || 'tag',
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

  const { error } = await supabase.from('categories').insert({
    user_id: user.id,
    name: parsed.data.name,
    type: parsed.data.type,
    color: parsed.data.color,
    icon: parsed.data.icon,
  })

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        error: 'Já existe uma categoria com esse nome para este tipo.',
      }
    }
    return { ok: false, error: 'Não foi possível criar a categoria.' }
  }

  revalidateCategoryPaths()
  return { ok: true, message: 'Categoria criada com sucesso.' }
}

export async function updateCategoryAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    color: formData.get('color') || '#2563eb',
    icon: formData.get('icon') || 'tag',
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
    .from('categories')
    .update({
      name: parsed.data.name,
      type: parsed.data.type,
      color: parsed.data.color,
      icon: parsed.data.icon,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        error: 'Já existe uma categoria com esse nome para este tipo.',
      }
    }
    return { ok: false, error: 'Não foi possível atualizar a categoria.' }
  }

  revalidateCategoryPaths()
  return { ok: true, message: 'Categoria atualizada com sucesso.' }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: 'Sessão expirada. Faça login novamente.' }
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { ok: false, error: 'Não foi possível excluir a categoria.' }
  }

  revalidateCategoryPaths()
  return {
    ok: true,
    message: 'Categoria excluída. Transações vinculadas foram mantidas sem categoria.',
  }
}
