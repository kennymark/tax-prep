import { getToken } from '@/lib/auth-server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const hasToken = await getToken()
  if (!hasToken) {
    redirect('/sign-in')
  }
  return (
    <div className='flex min-h-screen'>
      <Sidebar />
      <main className='flex-1 overflow-auto pt-16 md:pt-0 bg-[radial-gradient(ellipse_at_top_right,var(--muted)_0%,transparent_50%)]'>
        {children}
      </main>
    </div>
  )
}
