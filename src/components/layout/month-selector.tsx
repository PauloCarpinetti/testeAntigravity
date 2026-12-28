'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { getMonthName } from '@/lib/format'

interface MonthSelectorProps {
  year: number
  month: number
}

export function MonthSelector({ year, month }: MonthSelectorProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function navigateTo(nextYear: number, nextMonth: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('year', String(nextYear))
    params.set('month', String(nextMonth))
    router.push(`${pathname}?${params.toString()}`)
  }

  function handlePrev() {
    if (month === 1) {
      navigateTo(year - 1, 12)
    } else {
      navigateTo(year, month - 1)
    }
  }

  function handleNext() {
    if (month === 12) {
      navigateTo(year + 1, 1)
    } else {
      navigateTo(year, month + 1)
    }
  }

  function handleCurrent() {
    const now = new Date()
    navigateTo(now.getFullYear(), now.getMonth() + 1)
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Mês anterior"
        className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={handleCurrent}
        title="Voltar para o mês atual"
        className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
      >
        <Calendar className="h-4 w-4 text-emerald-600" />
        <span>
          {getMonthName(month)} {year}
        </span>
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Próximo mês"
        className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}
