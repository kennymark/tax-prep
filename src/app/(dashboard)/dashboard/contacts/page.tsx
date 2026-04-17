import { getTranslations } from 'next-intl/server'
import { ContactList } from './ContactList'

export default async function ContactsPage() {
  const t = await getTranslations('contacts')
  return (
    <div className='p-6 md:p-8 space-y-6'>
      <h1 className='text-2xl font-bold'>{t('title')}</h1>
      <ContactList />
    </div>
  )
}
