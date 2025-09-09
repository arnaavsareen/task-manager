export interface Task {
  id: string
  title: string
  description: string
  priority: 'urgent' | 'high' | 'medium' | 'low'
  status: 'backlog' | 'todo' | 'in-progress' | 'done' | 'cancelled'
  labels: string[]
  assignee?: string
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
  createdBy: string
}

export interface TaskStats {
  total: number
  byStatus: Record<Task['status'], number>
  byPriority: Record<Task['priority'], number>
  completionRate: number
  recentlyCompleted: number
  overdueCount: number
}

export interface CreateTaskInput {
  title: string
  description?: string
  priority?: Task['priority']
  status?: Task['status']
  labels?: string[]
  assignee?: string
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  priority?: Task['priority']
  status?: Task['status']
  labels?: string[]
  assignee?: string
}

export interface TaskFilter {
  status?: Task['status']
  priority?: Task['priority']
  assignee?: string
  labels?: string[]
  search?: string
}

export interface SortOptions {
  field: 'createdAt' | 'updatedAt' | 'priority' | 'title'
  order: 'asc' | 'desc'
}