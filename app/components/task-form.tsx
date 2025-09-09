'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { X, Hash } from 'lucide-react'
import { Task, CreateTaskInput, UpdateTaskInput } from '@/app/lib/types'
import { cn } from '@/app/lib/utils'

interface TaskFormProps {
  task?: Task
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => void
  onCancel: () => void
}

export function TaskForm({ task, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = React.useState(task?.title || '')
  const [description, setDescription] = React.useState(task?.description || '')
  const [priority, setPriority] = React.useState(task?.priority || 'medium')
  const [status, setStatus] = React.useState(task?.status || 'todo')
  const [assignee, setAssignee] = React.useState(task?.assignee || '')
  const [labels, setLabels] = React.useState<string[]>(task?.labels || [])
  const [newLabel, setNewLabel] = React.useState('')

  const titleRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    titleRef.current?.focus()
  }, [])

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel()
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        handleSubmit()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [title, description, priority, status, assignee, labels])

  const handleSubmit = () => {
    if (!title.trim()) return

    const data = {
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      assignee: assignee.trim() || undefined,
      labels
    }

    onSubmit(data)
  }

  const addLabel = () => {
    if (newLabel && !labels.includes(newLabel)) {
      setLabels([...labels, newLabel])
      setNewLabel('')
    }
  }

  const removeLabel = (label: string) => {
    setLabels(labels.filter(l => l !== label))
  }

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 20 }}
      className="fixed right-0 top-0 z-50 h-full w-full max-w-lg border-l border-[#1a1a1a] bg-[#0a0a0a] shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#1a1a1a] px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-100">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button 
            onClick={onCancel}
            className="p-1 rounded hover:bg-[#1a1a1a] text-gray-400 hover:text-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-6">
            <div>
              <input
                ref={titleRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent text-lg font-medium text-gray-100 placeholder-gray-500 focus:outline-none"
                placeholder="Task title..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md bg-[#1a1a1a] border border-[#262626] px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400 resize-none"
                rows={4}
                placeholder="Add a description for this task..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Task['status'])}
                  className="w-full rounded-md bg-[#1a1a1a] border border-[#262626] px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-400"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Task['priority'])}
                  className="w-full rounded-md bg-[#1a1a1a] border border-[#262626] px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-400"
                >
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Assignee</label>
              <input
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full rounded-md bg-[#1a1a1a] border border-[#262626] px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="Assign to..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Labels</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {labels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1a1a1a] text-xs text-gray-300"
                  >
                    <Hash className="h-3 w-3" />
                    {label}
                    <button
                      onClick={() => removeLabel(label)}
                      className="ml-1 hover:text-red-400"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLabel())}
                className="w-full rounded-md bg-[#1a1a1a] border border-[#262626] px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
                placeholder="Add label..."
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#1a1a1a] px-6 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm rounded-md bg-[#1a1a1a] hover:bg-[#262626] text-gray-300 transition-colors"
            >
              Cancel
            </button>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">⌘ + Enter</span>
              <button
                onClick={handleSubmit}
                disabled={!title.trim()}
                className="px-4 py-2 text-sm rounded-md bg-white hover:bg-gray-100 text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {task ? 'Update' : 'Create'} Task
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}