'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { Users, Layout, Trophy, LayoutDashboard, Calendar, CalendarDays } from 'lucide-react'

const NAV = [
  { href: '/', label: '대시보드', icon: LayoutDashboard },
  { href: '/players', label: '팀원 관리', icon: Users },
  { href: '/formations', label: '포메이션', icon: Layout },
  { href: '/matches', label: '경기 기록', icon: Trophy },
  { href: '/seasons', label: '시즌 관리', icon: Calendar },
  { href: '/schedule', label: '일정 관리', icon: CalendarDays },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-screen w-60 flex-col bg-gray-900 text-white">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-700">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500 text-white font-bold text-lg">
          ⚽
        </div>
        <span className="font-bold text-lg tracking-tight">FC 에누리</span>
      </div>

      <nav className="flex-1 py-4 px-3">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium mb-1 transition-colors',
              pathname === href || (href !== '/' && pathname.startsWith(href))
                ? 'bg-green-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
