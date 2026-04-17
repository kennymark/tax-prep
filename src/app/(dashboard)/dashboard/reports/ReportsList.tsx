'use client'

import { useState } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import type { Id } from 'convex/_generated/dataModel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/pdf'
import { Plus, Send, Link2, Link2Off } from 'lucide-react'
import { toast } from 'sonner'
import { useLocale, useTranslations } from 'next-intl'
import { formatDateShort, formatMonthName, formatMonthYear } from '@/lib/date-locale'

function getReportUrl(token: string) {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/report/${token}`
  }
  return `/report/${token}`
}

export function ReportsList() {
  const tCommon = useTranslations('common')
  const tReports = useTranslations('reports')
  const locale = useLocale()
  const now = new Date()
  const [createOpen, setCreateOpen] = useState(false)
  const [createMonth, setCreateMonth] = useState(now.getMonth() + 1)
  const [createYear, setCreateYear] = useState(now.getFullYear())
  const [step, setStep] = useState<1 | 2>(1)
  const [isCreating, setIsCreating] = useState(false)

  const savedReports = useQuery(api.reports.listSaved, {})
  const preview = useQuery(
    api.reports.incomeStatement,
    createOpen && step === 2 ? { period: 'month', year: createYear, month: createMonth } : 'skip',
  )
  const createSaved = useMutation(api.reports.createSaved)
  const setShareToken = useMutation(api.reports.setShareToken)

  const handleOpenCreate = (open: boolean) => {
    setCreateOpen(open)
    if (!open) {
      setStep(1)
      setCreateMonth(now.getMonth() + 1)
      setCreateYear(now.getFullYear())
    }
  }

  const handleConfirmCreate = async () => {
    setIsCreating(true)
    try {
      await createSaved({ month: createMonth, year: createYear })
      toast.success(tReports('reportCreated'))
      setCreateOpen(false)
      setStep(1)
    } catch {
      toast.error(tReports('failedCreateReport'))
    } finally {
      setIsCreating(false)
    }
  }

  const handleSend = async (report: {
    _id: Id<'savedReports'>
    shareToken?: string
    month: number
    year: number
  }) => {
    let token = report.shareToken
    if (!token) {
      token = crypto.randomUUID().replace(/-/g, '')
      await setShareToken({ reportId: report._id, shareToken: token })
    }
    const url = getReportUrl(token)
    await navigator.clipboard.writeText(url)
    toast.success(tReports('linkCopied'))
  }

  const handleTogglePublic = async (report: { _id: Id<'savedReports'>; shareToken?: string }) => {
    try {
      if (report.shareToken) {
        await setShareToken({ reportId: report._id, shareToken: null })
        toast.success(tReports('linkNowPrivate'))
      } else {
        const token = crypto.randomUUID().replace(/-/g, '')
        await setShareToken({ reportId: report._id, shareToken: token })
        await navigator.clipboard.writeText(getReportUrl(token))
        toast.success(tReports('linkPublicCopied'))
      }
    } catch {
      toast.error(tReports('failedUpdateLink'))
    }
  }

  if (savedReports === undefined) return <div className='animate-pulse'>{tCommon('loading')}</div>

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-semibold'>{tReports('sectionTitle')}</h2>
        <Sheet open={createOpen} onOpenChange={handleOpenCreate}>
          <SheetTrigger asChild>
            <Button>
              <Plus className='h-4 w-4 mr-2' />
              {tReports('createReport')}
            </Button>
          </SheetTrigger>
          <SheetContent side='right' className='w-full sm:max-w-md'>
            <SheetHeader>
              <SheetTitle>
                {step === 1 ? tReports('selectPeriod') : tReports('confirmTotals')}
              </SheetTitle>
            </SheetHeader>
            <div className='mt-6 space-y-6'>
              {step === 1 && (
                <>
                  <div className='space-y-2'>
                    <span className='text-sm font-medium' id='create-month-label'>
                      {tReports('month')}
                    </span>
                    <Select
                      aria-labelledby='create-month-label'
                      value={String(createMonth)}
                      onValueChange={(v) => setCreateMonth(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                          <SelectItem key={m} value={String(m)}>
                            {formatMonthName(m, locale)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-2'>
                    <span className='text-sm font-medium' id='create-year-label'>
                      {tReports('year')}
                    </span>
                    <Select
                      aria-labelledby='create-year-label'
                      value={String(createYear)}
                      onValueChange={(v) => setCreateYear(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[now.getFullYear(), now.getFullYear() - 1].map((y) => (
                          <SelectItem key={y} value={String(y)}>
                            {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className='w-full' onClick={() => setStep(2)}>
                    {tCommon('next')}
                  </Button>
                </>
              )}
              {step === 2 && (
                <>
                  {preview === undefined ? (
                    <div className='animate-pulse py-8'>{tCommon('loadingTotals')}</div>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle className='text-base'>
                          {formatMonthYear(new Date(createYear, createMonth - 1), locale)}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className='space-y-3'>
                        <div className='flex justify-between text-sm'>
                          <span className='text-muted-foreground'>
                            {tReports('totalIncomeShort')}
                          </span>
                          <span className='font-medium text-green-600 dark:text-green-400'>
                            {formatCurrency(preview.incomeTotal)}
                          </span>
                        </div>
                        <div className='flex justify-between text-sm'>
                          <span className='text-muted-foreground'>
                            {tReports('totalExpensesShort')}
                          </span>
                          <span className='font-medium text-red-600 dark:text-red-400'>
                            {formatCurrency(preview.expenseTotal)}
                          </span>
                        </div>
                        <div className='flex justify-between border-t pt-3'>
                          <span className='font-medium'>{tReports('netProfit')}</span>
                          <span className='font-bold'>{formatCurrency(preview.netProfit)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  <div className='flex gap-2'>
                    <Button variant='outline' className='flex-1' onClick={() => setStep(1)}>
                      {tCommon('back')}
                    </Button>
                    <Button
                      className='flex-1'
                      disabled={preview === undefined || isCreating}
                      onClick={handleConfirmCreate}>
                      {isCreating ? tReports('creating') : tReports('confirmAndCreate')}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tReports('period')}</TableHead>
              <TableHead className='text-right'>{tReports('income')}</TableHead>
              <TableHead className='text-right'>{tReports('expenses')}</TableHead>
              <TableHead className='text-right'>{tReports('netProfit')}</TableHead>
              <TableHead>{tCommon('created')}</TableHead>
              <TableHead className='w-[180px]'>{tCommon('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {savedReports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className='text-center text-muted-foreground py-12'>
                  {tReports('noReportsYet')}
                </TableCell>
              </TableRow>
            ) : (
              savedReports.map((report) => (
                <TableRow key={report._id}>
                  <TableCell className='font-medium'>
                    {formatMonthYear(new Date(report.year, report.month - 1), locale)}
                  </TableCell>
                  <TableCell className='text-right text-green-600 dark:text-green-400'>
                    {formatCurrency(report.incomeTotal)}
                  </TableCell>
                  <TableCell className='text-right text-red-600 dark:text-red-400'>
                    {formatCurrency(report.expenseTotal)}
                  </TableCell>
                  <TableCell className='text-right font-medium'>
                    {formatCurrency(report.netProfit)}
                  </TableCell>
                  <TableCell className='text-muted-foreground text-sm'>
                    {formatDateShort(report.createdAt, locale)}
                  </TableCell>
                  <TableCell>
                    <div className='flex items-center gap-1'>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleSend(report)}
                        title={tReports('copyLinkTitle')}>
                        <Send className='h-4 w-4 mr-1' />
                        {tReports('send')}
                      </Button>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleTogglePublic(report)}
                        title={
                          report.shareToken
                            ? tReports('revokePublicTitle')
                            : tReports('makePublicTitle')
                        }>
                        {report.shareToken ? (
                          <Link2Off className='h-4 w-4 mr-1' />
                        ) : (
                          <Link2 className='h-4 w-4 mr-1' />
                        )}
                        {report.shareToken ? tReports('public') : tReports('makePublic')}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
