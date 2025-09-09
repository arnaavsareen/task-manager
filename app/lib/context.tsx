'use client'

import React, { createContext, useContext, useState } from 'react'

interface AppContextType {
  showNewTask: boolean
  setShowNewTask: (show: boolean) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [showNewTask, setShowNewTask] = useState(false)

  return (
    <AppContext.Provider value={{ showNewTask, setShowNewTask }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}