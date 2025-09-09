import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Task Manager - Task tracking for modern teams',
  description: 'A beautiful task management dashboard inspired by Linear.app',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-[#0a0a0a] antialiased`}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: '',
            style: {
              background: '#1a1a1a',
              color: '#fafafa',
              border: '1px solid #262626',
              borderRadius: '8px',
            },
          }}
        />
      </body>
    </html>
  )
}