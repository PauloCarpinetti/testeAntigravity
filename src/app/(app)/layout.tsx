import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/app-shell'

export const dynamic = 'force-dynamic'

export default async function ProtectedAppLayout({
  children,
}: {
  children: ReactNode
}) {
  if (!getSupabaseConfig().isConfigured) {
    redirect('/login')
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <AppShell userEmail={user.email ?? 'Usuário'}>{children}</AppShell>
}
