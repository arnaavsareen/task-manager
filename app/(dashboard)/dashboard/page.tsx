'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Filter, Search, ChevronDown, Circle, CheckCircle2, Calendar, Tag, User, Clock, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { Task, TaskFilter } from '@/app/lib/types'
import { TaskForm } from '@/app/components/task-form'
import { cn, formatDate } from '@/app/lib/utils'

export default function DashboardPage() {
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [loading, setLoading] = React.useState(true)
  const [showTaskForm, setShowTaskForm] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | undefined>()
  const [filter, setFilter] = React.useState<TaskFilter>({})
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showStatusFilter, setShowStatusFilter] = React.useState(false)
  const [showPriorityFilter, setShowPriorityFilter] = React.useState(false)
  const [showMobileSearch, setShowMobileSearch] = React.useState(false)

  React.useEffect(() => {
    fetchTasks()
  }, [filter, searchQuery])

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'c' && !e.metaKey && !e.ctrlKey && !showTaskForm && !editingTask) {
        e.preventDefault()
        setShowTaskForm(true)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showTaskForm, editingTask])

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams()
      if (filter.status) params.append('status', filter.status)
      if (filter.priority) params.append('priority', filter.priority)
      if (searchQuery) params.append('search', searchQuery)
      params.append('sort', 'createdAt')
      params.append('order', 'desc')

      const response = await fetch(`/api/tasks?${params}`)
      if (!response.ok) throw new Error('Failed to fetch tasks')
      
      const data = await response.json()
      setTasks(data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTask = async (data: any) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to create task')

      const newTask = await response.json()
      setTasks([newTask, ...tasks])
      setShowTaskForm(false)
      toast.success('Task created successfully')
    } catch (error) {
      console.error('Error creating task:', error)
      toast.error('Failed to create task')
    }
  }

  const handleUpdateTask = async (data: any) => {
    if (!editingTask) return

    try {
      const response = await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to update task')

      const updatedTask = await response.json()
      setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t))
      setEditingTask(undefined)
      toast.success('Task updated successfully')
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Failed to update task')
    }
  }

  const handleToggleTask = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    const newStatus = task.status === 'done' ? 'todo' : 'done'

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) throw new Error('Failed to update task')

      const updatedTask = await response.json()
      setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t))
      
      if (newStatus === 'done') {
        toast.success('Task completed!')
      }
    } catch (error) {
      console.error('Error toggling task:', error)
      toast.error('Failed to update task')
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete task')

      setTasks(tasks.filter(t => t.id !== taskId))
      toast.success('Task deleted successfully')
    } catch (error) {
      console.error('Error deleting task:', error)
      toast.error('Failed to delete task')
    }
  }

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

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'backlog', label: 'Backlog' },
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
  ]

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ]

  return (
    <div className="flex h-full flex-col bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-[#1a1a1a] px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-xl font-semibold text-gray-100 pl-11 md:pl-0">All Tasks</h1>
          
          {/* Desktop Filters */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Status Filter */}
            <div className="relative">
              <button 
                onClick={() => setShowStatusFilter(!showStatusFilter)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-[#1a1a1a]/60 hover:bg-[#1a1a1a] transition-colors text-gray-400"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>{filter.status || 'Status'}</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              {showStatusFilter && (
                <div className="absolute top-full mt-1 right-0 w-48 rounded-md bg-[#1a1a1a] border border-[#262626] py-1 z-50">
                  {statusOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setFilter({ ...filter, status: option.value as any })
                        setShowStatusFilter(false)
                      }}
                      className={cn(
                        'w-full text-left px-3 py-1.5 text-sm hover:bg-[#262626] transition-colors',
                        filter.status === option.value ? 'text-white' : 'text-gray-400'
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Priority Filter */}
            <div className="relative">
              <button 
                onClick={() => setShowPriorityFilter(!showPriorityFilter)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-[#1a1a1a]/60 hover:bg-[#1a1a1a] transition-colors text-gray-400"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>{filter.priority || 'Priority'}</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              {showPriorityFilter && (
                <div className="absolute top-full mt-1 right-0 w-48 rounded-md bg-[#1a1a1a] border border-[#262626] py-1 z-50">
                  {priorityOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setFilter({ ...filter, priority: option.value as any })
                        setShowPriorityFilter(false)
                      }}
                      className={cn(
                        'w-full text-left px-3 py-1.5 text-sm hover:bg-[#262626] transition-colors',
                        filter.priority === option.value ? 'text-white' : 'text-gray-400'
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 rounded-md bg-[#1a1a1a]/60 border border-[#262626]/50 pl-9 pr-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
              />
            </div>

            {/* New Task Button */}
            <button
              onClick={() => setShowTaskForm(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-white hover:bg-gray-100 text-black transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          </div>
          
          {/* Mobile Filters */}
          <div className="flex sm:hidden flex-col gap-2 w-full">
            {/* Mobile Search Bar - Conditionally shown */}
            {showMobileSearch && (
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={() => setTimeout(() => setShowMobileSearch(false), 200)}
                  autoFocus
                  className="w-full rounded-md bg-[#1a1a1a]/60 border border-[#262626]/50 pl-9 pr-10 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                />
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setShowMobileSearch(false)
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            
            {/* Filter Buttons Row */}
            <div className="flex items-center gap-2 w-full">
              <div className="flex gap-2 flex-1">
                {/* Status Filter */}
                <div className="relative flex-1">
                  <button 
                    onClick={() => setShowStatusFilter(!showStatusFilter)}
                    className="w-full flex items-center justify-between gap-1 px-2.5 py-2 text-xs rounded-md bg-[#1a1a1a]/60 hover:bg-[#1a1a1a] transition-colors text-gray-400"
                  >
                    <Filter className="h-3 w-3" />
                    <span className="flex-1 text-left">{filter.status ? filter.status.charAt(0).toUpperCase() + filter.status.slice(1).replace('-', ' ') : 'Status'}</span>
                    <ChevronDown className="h-2.5 w-2.5" />
                  </button>
                  {showStatusFilter && (
                    <div className="absolute top-full mt-1 left-0 right-0 w-full rounded-md bg-[#1a1a1a] border border-[#262626] py-1 z-50">
                      {statusOptions.map(option => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setFilter({ ...filter, status: option.value as any })
                            setShowStatusFilter(false)
                          }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-xs hover:bg-[#262626] transition-colors',
                            filter.status === option.value ? 'text-white' : 'text-gray-400'
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Priority Filter */}
                <div className="relative flex-1">
                  <button 
                    onClick={() => setShowPriorityFilter(!showPriorityFilter)}
                    className="w-full flex items-center justify-between gap-1 px-2.5 py-2 text-xs rounded-md bg-[#1a1a1a]/60 hover:bg-[#1a1a1a] transition-colors text-gray-400"
                  >
                    <Filter className="h-3 w-3" />
                    <span className="flex-1 text-left">{filter.priority ? filter.priority.charAt(0).toUpperCase() + filter.priority.slice(1) : 'Priority'}</span>
                    <ChevronDown className="h-2.5 w-2.5" />
                  </button>
                  {showPriorityFilter && (
                    <div className="absolute top-full mt-1 left-0 right-0 w-full rounded-md bg-[#1a1a1a] border border-[#262626] py-1 z-50">
                      {priorityOptions.map(option => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setFilter({ ...filter, priority: option.value as any })
                            setShowPriorityFilter(false)
                          }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-xs hover:bg-[#262626] transition-colors',
                            filter.priority === option.value ? 'text-white' : 'text-gray-400'
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Search Toggle Button - Mobile */}
              <button
                onClick={() => setShowMobileSearch(!showMobileSearch)}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  searchQuery ? "bg-blue-500/20 text-blue-400" : "bg-[#1a1a1a]/60 hover:bg-[#1a1a1a] text-gray-400"
                )}
              >
                <Search className="h-3.5 w-3.5" />
              </button>

              {/* New Task Button - Mobile */}
              <button
                onClick={() => setShowTaskForm(true)}
                className="p-2 rounded-md bg-white hover:bg-gray-100 text-black transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Task Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500 text-sm">Loading tasks...</div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-gray-500 mb-4 text-sm">
              {searchQuery || filter.status || filter.priority 
                ? 'No tasks found matching your filters' 
                : 'No tasks yet'}
            </div>
            {!searchQuery && !filter.status && !filter.priority && (
              <button
                onClick={() => setShowTaskForm(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-white hover:bg-gray-100 text-black transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create your first task
              </button>
            )}
          </div>
        ) : (
          <div className="min-w-full">
            {/* Table Header - Desktop Only */}
            <div className="hidden lg:block sticky top-0 z-10 bg-[#0a0a0a] border-b border-[#1a1a1a]">
              <div className="grid grid-cols-[40px_1fr_100px_140px_140px_1fr_140px] gap-4 px-6 py-3 text-xs text-gray-500 font-medium">
                <div></div>
                <div>Title</div>
                <div className="text-center">Priority</div>
                <div className="text-center">Status</div>
                <div className="text-center">Assignee</div>
                <div>Tags</div>
                <div className="text-right">Timeline</div>
              </div>
            </div>

            {/* Table Body */}
            <AnimatePresence mode="popLayout">
              {tasks.map((task) => {
                const StatusIcon = statusIcons[task.status]
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      'border-b border-[#1a1a1a] hover:bg-[#1a1a1a] cursor-pointer transition-colors',
                      task.status === 'done' && 'opacity-50'
                    )}
                    onClick={() => setEditingTask(task)}
                  >
                    {/* Desktop Layout */}
                    <div className="hidden lg:grid grid-cols-[40px_1fr_100px_140px_140px_1fr_140px] gap-4 items-center px-6 py-3">
                    <div className="flex justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleTask(task.id)
                        }}
                        className={cn('transition-colors', statusColors[task.status])}
                      >
                        <StatusIcon className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <div className="min-w-0">
                      <span className={cn(
                        'text-sm font-medium text-gray-200 block truncate',
                        task.status === 'done' && 'line-through text-gray-500'
                      )}>
                        {task.title}
                      </span>
                      {task.description && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-center">
                      <span className={cn(
                        'inline-flex px-2 py-1 rounded text-xs border capitalize',
                        priorityColors[task.priority]
                      )}>
                        {task.priority === 'urgent' ? 'Urgent' : 
                         task.priority === 'high' ? 'High' :
                         task.priority === 'medium' ? 'Medium' : 'Low'}
                      </span>
                    </div>

                    <div className="flex justify-center">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded text-xs capitalize',
                        statusColors[task.status]
                      )}>
                        <StatusIcon className="h-3 w-3" />
                        {task.status === 'backlog' ? 'Backlog' :
                         task.status === 'todo' ? 'To Do' :
                         task.status === 'in-progress' ? 'In Progress' :
                         task.status === 'done' ? 'Done' : 'Cancelled'}
                      </span>
                    </div>

                    <div className="flex justify-center">
                      {task.assignee && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          <User className="h-3 w-3" />
                          <span>{task.assignee.split(' ')[0]}</span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap gap-1">
                        {task.labels.map((label) => (
                          <span
                            key={label}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1a1a1a] text-xs text-gray-400"
                          >
                            <Tag className="h-3 w-3" />
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>

                      <div className="flex items-center justify-end gap-3">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(task.updatedAt)}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteTask(task.id)
                          }}
                          className="text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Mobile Layout */}
                    <div className="lg:hidden px-4 py-3">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggleTask(task.id)
                          }}
                          className={cn('mt-1', statusColors[task.status])}
                        >
                          <StatusIcon className="h-5 w-5" />
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <h3 className={cn(
                                'font-medium text-gray-200',
                                task.status === 'done' && 'line-through text-gray-500'
                              )}>
                                {task.title}
                              </h3>
                              {task.description && (
                                <p className="text-sm text-gray-500 mt-1">
                                  {task.description}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteTask(task.id)
                              }}
                              className="text-gray-500 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span className={cn(
                              'inline-flex px-2 py-0.5 rounded text-xs border capitalize',
                              priorityColors[task.priority]
                            )}>
                              {task.priority}
                            </span>
                            <span className={cn(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs capitalize',
                              statusColors[task.status]
                            )}>
                              {task.status.replace('-', ' ')}
                            </span>
                            {task.assignee && (
                              <div className="flex items-center gap-1 text-xs text-gray-400">
                                <User className="h-3 w-3" />
                                <span>{task.assignee.split(' ')[0]}</span>
                              </div>
                            )}
                            {task.labels.map((label) => (
                              <span
                                key={label}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1a1a1a] text-xs text-gray-400"
                              >
                                <Tag className="h-3 w-3" />
                                {label}
                              </span>
                            ))}
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{formatDate(task.updatedAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Task Form */}
      <AnimatePresence>
        {(showTaskForm || editingTask) && (
          <TaskForm
            task={editingTask}
            onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
            onCancel={() => {
              setShowTaskForm(false)
              setEditingTask(undefined)
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}