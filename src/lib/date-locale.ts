import { format } from 'date-fns'
import { enUS, es } from 'date-fns/locale'

export function getDateFnsLocale(locale: string) {
  return locale === 'es' ? es : enUS
}

export function formatDateShort(ts: number, locale: string) {
  return format(ts, 'dd MMM yyyy', { locale: getDateFnsLocale(locale) })
}

export function formatMonthYear(date: Date, locale: string) {
  return format(date, 'MMMM yyyy', { locale: getDateFnsLocale(locale) })
}

export function formatMonthName(month1to12: number, locale: string) {
  return format(new Date(2000, month1to12 - 1), 'MMMM', {
    locale: getDateFnsLocale(locale),
  })
}
