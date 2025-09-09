'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  Home,
  BarChart3,
  User,
  Menu,
  X
} from 'lucide-react'
import { cn } from '@/app/lib/utils'
import { AppProvider } from '@/app/lib/context'

const navigation = [
  { name: 'Home', href: '/dashboard', icon: Home },
  { name: 'Board', href: '/dashboard/board', icon: LayoutDashboard },
  { name: 'Analytics', href: '/dashboard/stats', icon: BarChart3 },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  React.useEffect(() => {
    // Keep dark mode enabled
    document.documentElement.classList.add('dark')
  }, [])

  return (
    <AppProvider>
      <div className="flex h-screen bg-[#0a0a0a] text-gray-100">
        {/* Mobile Menu Button */}
        {!mobileMenuOpen && (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden fixed top-[18px] left-4 z-50 p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-[#1a1a1a]/50 transition-all"
          >
            <Menu className="h-6 w-6" />
          </button>
        )}

        {/* Desktop Sidebar */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 240 : 60 }}
          transition={{ duration: 0.2 }}
          className="hidden md:flex flex-col border-r border-[#1a1a1a] bg-[#0a0a0a]"
          onMouseEnter={() => setSidebarOpen(true)}
          onMouseLeave={() => setSidebarOpen(false)}
        >
          <div className={cn(
            "flex items-center h-16 border-b border-[#1a1a1a]",
            sidebarOpen ? "px-4" : "justify-center"
          )}>
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-9 h-9 rounded bg-white">
                <span className="text-black font-bold text-sm">W</span>
              </div>
              {sidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="text-xl font-semibold text-gray-100 whitespace-nowrap"
                >
                  Workspace
                </motion.span>
              )}
            </div>
          </div>

          <nav className="flex-1 px-2 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center rounded-md py-2 text-sm font-medium transition-all',
                    sidebarOpen ? 'gap-3 px-3' : 'justify-center px-2',
                    isActive
                      ? 'bg-[#1a1a1a] text-white'
                      : 'text-gray-400 hover:bg-[#1a1a1a] hover:text-gray-100'
                  )}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Desktop User Section */}
          {sidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 border-t border-[#1a1a1a]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                  <User className="h-4 w-4 text-gray-300" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-100">User</p>
                  <p className="text-xs text-gray-500">user@example.com</p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.aside>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 z-40 bg-black/50"
                onClick={() => setMobileMenuOpen(false)}
              />
              
              {/* Sidebar */}
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="md:hidden fixed left-0 top-0 bottom-0 z-40 w-72 bg-[#0a0a0a] border-r border-[#1a1a1a] flex flex-col"
              >
                <div className="flex items-center justify-between h-16 px-4 border-b border-[#1a1a1a]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-9 h-9 rounded bg-white">
                      <span className="text-black font-bold text-sm">W</span>
                    </div>
                    <span className="text-xl font-semibold text-gray-100">Workspace</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-md hover:bg-[#1a1a1a] text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                  {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all',
                          isActive
                            ? 'bg-[#1a1a1a] text-white'
                            : 'text-gray-400 hover:bg-[#1a1a1a] hover:text-gray-100'
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        <span>{item.name}</span>
                      </Link>
                    )
                  })}
                </nav>

                {/* Mobile User Section */}
                <div className="p-4 border-t border-[#1a1a1a]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-100">User</p>
                      <p className="text-xs text-gray-500">user@example.com</p>
                    </div>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="flex-1 overflow-auto bg-[#0a0a0a]">
            {children}
          </main>
        </div>
      </div>
    </AppProvider>
  )
}