'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    router.push('/dashboard')
  }, [router])

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-muted-foreground">Redirecting to dashboard...</div>
    </div>
  )
}