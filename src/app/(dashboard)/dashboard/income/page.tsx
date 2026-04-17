import { getTranslations } from 'next-intl/server'
import { IncomeList } from './IncomeList'

export default async function IncomePage() {
  const t = await getTranslations('incomeList')
  return (
    <div className='p-6 md:p-8 space-y-6'>
      <h1 className='text-2xl font-bold'>{t('title')}</h1>
      <IncomeList />
    </div>
  )
}
