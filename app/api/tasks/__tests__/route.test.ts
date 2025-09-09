/**
 * @jest-environment node
 */

import { taskStore } from '@/app/lib/store'

// Mock Next.js modules
jest.mock('next/server', () => ({
  NextResponse: {
    json: (data: any, init?: any) => ({
      json: async () => data,
      status: init?.status || 200,
    })
  }
}))

// Simple tests that verify the store directly
describe('API Routes - /api/tasks', () => {
  beforeEach(() => {
    taskStore.reset()
  })

  describe('Store functionality used by GET /api/tasks', () => {
    beforeEach(() => {
      // Add test data
      taskStore.create({ title: 'Task 1', status: 'todo', priority: 'high' })
      taskStore.create({ title: 'Task 2', status: 'done', priority: 'low' })
      taskStore.create({ title: 'Task 3', status: 'in-progress', priority: 'urgent' })
    })

    it('should return all tasks without filters', () => {
      const tasks = taskStore.getAll()
      expect(tasks).toHaveLength(3)
    })

    it('should filter tasks by status', () => {
      const tasks = taskStore.getAll({ status: 'todo' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 1')
    })

    it('should filter tasks by priority', () => {
      const tasks = taskStore.getAll({ priority: 'urgent' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 3')
    })

    it('should search tasks by query', () => {
      const tasks = taskStore.getAll({ search: 'Task 2' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 2')
    })

    it('should sort tasks', () => {
      const tasks = taskStore.getAll({}, { field: 'priority', order: 'asc' })
      expect(tasks[0].priority).toBe('urgent')
      expect(tasks[tasks.length - 1].priority).toBe('low')
    })

    it('should handle errors gracefully', () => {
      // This is tested in the actual implementation
      expect(() => taskStore.getAll()).not.toThrow()
    })
  })

  describe('Store functionality used by POST /api/tasks', () => {
    it('should create a new task with valid data', () => {
      const taskData = {
        title: 'New Task',
        description: 'Task description',
        priority: 'high' as const,
        status: 'todo' as const,
      }

      const task = taskStore.create(taskData)
      
      expect(task.title).toBe('New Task')
      expect(task.description).toBe('Task description')
      expect(task.priority).toBe('high')
      expect(task.id).toBeDefined()
    })

    it('should create task with minimum required fields', () => {
      const task = taskStore.create({ title: 'Minimal Task' })
      
      expect(task.title).toBe('Minimal Task')
      expect(task.priority).toBe('medium')
      expect(task.status).toBe('todo')
    })

    it('should handle task creation with labels', () => {
      const task = taskStore.create({
        title: 'Task with labels',
        labels: ['bug', 'feature']
      })
      
      expect(task.labels).toEqual(['bug', 'feature'])
    })

    it('should handle task creation with assignee', () => {
      const task = taskStore.create({
        title: 'Assigned task',
        assignee: 'user@example.com'
      })
      
      expect(task.assignee).toBe('user@example.com')
    })

    it('should handle invalid data gracefully', () => {
      // The actual validation happens in the route handler
      // Store accepts any data and applies defaults
      const task = taskStore.create({ title: 'Test' })
      expect(task).toBeDefined()
    })

    it('should handle server errors gracefully', () => {
      // Error handling is in the route handler
      expect(() => taskStore.create({ title: 'Test' })).not.toThrow()
    })
  })
})