import { getTranslations } from 'next-intl/server'
import { TaxList } from './TaxList'

export default async function TaxPage() {
  const t = await getTranslations('tax')
  return (
    <div className='p-6 md:p-8 space-y-6'>
      <h1 className='text-2xl font-bold'>{t('title')}</h1>
      <p className='text-muted-foreground'>{t('subtitle')}</p>
      <TaxList />
    </div>
  )
}
