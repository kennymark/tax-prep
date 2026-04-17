'use client'

import Link from 'next/link'
import { usePreloadedAuthQuery } from '@convex-dev/better-auth/nextjs/client'
import type { Preloaded } from 'convex/react'
import type { api } from 'convex/_generated/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Euro } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { formatDateShort } from '@/lib/date-locale'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function DashboardClient({
  preloadedSummary,
}: {
  preloadedSummary: Preloaded<typeof api.reports.dashboardSummary>
}) {
  const summary = usePreloadedAuthQuery(preloadedSummary)
  const tCommon = useTranslations('common')
  const tDash = useTranslations('dashboardHome')
  const locale = useLocale()

  if (summary === undefined || summary === null) {
    return <div className='animate-pulse space-y-4'>{tCommon('loading')}</div>
  }

  return (
    <div className='space-y-8'>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between pb-2'>
            <CardTitle className='text-sm font-medium'>{tDash('incomeMtd')}</CardTitle>
            <Euro className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {formatCurrency(summary.incomeMTD)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between pb-2'>
            <CardTitle className='text-sm font-medium'>{tDash('expenseMtd')}</CardTitle>
            <Euro className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold text-red-600 dark:text-red-400'>
              {formatCurrency(summary.expenseMTD)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between pb-2'>
            <CardTitle className='text-sm font-medium'>{tDash('netProfitMtd')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>{formatCurrency(summary.netProfitMTD)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between pb-2'>
            <CardTitle className='text-sm font-medium'>{tDash('netProfitYtd')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>{formatCurrency(summary.netProfitYTD)}</p>
          </CardContent>
        </Card>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>{tDash('recentIncome')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tCommon('date')}</TableHead>
                  <TableHead>{tCommon('description')}</TableHead>
                  <TableHead className='text-right'>{tCommon('amount')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentIncome.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className='text-center text-muted-foreground'>
                      {tDash('noRecentIncome')}
                    </TableCell>
                  </TableRow>
                ) : (
                  summary.recentIncome.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>{formatDateShort(item.date, locale)}</TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className='text-right text-green-600 dark:text-green-400'>
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <Link
              href='/dashboard/income-statement'
              className='text-sm text-primary hover:underline mt-2 block'>
              {tDash('viewIncomeStatement')}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{tDash('recentExpenses')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tCommon('date')}</TableHead>
                  <TableHead>{tCommon('description')}</TableHead>
                  <TableHead className='text-right'>{tCommon('amount')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className='text-center text-muted-foreground'>
                      {tDash('noRecentExpenses')}
                    </TableCell>
                  </TableRow>
                ) : (
                  summary.recentExpenses.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>{formatDateShort(item.date, locale)}</TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className='text-right text-red-600 dark:text-red-400'>
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <Link
              href='/dashboard/income-statement'
              className='text-sm text-primary hover:underline mt-2 block'>
              {tDash('viewIncomeStatement')}
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
