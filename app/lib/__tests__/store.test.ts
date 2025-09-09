import { taskStore } from '../store'
import { CreateTaskInput, UpdateTaskInput } from '../types'

describe('TaskStore', () => {
  beforeEach(() => {
    // Reset store before each test
    taskStore.reset()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('create', () => {
    it('should create a new task with provided data', () => {
      const taskData: CreateTaskInput = {
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high',
        status: 'todo',
        labels: ['test', 'unit'],
        assignee: 'test@example.com',
      }

      const task = taskStore.create(taskData)

      expect(task).toMatchObject({
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high',
        status: 'todo',
        labels: ['test', 'unit'],
        assignee: 'test@example.com',
      })
      expect(task.id).toBeDefined()
      expect(task.createdAt).toBeInstanceOf(Date)
      expect(task.updatedAt).toBeInstanceOf(Date)
    })

    it('should use default values when not provided', () => {
      const taskData: CreateTaskInput = {
        title: 'Minimal Task',
      }

      const task = taskStore.create(taskData)

      expect(task.description).toBe('')
      expect(task.priority).toBe('medium')
      expect(task.status).toBe('todo')
      expect(task.labels).toEqual([])
      expect(task.assignee).toBeUndefined()
    })
  })

  describe('getById', () => {
    it('should retrieve a task by ID', () => {
      const created = taskStore.create({ title: 'Find Me' })
      const found = taskStore.getById(created.id)

      expect(found).toEqual(created)
    })

    it('should return undefined for non-existent ID', () => {
      const found = taskStore.getById('non-existent-id')
      expect(found).toBeUndefined()
    })
  })

  describe('update', () => {
    it('should update task fields', () => {
      const task = taskStore.create({ title: 'Original Title' })
      const originalTime = task.updatedAt.getTime()
      
      // Add small delay to ensure time difference
      jest.advanceTimersByTime(1)
      
      const updateData: UpdateTaskInput = {
        title: 'Updated Title',
        priority: 'urgent',
      }

      const updated = taskStore.update(task.id, updateData)

      expect(updated?.title).toBe('Updated Title')
      expect(updated?.priority).toBe('urgent')
      expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(originalTime)
    })

    it('should set completedAt when status changes to done', () => {
      const task = taskStore.create({ title: 'Task', status: 'todo' })
      
      const updated = taskStore.update(task.id, { status: 'done' })

      expect(updated?.status).toBe('done')
      expect(updated?.completedAt).toBeInstanceOf(Date)
    })

    it('should clear completedAt when status changes from done', () => {
      const task = taskStore.create({ title: 'Task', status: 'done' })
      taskStore.update(task.id, { status: 'done' }) // Set completedAt
      
      const updated = taskStore.update(task.id, { status: 'todo' })

      expect(updated?.status).toBe('todo')
      expect(updated?.completedAt).toBeUndefined()
    })

    it('should return undefined for non-existent task', () => {
      const updated = taskStore.update('non-existent', { title: 'New' })
      expect(updated).toBeUndefined()
    })
  })

  describe('delete', () => {
    it('should delete a task', () => {
      const task = taskStore.create({ title: 'Delete Me' })
      
      const deleted = taskStore.delete(task.id)
      
      expect(deleted).toBe(true)
      expect(taskStore.getById(task.id)).toBeUndefined()
    })

    it('should return false for non-existent task', () => {
      const deleted = taskStore.delete('non-existent')
      expect(deleted).toBe(false)
    })
  })

  describe('getAll', () => {
    beforeEach(() => {
      taskStore.create({ title: 'Task 1', status: 'todo', priority: 'high' })
      taskStore.create({ title: 'Task 2', status: 'done', priority: 'low' })
      taskStore.create({ title: 'Task 3', status: 'in-progress', priority: 'urgent' })
    })

    it('should return all tasks without filters', () => {
      const tasks = taskStore.getAll()
      expect(tasks).toHaveLength(3)
    })

    it('should filter by status', () => {
      const tasks = taskStore.getAll({ status: 'todo' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 1')
    })

    it('should filter by priority', () => {
      const tasks = taskStore.getAll({ priority: 'high' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 1')
    })

    it('should filter by search query', () => {
      const tasks = taskStore.getAll({ search: 'Task 2' })
      expect(tasks).toHaveLength(1)
      expect(tasks[0].title).toBe('Task 2')
    })

    it('should sort by priority', () => {
      const tasks = taskStore.getAll({}, { field: 'priority', order: 'asc' })
      expect(tasks[0].priority).toBe('urgent')
      expect(tasks[2].priority).toBe('low')
    })

    it('should sort by title', () => {
      const tasks = taskStore.getAll({}, { field: 'title', order: 'asc' })
      expect(tasks[0].title).toBe('Task 1')
      expect(tasks[2].title).toBe('Task 3')
    })
  })

  describe('getStats', () => {
    beforeEach(() => {
      taskStore.create({ title: 'Task 1', status: 'todo', priority: 'high' })
      taskStore.create({ title: 'Task 2', status: 'done', priority: 'low' })
      taskStore.create({ title: 'Task 3', status: 'in-progress', priority: 'urgent' })
      taskStore.create({ title: 'Task 4', status: 'done', priority: 'medium' })
    })

    it('should calculate correct statistics', () => {
      const stats = taskStore.getStats()

      expect(stats.total).toBe(4)
      expect(stats.byStatus.todo).toBe(1)
      expect(stats.byStatus.done).toBe(2)
      expect(stats.byStatus['in-progress']).toBe(1)
      expect(stats.byPriority.urgent).toBe(1)
      expect(stats.byPriority.high).toBe(1)
      expect(stats.byPriority.medium).toBe(1)
      expect(stats.byPriority.low).toBe(1)
      expect(stats.completionRate).toBe(50) // 2 done out of 4
    })

    it('should handle empty store', () => {
      taskStore.reset()
      const stats = taskStore.getStats()

      expect(stats.total).toBe(0)
      expect(stats.completionRate).toBe(0)
      expect(stats.overdueCount).toBe(0)
    })
  })

  describe('Performance', () => {
    it('should maintain O(1) lookup performance', () => {
      const iterations = 1000
      const taskIds: string[] = []

      // Add many tasks
      for (let i = 0; i < iterations; i++) {
        const task = taskStore.create({ title: `Task ${i}` })
        taskIds.push(task.id)
      }

      // Measure lookup time for middle element
      const middleId = taskIds[Math.floor(iterations / 2)]
      const start = performance.now()
      taskStore.getById(middleId)
      const end = performance.now()

      // Should be sub-millisecond even with many tasks
      expect(end - start).toBeLessThan(1)
    })
  })
})