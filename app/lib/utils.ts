import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)
  
  if (diffInSeconds < 60) return 'just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'urgent':
      return 'text-red-500 bg-red-50 dark:bg-red-900/20'
    case 'high':
      return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20'
    case 'medium':
      return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
    case 'low':
      return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20'
    default:
      return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20'
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'done':
      return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20'
    case 'in-progress':
      return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20'
    case 'todo':
      return 'text-purple-600 bg-purple-50 dark:bg-purple-900/20'
    case 'backlog':
      return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20'
    case 'cancelled':
      return 'text-red-600 bg-red-50 dark:bg-red-900/20'
    default:
      return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20'
  }
}

export function getPriorityIcon(priority: string): string {
  switch (priority) {
    case 'urgent':
      return '🔴'
    case 'high':
      return '🟠'
    case 'medium':
      return '🟡'
    case 'low':
      return '⚪'
    default:
      return '⚪'
  }
}