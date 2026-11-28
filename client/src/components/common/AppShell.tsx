import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex w-full">
      <Sidebar />
      <main className="flex-1 w-full min-h-screen lg:ml-65 pt-14 px-6 pb-6 overflow-x-hidden">
        <Header />
        <div className="w-full">{children}</div>
      </main>
    </div>
  )
}
