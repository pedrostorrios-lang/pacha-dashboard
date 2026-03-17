'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, Megaphone, Image, Lightbulb, Download, TrendingUp } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Visão Geral', icon: BarChart2 },
  { href: '/campaigns', label: 'Campanhas', icon: Megaphone },
  { href: '/creatives', label: 'Criativos', icon: Image },
  { href: '/recommendations', label: 'Recomendações', icon: Lightbulb },
  { href: '/export', label: 'Exportação', icon: Download },
]

function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-[#0a1628] border-r border-slate-700/50 flex flex-col z-50">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center shadow-lg">
            <TrendingUp size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">PACHA MAMA</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Analytics</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-slate-700/50">
        <p className="text-[10px] text-slate-500 text-center">Meta Graph API v21.0</p>
        <p className="text-[10px] text-slate-600 text-center mt-0.5">act_2809052852671332</p>
      </div>
    </aside>
  )
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <title>Pacha Mama — Dashboard</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-[#0f172a] text-slate-100 antialiased">
        <Sidebar />
        <main className="ml-60 min-h-screen p-8">
          {children}
        </main>
      </body>
    </html>
  )
}
