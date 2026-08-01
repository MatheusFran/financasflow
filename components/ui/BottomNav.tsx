'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Receipt, PlusCircle, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Home', icon: LayoutDashboard },
  { href: '/transacoes', label: 'Transações', icon: Receipt },
  { href: '/adicionar', label: 'Adicionar', icon: PlusCircle },
  { href: '/configuracoes', label: 'Mais', icon: MoreHorizontal }
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-40">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 min-w-[64px]',
                isActive 
                  ? 'text-emerald-600' 
                  : 'text-gray-500'
              )}
            >
              <div className={cn(
                'p-2 rounded-xl transition-colors',
                isActive ? 'bg-emerald-50' : ''
              )}>
                <item.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
