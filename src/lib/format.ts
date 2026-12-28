const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const

const MONTH_SHORT_NAMES = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const

export function formatCurrency(cents: number): string {
  return brlFormatter.format(cents / 100)
}

export function centsToInputValue(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}

/**
 * Converte texto monetario em BRL ou decimal para centavos inteiros.
 * Aceita formatos como "1.234,56", "1234,56", "1234.56", "R$ 50,00", "-200,50".
 */
export function parseCurrencyToCents(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')

  if (!cleaned) return null

  const isNegative = cleaned.startsWith('-')
  const unsigned = cleaned.replace(/^[+-]/, '')

  if (!/^[\d.,]+$/.test(unsigned)) return null

  let normalized = unsigned
  const hasComma = unsigned.includes(',')
  const hasDot = unsigned.includes('.')

  if (hasComma && hasDot) {
    if (unsigned.lastIndexOf(',') > unsigned.lastIndexOf('.')) {
      // Formato pt-BR: 1.234,56
      normalized = unsigned.replace(/\./g, '').replace(',', '.')
    } else {
      // Formato en-US: 1,234.56
      normalized = unsigned.replace(/,/g, '')
    }
  } else if (hasComma) {
    normalized = unsigned.replace(',', '.')
  } else if (hasDot) {
    const parts = unsigned.split('.')
    if (parts.length > 2) {
      normalized = parts.join('')
    }
  }

  const parsed = Number.parseFloat(normalized)
  if (!Number.isFinite(parsed)) return null

  const cents = Math.round(parsed * 100)
  return isNegative ? -cents : cents
}

export function formatDateBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate)
  if (!match) return isoDate
  return `${match[3]}/${match[2]}/${match[1]}`
}

export function getTodayISODate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getMonthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? ''
}

export function getMonthShortName(month: number): string {
  return MONTH_SHORT_NAMES[month - 1] ?? ''
}

export function getMonthRange(year: number, month: number): {
  start: string
  end: string
} {
  const paddedMonth = String(month).padStart(2, '0')
  const lastDay = new Date(year, month, 0).getDate()
  return {
    start: `${year}-${paddedMonth}-01`,
    end: `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`,
  }
}

export function getLastNMonths(
  year: number,
  month: number,
  count: number
): Array<{
  year: number
  month: number
  key: string
  shortLabel: string
  fullLabel: string
}> {
  const result: Array<{
    year: number
    month: number
    key: string
    shortLabel: string
    fullLabel: string
  }> = []

  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(year, month - 1 - i, 1)
    const y = date.getFullYear()
    const m = date.getMonth() + 1
    result.push({
      year: y,
      month: m,
      key: `${y}-${String(m).padStart(2, '0')}`,
      shortLabel: `${getMonthShortName(m)}/${String(y).slice(-2)}`,
      fullLabel: `${getMonthName(m)} ${y}`,
    })
  }

  return result
}

export function parseMonthYear(params?: {
  month?: string | string[]
  year?: string | string[]
}): { year: number; month: number } {
  const now = new Date()
  const rawMonth = Array.isArray(params?.month) ? params?.month[0] : params?.month
  const rawYear = Array.isArray(params?.year) ? params?.year[0] : params?.year

  const parsedMonth = rawMonth ? Number.parseInt(rawMonth, 10) : NaN
  const parsedYear = rawYear ? Number.parseInt(rawYear, 10) : NaN

  const month =
    Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : now.getMonth() + 1

  const year =
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : now.getFullYear()

  return { year, month }
}
