'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseConfig } from '@/lib/supabase/config'
import {
  getFirstZodError,
  loginSchema,
  registerSchema,
} from '@/lib/validators/schemas'

export interface AuthActionState {
  error?: string
  success?: string
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabaseConfig().isConfigured) {
    return {
      error:
        'Supabase não configurado. Preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local.',
    }
  }

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: getFirstZodError(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      return { error: 'E-mail ou senha incorretos.' }
    }
    if (error.message.toLowerCase().includes('email not confirmed')) {
      return {
        error: 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.',
      }
    }
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabaseConfig().isConfigured) {
    return {
      error:
        'Supabase não configurado. Preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local.',
    }
  }

  const parsed = registerSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })

  if (!parsed.success) {
    return { error: getFirstZodError(parsed.error) }
  }

  const supabase = await createClient()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  })

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'Este e-mail já está cadastrado.' }
    }
    return { error: error.message }
  }

  if (data.session) {
    revalidatePath('/', 'layout')
    redirect('/dashboard')
  }

  return {
    success:
      'Conta criada com sucesso! Verifique seu e-mail para confirmar o cadastro e fazer login.',
  }
}

export async function logoutAction() {
  if (getSupabaseConfig().isConfigured) {
    const supabase = await createClient()
    await supabase.auth.signOut({ scope: 'local' })
  }
  revalidatePath('/', 'layout')
  redirect('/login')
}
