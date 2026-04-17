'use client'

import Link from 'next/link'
import { useQuery } from 'convex/react'
import { api } from 'convex/_generated/api'
import type { Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ArrowLeft, Download } from 'lucide-react'
import { useRef } from 'react'
import { formatCurrency } from '@/lib/pdf'
import { exportInvoicePdf } from '@/lib/export-pdf'
import { toast } from 'sonner'
import { useLocale, useTranslations } from 'next-intl'
import { formatDateShort } from '@/lib/date-locale'

export function InvoiceDetail({ id }: { id: string }) {
  const tCommon = useTranslations('common')
  const tInv = useTranslations('invoices')
  const locale = useLocale()
  const invoice = useQuery(api.invoices.get, {
    id: id as Id<'invoices'>,
  })
  const settings = useQuery(api.settings.get)
  const printRef = useRef<HTMLDivElement>(null)

  const handleExportPDF = () => {
    if (!invoice) return
    try {
      exportInvoicePdf(
        {
          number: invoice.number,
          date: invoice.date,
          status: invoice.status,
          items: invoice.items,
          subtotal: invoice.subtotal,
          ivaAmount: invoice.ivaAmount,
          total: invoice.total,
        },
        settings ?? null,
      )
      toast.success(tCommon('pdfDownloaded'))
    } catch {
      toast.error(tCommon('pdfFailed'))
    }
  }

  if (invoice === undefined) return <div className='animate-pulse'>{tCommon('loading')}</div>
  if (invoice === null) return <div>{tInv('notFound')}</div>

  const dateStr = formatDateShort(invoice.date, locale)
  const statusStr =
    invoice.status === 'draft'
      ? tInv('status_draft')
      : invoice.status === 'sent'
        ? tInv('status_sent')
        : invoice.status === 'paid'
          ? tInv('status_paid')
          : invoice.status

  return (
    <div className='space-y-6' ref={printRef}>
      <div className='flex items-center justify-between'>
        <Button variant='ghost' asChild>
          <Link href='/dashboard/invoices'>
            <ArrowLeft className='h-4 w-4 mr-2' />
            {tCommon('back')}
          </Link>
        </Button>
        <Button onClick={handleExportPDF}>
          <Download className='h-4 w-4 mr-2' />
          {tCommon('exportPdf')}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{tInv('invoiceTitle', { number: invoice.number })}</CardTitle>
          <p className='text-sm text-muted-foreground'>
            {tInv('statusLine', { date: dateStr, status: statusStr })}
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tInv('descriptionLine')}</TableHead>
                <TableHead>{tInv('qty')}</TableHead>
                <TableHead className='text-right'>{tInv('unitPrice')}</TableHead>
                <TableHead className='text-right'>{tInv('lineTotal')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className='text-right'>{formatCurrency(item.unitPrice)}</TableCell>
                  <TableCell className='text-right'>
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className='mt-4 flex justify-end gap-8'>
            <div className='text-sm'>
              <span className='text-muted-foreground'>{tInv('subtotalLabel')} </span>
              {formatCurrency(invoice.subtotal)}
            </div>
            <div className='text-sm'>
              <span className='text-muted-foreground'>{tInv('iva21Label')} </span>
              {formatCurrency(invoice.ivaAmount)}
            </div>
            <div className='font-bold'>
              <span className='text-muted-foreground'>{tInv('totalLabel')} </span>
              {formatCurrency(invoice.total)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
