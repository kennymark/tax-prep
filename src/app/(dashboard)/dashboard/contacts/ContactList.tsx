'use client'

import { useState } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import type { Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'

export function ContactList() {
  const tCommon = useTranslations('common')
  const tContacts = useTranslations('contacts')
  const [search, setSearch] = useState('')
  const contacts = useQuery(api.contacts.list, {
    search: search || undefined,
    limit: 100,
  })
  const createContact = useMutation(api.contacts.create)
  const updateContact = useMutation(api.contacts.update)
  const removeContact = useMutation(api.contacts.remove)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<Id<'contacts'> | null>(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    taxId: '',
    address: '',
  })

  const resetForm = () => {
    setForm({ name: '', email: '', taxId: '', address: '' })
    setEditingId(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await updateContact({
          id: editingId,
          name: form.name,
          email: form.email,
          taxId: form.taxId || undefined,
          address: form.address || undefined,
        })
        toast.success(tContacts('updated'))
      } else {
        await createContact({
          name: form.name,
          email: form.email,
          taxId: form.taxId || undefined,
          address: form.address || undefined,
        })
        toast.success(tContacts('added'))
      }
      setOpen(false)
      resetForm()
    } catch {
      toast.error(tContacts('failedSave'))
    }
  }

  const handleEdit = (c: {
    _id: Id<'contacts'>
    name: string
    email: string
    taxId?: string
    address?: string
  }) => {
    setForm({
      name: c.name,
      email: c.email,
      taxId: c.taxId ?? '',
      address: c.address ?? '',
    })
    setEditingId(c._id)
    setOpen(true)
  }

  const handleDelete = async (id: Id<'contacts'>) => {
    if (!confirm(tContacts('deleteConfirm'))) return
    try {
      await removeContact({ id })
      toast.success(tContacts('deleted'))
    } catch {
      toast.error(tCommon('failedDelete'))
    }
  }

  if (contacts === undefined) return <div className='animate-pulse'>{tCommon('loading')}</div>

  return (
    <div className='space-y-4'>
      <div className='flex flex-col sm:flex-row gap-4'>
        <Input
          placeholder={tContacts('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className='max-w-sm'
        />
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) resetForm()
          }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className='h-4 w-4 mr-2' />
              {tContacts('addContact')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingId ? tContacts('editContact') : tContacts('addContact')}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div className='space-y-2'>
                <Label>{tContacts('name')}</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label>{tContacts('email')}</Label>
                <Input
                  type='email'
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label>{tContacts('taxIdOptional')}</Label>
                <Input
                  value={form.taxId}
                  onChange={(e) => setForm((f) => ({ ...f, taxId: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label>{tContacts('addressOptional')}</Label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                />
              </div>
              <Button type='submit'>{editingId ? tCommon('update') : tCommon('add')}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tContacts('name')}</TableHead>
              <TableHead>{tContacts('email')}</TableHead>
              <TableHead>{tContacts('nifCif')}</TableHead>
              <TableHead className='w-24'>{tCommon('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className='text-center text-muted-foreground py-8'>
                  {tContacts('noContacts')}
                </TableCell>
              </TableRow>
            ) : (
              contacts.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.taxId ?? '-'}</TableCell>
                  <TableCell>
                    <div className='flex gap-2'>
                      <Button variant='ghost' size='icon' onClick={() => handleEdit(c)}>
                        <Pencil className='h-4 w-4' />
                      </Button>
                      <Button variant='ghost' size='icon' onClick={() => handleDelete(c._id)}>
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
