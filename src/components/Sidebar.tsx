'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileText,
  Users,
  Receipt,
  BarChart3,
  Calculator,
  Settings,
  LogOut,
  Menu,
  Moon,
  Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useTheme } from 'next-themes'
import { LocaleSwitcher } from '@/components/LocaleSwitcher'

const navKeys = [
  { href: '/dashboard', key: 'dashboard', icon: LayoutDashboard },
  {
    href: '/dashboard/income-statement',
    key: 'incomeStatement',
    icon: FileText,
  },
  { href: '/dashboard/invoices', key: 'invoices', icon: Receipt },
  { href: '/dashboard/contacts', key: 'contacts', icon: Users },
  { href: '/dashboard/reports', key: 'reports', icon: BarChart3 },
  { href: '/dashboard/tax', key: 'tax', icon: Calculator },
  { href: '/dashboard/settings', key: 'settings', icon: Settings },
]

function NavLinks({ pathname, onLinkClick }: { pathname: string; onLinkClick?: () => void }) {
  const t = useTranslations('nav')
  return (
    <>
      {navKeys.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onLinkClick}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
            pathname === item.href
              ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
              : 'hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground',
          )}>
          <item.icon className='h-4 w-4' />
          {t(item.key)}
        </Link>
      ))}
    </>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const tNav = useTranslations('nav')
  const tSidebar = useTranslations('sidebar')

  return (
    <>
      <aside className='hidden md:flex flex-col w-64 border-r border-sidebar-border bg-sidebar min-h-screen'>
        <div className='relative p-5 border-b border-sidebar-border'>
          <div className='absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full' />
          <Link
            href='/dashboard'
            className='font-semibold text-lg tracking-tight text-sidebar-foreground hover:text-primary transition-colors'>
            Tax Prep
          </Link>
          <p className='text-xs text-muted-foreground mt-1'>{tSidebar('tagline')}</p>
        </div>
        <nav className='flex-1 p-4 space-y-1'>
          <NavLinks pathname={pathname} />
        </nav>
        <div className='p-4 border-t space-y-2'>
          <div className='flex items-center gap-2 mb-2'>
            <LocaleSwitcher />
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='icon'
              className='shrink-0 relative'
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? tSidebar('lightMode') : tSidebar('darkMode')}>
              <Sun className='h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0' />
              <Moon className='absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100' />
              <span className='sr-only'>{tSidebar('toggleTheme')}</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='flex-1 justify-start'>
                  <Menu className='h-4 w-4 mr-2' />
                  {tSidebar('menu')}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='start' className='w-56'>
                <DropdownMenuItem onClick={() => authClient.signOut()}>
                  <LogOut className='h-4 w-4 mr-2' />
                  {tNav('signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      <div className='md:hidden fixed top-4 left-4 z-50'>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant='outline' size='icon'>
              <Menu className='h-5 w-5' />
            </Button>
          </SheetTrigger>
          <SheetContent side='left' className='w-64 pt-12'>
            <nav className='space-y-1'>
              <NavLinks pathname={pathname} onLinkClick={() => setMobileOpen(false)} />
            </nav>
            <div className='mt-8 pt-4 border-t space-y-2'>
              <LocaleSwitcher />
              <Button
                variant='ghost'
                className='w-full justify-start'
                onClick={() => {
                  setTheme(theme === 'dark' ? 'light' : 'dark')
                }}>
                {theme === 'dark' ? (
                  <Sun className='h-4 w-4 mr-2' />
                ) : (
                  <Moon className='h-4 w-4 mr-2' />
                )}
                {tSidebar('toggleTheme')}
              </Button>
              <Button
                variant='ghost'
                className='w-full justify-start'
                onClick={() => authClient.signOut()}>
                <LogOut className='h-4 w-4 mr-2' />
                {tNav('signOut')}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
