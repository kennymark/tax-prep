import { getTranslations } from 'next-intl/server'
import { InvoiceList } from './InvoiceList'

export default async function InvoicesPage() {
  const t = await getTranslations('invoices')
  return (
    <div className='p-6 md:p-8 space-y-6'>
      <h1 className='text-2xl font-bold'>{t('title')}</h1>
      <InvoiceList />
    </div>
  )
}
