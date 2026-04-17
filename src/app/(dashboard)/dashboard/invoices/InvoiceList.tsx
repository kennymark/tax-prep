'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery, useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import type { Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useLocale, useTranslations } from 'next-intl'
import { formatDateShort } from '@/lib/date-locale'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function InvoiceList() {
  const tCommon = useTranslations('common')
  const tInv = useTranslations('invoices')
  const locale = useLocale()
  const invoices = useQuery(api.invoices.list, { limit: 50 })
  const contacts = useQuery(api.contacts.list, {})
  const createInvoice = useMutation(api.invoices.create)
  const removeInvoice = useMutation(api.invoices.remove)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(() => [
    { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 },
  ])
  const [contactId, setContactId] = useState<Id<'contacts'> | ''>('')

  const addItem = () => {
    setItems((i) => [...i, { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 }])
  }

  const updateItem = (id: string, field: string, value: string | number) => {
    setItems((i) => i.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const removeItem = (id: string) => {
    setItems((i) => i.filter((item) => item.id !== id))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactId) {
      toast.error(tInv('selectContactError'))
      return
    }
    const validItems = items.filter(
      (i) => i.description.trim() && i.quantity > 0 && i.unitPrice >= 0,
    )
    if (validItems.length === 0) {
      toast.error(tInv('addLineItemError'))
      return
    }
    try {
      await createInvoice({
        contactId,
        items: validItems.map((i) => ({
          description: i.description,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      })
      toast.success(tInv('invoiceCreated'))
      setOpen(false)
      setItems([{ id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 }])
      setContactId('')
    } catch {
      toast.error(tInv('invoiceCreateFailed'))
    }
  }

  const handleDelete = async (id: Id<'invoices'>) => {
    if (!confirm(tInv('deleteDraftConfirm'))) return
    try {
      await removeInvoice({ id })
      toast.success(tInv('invoiceDeleted'))
    } catch {
      toast.error(tInv('deleteFailed'))
    }
  }

  if (invoices === undefined) return <div className='animate-pulse'>{tCommon('loading')}</div>

  return (
    <div className='space-y-4'>
      <Sheet
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) {
            setItems([
              {
                id: crypto.randomUUID(),
                description: '',
                quantity: 1,
                unitPrice: 0,
              },
            ])
            setContactId('')
          }
        }}>
        <SheetTrigger asChild>
          <Button>
            <Plus className='h-4 w-4 mr-2' />
            {tInv('createInvoice')}
          </Button>
        </SheetTrigger>
        <SheetContent side='right' className='w-full sm:max-w-xl flex flex-col p-0'>
          <SheetHeader className='px-6 pt-6 pb-0 pr-12'>
            <SheetTitle>{tInv('createInvoice')}</SheetTitle>
          </SheetHeader>
          <form
            onSubmit={handleSubmit}
            className='flex flex-col flex-1 min-h-0 px-6 pt-5 overflow-y-auto'>
            <div className='space-y-2'>
              <Label>{tInv('contact')}</Label>
              <Select
                value={contactId}
                onValueChange={(v) => setContactId(v as Id<'contacts'>)}
                required>
                <SelectTrigger>
                  <SelectValue placeholder={tInv('selectContact')} />
                </SelectTrigger>
                <SelectContent>
                  {contacts?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name} - {c.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label>{tInv('lineItems')}</Label>
              {items.map((item) => (
                <div key={item.id} className='flex gap-2 items-end'>
                  <Input
                    placeholder={tInv('descriptionLine')}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    className='flex-1'
                  />
                  <Input
                    type='number'
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                    className='w-20'
                  />
                  <Input
                    type='number'
                    step='0.01'
                    min={0}
                    placeholder={tCommon('price')}
                    value={item.unitPrice || ''}
                    onChange={(e) =>
                      updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)
                    }
                    className='w-24'
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}>
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              ))}
              <Button type='button' variant='outline' size='sm' onClick={addItem}>
                {tInv('addLine')}
              </Button>
            </div>
            <Button type='submit' className='mt-4'>
              {tInv('createInvoice')}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tInv('number')}</TableHead>
              <TableHead>{tInv('date')}</TableHead>
              <TableHead>{tInv('status')}</TableHead>
              <TableHead className='text-right'>{tInv('total')}</TableHead>
              <TableHead className='w-24'>{tInv('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className='text-center text-muted-foreground py-8'>
                  {tInv('noInvoices')}
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((inv) => (
                <TableRow key={inv._id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/invoices/${inv._id}`}
                      className='text-primary hover:underline'>
                      {inv.number}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDateShort(inv.date, locale)}</TableCell>
                  <TableCell>
                    <span
                      className={`capitalize px-2 py-1 rounded text-xs ${
                        inv.status === 'paid'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : inv.status === 'sent'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                      }`}>
                      {inv.status === 'draft'
                        ? tInv('status_draft')
                        : inv.status === 'sent'
                          ? tInv('status_sent')
                          : inv.status === 'paid'
                            ? tInv('status_paid')
                            : inv.status}
                    </span>
                  </TableCell>
                  <TableCell className='text-right'>{formatCurrency(inv.total)}</TableCell>
                  <TableCell>
                    {inv.status === 'draft' && (
                      <Button variant='ghost' size='icon' onClick={() => handleDelete(inv._id)}>
                        <Trash2 className='h-4 w-4 text-destructive' />
                      </Button>
                    )}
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
