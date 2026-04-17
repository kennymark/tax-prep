'use client'

import { useState } from 'react'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { INCOME_CATEGORIES } from '@/lib/constants'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { Plus, Pencil, Trash2, Filter } from 'lucide-react'
import { toast } from 'sonner'
import { useLocale, useTranslations } from 'next-intl'
import { formatDateShort, formatMonthName } from '@/lib/date-locale'

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function IncomeList() {
  const tCommon = useTranslations('common')
  const tIncome = useTranslations('incomeList')
  const tReports = useTranslations('reports')
  const locale = useLocale()
  const now = new Date()
  const [filterMonth, setFilterMonth] = useState<number | 'all'>('all')
  const [filterYear, setFilterYear] = useState(now.getFullYear())

  const dateRange =
    filterMonth === 'all'
      ? undefined
      : {
          startDate: startOfMonth(new Date(filterYear, filterMonth - 1)).getTime(),
          endDate: endOfMonth(new Date(filterYear, filterMonth - 1)).getTime(),
        }

  const income = useQuery(api.income.list, {
    limit: 100,
    ...dateRange,
  })
  const createIncome = useMutation(api.income.create)
  const updateIncome = useMutation(api.income.update)
  const removeIncome = useMutation(api.income.remove)
  const contacts = useQuery(api.contacts.list, {})
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<Id<'income'> | null>(null)
  const NONE_CONTACT = '__none__'
  const [form, setForm] = useState<{
    amount: string
    date: string
    category: string
    description: string
    contactId: Id<'contacts'> | typeof NONE_CONTACT
  }>({
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    category: INCOME_CATEGORIES[0],
    description: '',
    contactId: NONE_CONTACT,
  })

  const resetForm = () => {
    setForm({
      amount: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      category: INCOME_CATEGORIES[0],
      description: '',
      contactId: NONE_CONTACT,
    })
    setEditingId(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await updateIncome({
          id: editingId,
          amount: parseFloat(form.amount),
          date: new Date(form.date).getTime(),
          category: form.category,
          description: form.description,
          contactId: form.contactId === NONE_CONTACT ? undefined : form.contactId,
        })
        toast.success(tIncome('updated'))
      } else {
        await createIncome({
          amount: parseFloat(form.amount),
          date: new Date(form.date).getTime(),
          category: form.category,
          description: form.description,
          contactId: form.contactId === NONE_CONTACT ? undefined : form.contactId,
        })
        toast.success(tIncome('added'))
      }
      setOpen(false)
      resetForm()
    } catch {
      toast.error(tIncome('failedSave'))
    }
  }

  const handleEdit = (item: {
    _id: Id<'income'>
    amount: number
    date: number
    category: string
    description: string
    contactId?: Id<'contacts'>
  }) => {
    setForm({
      amount: String(item.amount),
      date: format(item.date, 'yyyy-MM-dd'),
      category: item.category,
      description: item.description,
      contactId: item.contactId ?? NONE_CONTACT,
    })
    setEditingId(item._id)
    setOpen(true)
  }

  const handleDelete = async (id: Id<'income'>) => {
    if (!confirm(tIncome('deleteConfirm'))) return
    try {
      await removeIncome({ id })
      toast.success(tIncome('deleted'))
    } catch {
      toast.error(tCommon('failedDelete'))
    }
  }

  if (income === undefined) return <div className='animate-pulse'>{tCommon('loading')}</div>

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-4'>
        <div className='flex items-center gap-2'>
          <Filter className='h-4 w-4 text-muted-foreground' />
          <Select
            value={filterMonth === 'all' ? 'all' : String(filterMonth)}
            onValueChange={(v) => setFilterMonth(v === 'all' ? 'all' : parseInt(v))}>
            <SelectTrigger className='w-36'>
              <SelectValue placeholder={tCommon('monthPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>{tCommon('allMonths')}</SelectItem>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {formatMonthName(m, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Select value={String(filterYear)} onValueChange={(v) => setFilterYear(parseInt(v))}>
          <SelectTrigger className='w-24'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: 5 }, (_, i) => now.getFullYear() - i).map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) resetForm()
        }}>
        <DialogTrigger asChild>
          <Button>
            <Plus className='h-4 w-4 mr-2' />
            {tIncome('addIncome')}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? tIncome('editIncome') : tIncome('addIncome')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='space-y-2'>
              <Label>{tCommon('amountEuro')}</Label>
              <Input
                type='number'
                step='0.01'
                required
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              />
            </div>
            <div className='space-y-2'>
              <Label>{tCommon('date')}</Label>
              <Input
                type='date'
                required
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
            <div className='space-y-2'>
              <Label>{tCommon('category')}</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INCOME_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label>{tCommon('description')}</Label>
              <Input
                required
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className='space-y-2'>
              <Label>{tCommon('contactOptional')}</Label>
              <Select
                value={form.contactId}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    contactId: v as Id<'contacts'> | typeof NONE_CONTACT,
                  }))
                }>
                <SelectTrigger>
                  <SelectValue placeholder={tCommon('selectContact')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_CONTACT}>{tCommon('none')}</SelectItem>
                  {contacts?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type='submit'>{editingId ? tCommon('update') : tCommon('add')}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tCommon('date')}</TableHead>
              <TableHead>{tCommon('description')}</TableHead>
              <TableHead>{tReports('category')}</TableHead>
              <TableHead className='text-right'>{tReports('amount')}</TableHead>
              <TableHead className='w-24'>{tCommon('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {income.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className='text-center text-muted-foreground py-8'>
                  {tIncome('noEntries')}
                </TableCell>
              </TableRow>
            ) : (
              income.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{formatDateShort(item.date, locale)}</TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className='text-right text-green-600 dark:text-green-400'>
                    {formatCurrency(item.amount)}
                  </TableCell>
                  <TableCell>
                    <div className='flex gap-2'>
                      <Button variant='ghost' size='icon' onClick={() => handleEdit(item)}>
                        <Pencil className='h-4 w-4' />
                      </Button>
                      <Button variant='ghost' size='icon' onClick={() => handleDelete(item._id)}>
                        <Trash2 className='h-4 w-4 text-destructive' />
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
