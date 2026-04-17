import { getTranslations } from 'next-intl/server'
import { ExpenseList } from './ExpenseList'

export default async function ExpensesPage() {
  const t = await getTranslations('expenseList')
  return (
    <div className='p-6 md:p-8 space-y-6'>
      <h1 className='text-2xl font-bold'>{t('title')}</h1>
      <ExpenseList />
    </div>
  )
}
