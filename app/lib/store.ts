import { Task, TaskStats, CreateTaskInput, UpdateTaskInput, TaskFilter, SortOptions } from './types'

class TaskStore {
  private static instance: TaskStore
  private tasks: Map<string, Task>
  private initialized: boolean = false

  private constructor() {
    this.tasks = new Map()
  }

  public static getInstance(): TaskStore {
    if (!TaskStore.instance) {
      TaskStore.instance = new TaskStore()
    }
    return TaskStore.instance
  }

  private initializeDemoData() {
    // Production ready - no mock data
    this.initialized = true
  }

  public getAll(filter?: TaskFilter, sort?: SortOptions): Task[] {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    
    let tasks = Array.from(this.tasks.values())

    // Apply filters
    if (filter) {
      if (filter.status) {
        tasks = tasks.filter(task => task.status === filter.status)
      }
      if (filter.priority) {
        tasks = tasks.filter(task => task.priority === filter.priority)
      }
      if (filter.assignee) {
        tasks = tasks.filter(task => task.assignee === filter.assignee)
      }
      if (filter.labels && filter.labels.length > 0) {
        tasks = tasks.filter(task => 
          filter.labels!.some(label => task.labels.includes(label))
        )
      }
      if (filter.search) {
        const searchLower = filter.search.toLowerCase()
        tasks = tasks.filter(task => 
          task.title.toLowerCase().includes(searchLower) ||
          task.description.toLowerCase().includes(searchLower)
        )
      }
    }

    // Apply sorting
    if (sort) {
      tasks.sort((a, b) => {
        let comparison = 0
        
        switch (sort.field) {
          case 'createdAt':
            comparison = a.createdAt.getTime() - b.createdAt.getTime()
            break
          case 'updatedAt':
            comparison = a.updatedAt.getTime() - b.updatedAt.getTime()
            break
          case 'priority':
            const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
            comparison = priorityOrder[a.priority] - priorityOrder[b.priority]
            break
          case 'title':
            comparison = a.title.localeCompare(b.title)
            break
        }
        
        return sort.order === 'asc' ? comparison : -comparison
      })
    }

    return tasks
  }

  public getById(id: string): Task | undefined {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    return this.tasks.get(id)
  }

  public create(input: CreateTaskInput): Task {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    
    const id = `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const now = new Date()
    
    const task: Task = {
      id,
      title: input.title,
      description: input.description || '',
      priority: input.priority || 'medium',
      status: input.status || 'todo',
      labels: input.labels || [],
      assignee: input.assignee,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Current User'
    }
    
    this.tasks.set(id, task)
    return task
  }

  public update(id: string, input: UpdateTaskInput): Task | undefined {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    
    const task = this.tasks.get(id)
    if (!task) return undefined
    
    const updatedTask: Task = {
      ...task,
      ...input,
      updatedAt: new Date()
    }
    
    // Handle status change to done
    if (input.status === 'done' && task.status !== 'done') {
      updatedTask.completedAt = new Date()
    } else if (input.status !== 'done' && task.status === 'done') {
      updatedTask.completedAt = undefined
    }
    
    this.tasks.set(id, updatedTask)
    return updatedTask
  }

  public delete(id: string): boolean {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    return this.tasks.delete(id)
  }

  public getStats(): TaskStats {
    if (!this.initialized) {
      this.initializeDemoData()
    }
    
    const tasks = Array.from(this.tasks.values())
    const now = new Date()
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    
    const byStatus: Record<Task['status'], number> = {
      backlog: 0,
      todo: 0,
      'in-progress': 0,
      done: 0,
      cancelled: 0
    }
    
    const byPriority: Record<Task['priority'], number> = {
      urgent: 0,
      high: 0,
      medium: 0,
      low: 0
    }
    
    let recentlyCompleted = 0
    let overdueCount = 0
    
    tasks.forEach(task => {
      byStatus[task.status]++
      byPriority[task.priority]++
      
      if (task.status === 'done' && task.completedAt && task.completedAt > oneDayAgo) {
        recentlyCompleted++
      }
      
      // Count overdue (urgent tasks older than 2 days that aren't done)
      if (task.priority === 'urgent' && task.status !== 'done' && task.status !== 'cancelled') {
        const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
        if (task.createdAt < twoDaysAgo) {
          overdueCount++
        }
      }
    })
    
    const total = tasks.length
    const completionRate = total > 0 ? (byStatus.done / total) * 100 : 0
    
    return {
      total,
      byStatus,
      byPriority,
      completionRate,
      recentlyCompleted,
      overdueCount
    }
  }

  public reset(): void {
    this.tasks.clear()
    this.initialized = false
  }
}

export const taskStore = TaskStore.getInstance()