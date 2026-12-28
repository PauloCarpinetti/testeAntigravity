import type { ReactNode } from 'react'
import { Wallet, ShieldCheck, PieChart, Target } from 'lucide-react'
import { getSupabaseConfig } from '@/lib/supabase/config'

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { isConfigured } = getSupabaseConfig()

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">FinFlow</span>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl leading-tight font-bold tracking-tight">
            Clareza total sobre o seu orçamento pessoal, mês a mês.
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Organize suas contas, categorize receitas e despesas e acompanhe
            metas mensais em tempo real com segurança de nível bancário.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-slate-800 p-2 text-emerald-400">
                <PieChart className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Dashboard visual completo</p>
                <p className="text-xs text-slate-400">
                  Evolução de 6 meses e distribuição de gastos por categoria.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-slate-800 p-2 text-emerald-400">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Alertas inteligentes de meta</p>
                <p className="text-xs text-slate-400">
                  Acompanhe limites por categoria com indicadores visuais de 80% e 100%.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-slate-800 p-2 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Privacidade garantida no banco</p>
                <p className="text-xs text-slate-400">
                  Isolamento estrito por usuário com Row Level Security (RLS) no Supabase.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          FinFlow • Orçamento Pessoal com Next.js + Supabase
        </p>
      </div>

      <div className="flex flex-col items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              FinFlow
            </span>
          </div>

          {!isConfigured && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Configuração pendente do Supabase</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Copie <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code> para{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code> e
                informe a URL e a chave Publishable do seu projeto Supabase.
              </p>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  )
}
