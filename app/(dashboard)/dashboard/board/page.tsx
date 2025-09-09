'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Circle, CheckCircle2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Task } from '@/app/lib/types'
import { TaskForm } from '@/app/components/task-form'
import { cn } from '@/app/lib/utils'

const columns = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-500' },
  { id: 'todo', title: 'To Do', color: 'bg-purple-500' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'done', title: 'Done', color: 'bg-emerald-500' },
]

export default function BoardPage() {
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [loading, setLoading] = React.useState(true)
  const [showTaskForm, setShowTaskForm] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | undefined>()
  const [draggedTask, setDraggedTask] = React.useState<Task | null>(null)
  const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(null)

  React.useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      const data = await response.json()
      setTasks(data)
    } catch (error) {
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
      setTasks([...tasks, newTask])
      setShowTaskForm(false)
      toast.success('Task created successfully')
    } catch (error) {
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
      toast.success(newStatus === 'done' ? 'Task completed!' : 'Task reopened')
    } catch (error) {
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
      toast.error('Failed to delete task')
    }
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverColumn(columnId)
  }

  const handleDragLeave = () => {
    setDragOverColumn(null)
  }

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault()
    setDragOverColumn(null)
    
    if (!draggedTask || draggedTask.status === newStatus) {
      setDraggedTask(null)
      return
    }

    try {
      const response = await fetch(`/api/tasks/${draggedTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) throw new Error('Failed to update task')

      const updatedTask = await response.json()
      setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t))
      toast.success('Task moved successfully')
    } catch (error) {
      toast.error('Failed to move task')
    }
    
    setDraggedTask(null)
  }

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status)
  }

  const statusIcons = {
    'backlog': Circle,
    'todo': Circle,
    'in-progress': Circle,
    'done': CheckCircle2,
  }

  const statusColors = {
    'backlog': 'text-gray-500',
    'todo': 'text-purple-400',
    'in-progress': 'text-blue-400',
    'done': 'text-emerald-400',
  }

  return (
    <div className="flex h-full flex-col bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-[#1a1a1a] px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="pl-11 md:pl-0">
            <h1 className="text-lg md:text-xl font-semibold text-gray-100">Board View</h1>
          </div>
          <button
            onClick={() => setShowTaskForm(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-white hover:bg-gray-100 text-black transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">New Task</span>
          </button>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-hidden p-4 md:p-6">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500 text-sm">Loading board...</div>
          </div>
        ) : (
          <>
            {/* Mobile View - Vertical Scroll with Drag & Drop */}
            <div className="md:hidden overflow-y-auto h-full">
              <div className="space-y-4 pb-4">
                {columns.map((column) => (
                  <div key={column.id} className="bg-[#0a0a0a]">
                    <div className="sticky top-0 z-10 bg-[#0a0a0a] border-b border-[#1a1a1a] p-3">
                      <div className="flex items-center gap-2">
                        <span className={cn('h-2 w-2 rounded-full flex-shrink-0', column.color)} />
                        <h3 className="font-medium text-gray-200">{column.title}</h3>
                        <span className="text-xs text-gray-500 bg-[#1a1a1a] px-1.5 py-0.5 rounded">
                          {getTasksByStatus(column.id).length}
                        </span>
                      </div>
                    </div>
                    
                    <div 
                      className={cn(
                        "p-3 space-y-2 min-h-[100px] transition-colors",
                        dragOverColumn === column.id && "bg-[#262626]/20 rounded-lg"
                      )}
                      onDragOver={(e) => handleDragOver(e, column.id)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, column.id)}
                    >
                    {getTasksByStatus(column.id).map((task) => {
                      const StatusIcon = statusIcons[task.status as keyof typeof statusIcons] || Circle
                      return (
                        <motion.div
                          key={task.id}
                          layout
                          layoutId={`mobile-${task.id}`}
                          draggable
                          onDragStart={(e: any) => handleDragStart(e, task)}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className={cn(
                            "rounded-md bg-[#1a1a1a] border border-[#262626] p-3 cursor-move touch-none group",
                            draggedTask?.id === task.id && "opacity-50"
                          )}
                          onClick={() => setEditingTask(task)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-2 flex-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleTask(task.id)
                                }}
                                className={cn('mt-0.5', statusColors[task.status as keyof typeof statusColors])}
                              >
                                <StatusIcon className="h-3.5 w-3.5" />
                              </button>
                              <h4 className={cn(
                                'text-sm font-medium text-gray-200 line-clamp-2',
                                task.status === 'done' && 'line-through text-gray-500'
                              )}>
                                {task.title}
                              </h4>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteTask(task.id)
                              }}
                              className="text-gray-500 hover:text-red-500 transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          
                          {task.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 mb-2 ml-5">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-2 ml-5">
                            {task.priority !== 'medium' && (
                              <span className={cn(
                                'inline-flex px-1.5 py-0.5 rounded text-xs capitalize',
                                task.priority === 'urgent' && 'bg-red-500/10 text-red-400',
                                task.priority === 'high' && 'bg-orange-500/10 text-orange-400',
                                task.priority === 'low' && 'bg-gray-500/10 text-gray-400'
                              )}>
                                {task.priority === 'urgent' ? 'Urgent' : 
                                 task.priority === 'high' ? 'High' : 'Low'}
                              </span>
                            )}
                            {task.assignee && (
                              <span className="text-xs text-gray-400">
                                {task.assignee.split(' ')[0]}
                              </span>
                            )}
                            {task.labels.length > 0 && (
                              <span className="text-xs text-gray-500">
                                #{task.labels[0]}
                                {task.labels.length > 1 && ` +${task.labels.length - 1}`}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                    
                      {getTasksByStatus(column.id).length === 0 && (
                        <div className="text-center py-8 text-gray-500 text-xs">
                          {dragOverColumn === column.id ? 'Drop here' : 'No tasks'}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop View - Horizontal Columns */}
            <div className="hidden md:flex gap-4 h-full">
              {columns.map((column) => (
                <div
                  key={column.id}
                  className="flex-1 flex flex-col min-w-[280px] max-w-[400px]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', column.color)} />
                      <h3 className="font-medium text-gray-200">{column.title}</h3>
                      <span className="text-xs text-gray-500 bg-[#1a1a1a] px-1.5 py-0.5 rounded">
                        {getTasksByStatus(column.id).length}
                      </span>
                    </div>
                  </div>

                  <div 
                    className={cn(
                      "flex-1 overflow-y-auto space-y-2 rounded-lg bg-[#1a1a1a]/50 p-2 scrollbar-thin transition-colors",
                      dragOverColumn === column.id && "bg-[#262626]/30 ring-1 ring-gray-600"
                    )}
                    onDragOver={(e) => handleDragOver(e, column.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, column.id)}
                  >
                    {getTasksByStatus(column.id).map((task) => {
                      const StatusIcon = statusIcons[task.status as keyof typeof statusIcons] || Circle
                      return (
                        <motion.div
                          key={task.id}
                          layout
                          layoutId={`desktop-${task.id}`}
                          draggable
                          onDragStart={(e: any) => handleDragStart(e, task)}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className={cn(
                            "rounded-md bg-[#1a1a1a] border border-[#262626] p-3 cursor-move hover:bg-[#262626] transition-colors group",
                            draggedTask?.id === task.id && "opacity-50"
                          )}
                          onClick={() => setEditingTask(task)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-2 flex-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleTask(task.id)
                                }}
                                className={cn('mt-0.5', statusColors[task.status as keyof typeof statusColors])}
                              >
                                <StatusIcon className="h-3.5 w-3.5" />
                              </button>
                              <h4 className={cn(
                                'text-sm font-medium text-gray-200 line-clamp-2',
                                task.status === 'done' && 'line-through text-gray-500'
                              )}>
                                {task.title}
                              </h4>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteTask(task.id)
                              }}
                              className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          
                          {task.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 mb-2 ml-5">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-2 ml-5">
                            {task.priority !== 'medium' && (
                              <span className={cn(
                                'inline-flex px-1.5 py-0.5 rounded text-xs capitalize',
                                task.priority === 'urgent' && 'bg-red-500/10 text-red-400',
                                task.priority === 'high' && 'bg-orange-500/10 text-orange-400',
                                task.priority === 'low' && 'bg-gray-500/10 text-gray-400'
                              )}>
                                {task.priority === 'urgent' ? 'Urgent' : 
                                 task.priority === 'high' ? 'High' : 'Low'}
                              </span>
                            )}
                            {task.assignee && (
                              <span className="text-xs text-gray-400">
                                {task.assignee.split(' ')[0]}
                              </span>
                            )}
                            {task.labels.length > 0 && (
                              <span className="text-xs text-gray-500">
                                #{task.labels[0]}
                                {task.labels.length > 1 && ` +${task.labels.length - 1}`}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                    
                    {getTasksByStatus(column.id).length === 0 && (
                      <div className="text-center py-12 text-gray-500 text-xs">
                        Drop tasks here
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Task Form */}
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
    </div>
  )
}