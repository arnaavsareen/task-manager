'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from 'cmdk'
import { 
  Search, 
  Plus, 
  Moon, 
  Sun, 
  Filter,
  BarChart3,
  CheckSquare,
  Layout,
  Settings
} from 'lucide-react'
import { cn } from '@/app/lib/utils'

interface CommandPaletteProps {
  onCreateTask?: () => void
  onToggleTheme?: () => void
  onNavigate?: (path: string) => void
}

export function CommandPalette({ 
  onCreateTask, 
  onToggleTheme,
  onNavigate 
}: CommandPaletteProps) {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false)
    command()
  }, [])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground bg-secondary/50 hover:bg-secondary transition-colors"
      >
        <Search className="h-4 w-4" />
        <span>Search...</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command className="rounded-lg border shadow-md">
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Quick Actions">
              <CommandItem
                onSelect={() => runCommand(() => onCreateTask?.())}
              >
                <Plus className="mr-2 h-4 w-4" />
                <span>New Task</span>
                <kbd className="ml-auto text-xs text-muted-foreground">N</kbd>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => onToggleTheme?.())}
              >
                <Sun className="mr-2 h-4 w-4" />
                <span>Toggle Theme</span>
                <kbd className="ml-auto text-xs text-muted-foreground">T</kbd>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => onNavigate?.('/dashboard'))}
              >
                <Layout className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Views">
              <CommandItem
                onSelect={() => runCommand(() => onNavigate?.('/dashboard'))}
              >
                <CheckSquare className="mr-2 h-4 w-4" />
                <span>All Tasks</span>
                <kbd className="ml-auto text-xs text-muted-foreground">1</kbd>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => onNavigate?.('/dashboard/board'))}
              >
                <Layout className="mr-2 h-4 w-4" />
                <span>Board View</span>
                <kbd className="ml-auto text-xs text-muted-foreground">2</kbd>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => onNavigate?.('/dashboard/stats'))}
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                <span>Analytics</span>
                <kbd className="ml-auto text-xs text-muted-foreground">3</kbd>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Filters">
              <CommandItem>
                <Filter className="mr-2 h-4 w-4" />
                <span>Urgent Tasks</span>
              </CommandItem>
              <CommandItem>
                <Filter className="mr-2 h-4 w-4" />
                <span>My Tasks</span>
              </CommandItem>
              <CommandItem>
                <Filter className="mr-2 h-4 w-4" />
                <span>Done This Week</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}