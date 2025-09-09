'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { MoreHorizontal, User, Hash, Clock, Circle, CheckCircle2 } from 'lucide-react'
import { Task } from '@/app/lib/types'
import { cn, formatDate } from '@/app/lib/utils'

interface TaskCardProps {
  task: Task
  onToggle?: (taskId: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (taskId: string) => void
  isSelected?: boolean
}

export function TaskCard({ 
  task, 
  onToggle, 
  onEdit, 
  onDelete,
  isSelected 
}: TaskCardProps) {
  const [isHovered, setIsHovered] = React.useState(false)

  const priorityColors = {
    urgent: 'bg-red-500/10 text-red-400 border-red-500/20',
    high: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    low: 'bg-gray-500/10 text-gray-400 border-gray-500/20'
  }

  const statusColors = {
    'backlog': 'text-gray-500',
    'todo': 'text-purple-400',
    'in-progress': 'text-blue-400',
    'done': 'text-emerald-400',
    'cancelled': 'text-red-400'
  }

  const statusIcons = {
    'backlog': Circle,
    'todo': Circle,
    'in-progress': Circle,
    'done': CheckCircle2,
    'cancelled': Circle
  }

  const StatusIcon = statusIcons[task.status]

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'group relative px-4 py-3 transition-all cursor-pointer',
        'hover:bg-[#1a1a1a] border-b border-[#1a1a1a]',
        isSelected && 'bg-[#1a1a1a]',
        task.status === 'done' && 'opacity-50'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onEdit?.(task)}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggle?.(task.id)
          }}
          className={cn(
            'transition-colors',
            statusColors[task.status]
          )}
        >
          <StatusIcon className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <span className={cn(
              'text-sm font-medium text-gray-200',
              task.status === 'done' && 'line-through text-gray-500'
            )}>
              {task.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className={cn(
            'px-2 py-0.5 rounded border',
            priorityColors[task.priority]
          )}>
            {task.priority}
          </span>

          {task.assignee && (
            <div className="flex items-center gap-1 text-gray-500">
              <User className="h-3 w-3" />
              <span>{task.assignee.split(' ')[0]}</span>
            </div>
          )}

          {task.labels.map((label) => (
            <div key={label} className="flex items-center gap-1 text-gray-500">
              <Hash className="h-3 w-3" />
              <span>{label}</span>
            </div>
          ))}

          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="h-3 w-3" />
            <span>{formatDate(task.updatedAt)}</span>
          </div>
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.1 }}
          onClick={(e) => {
            e.stopPropagation()
            onEdit?.(task)
          }}
          className="p-1 rounded hover:bg-[#262626] text-gray-500 hover:text-gray-300"
        >
          <MoreHorizontal className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.div>
  )
}