/**
 * @jest-environment node
 */

import { PUT, DELETE } from '../route'
import { taskStore } from '@/app/lib/store'

// Create mock request helper
const createMockRequest = (url: string, init?: RequestInit) => {
  const urlObj = new URL(url)
  return {
    url,
    method: init?.method || 'GET',
    body: init?.body,
    json: async () => {
      if (init?.body === 'invalid json') {
        throw new SyntaxError('Unexpected token')
      }
      return init?.body ? JSON.parse(init?.body) : {}
    },
    text: async () => init?.body || '',
  } as unknown as Request
}

describe('API Routes - /api/tasks/[id]', () => {
  let testTaskId: string

  beforeEach(() => {
    taskStore.reset()
    const task = taskStore.create({ title: 'Test Task', status: 'todo' })
    testTaskId = task.id
  })

  describe('PUT /api/tasks/[id]', () => {
    it('should update an existing task', async () => {
      const updateData = {
        title: 'Updated Task',
        priority: 'high',
      }

      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(data.title).toBe('Updated Task')
      expect(data.priority).toBe('high')
    })

    it('should update task status', async () => {
      const updateData = { status: 'done' }

      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(data.status).toBe('done')
      expect(data.completedAt).toBeDefined()
    })

    it('should return 404 for non-existent task', async () => {
      const updateData = { title: 'Updated' }

      const request = createMockRequest('http://localhost:3000/api/tasks/non-existent', {
        method: 'PUT',
        body: JSON.stringify(updateData),
      })

      const params = Promise.resolve({ id: 'non-existent' })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(data.error).toBe('Task not found')
    })

    it('should validate update data', async () => {
      const invalidData = { priority: 'invalid-priority' }

      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify(invalidData),
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(data.error).toBeDefined()
      expect(data.error).toContain('Invalid')
    })

    it('should handle invalid JSON', async () => {
      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: 'invalid json',
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await PUT(request, { params })
      const data = await response.json()

      // The actual error message from the route
      expect(data.error).toBe('Failed to update task')
    })

    it('should allow partial updates', async () => {
      const partialUpdate = { description: 'New description only' }

      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify(partialUpdate),
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await PUT(request, { params })
      const data = await response.json()

      expect(data.description).toBe('New description only')
      expect(data.title).toBe('Test Task') // Original title preserved
    })
  })

  describe('DELETE /api/tasks/[id]', () => {
    it('should delete an existing task', async () => {
      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'DELETE',
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await DELETE(request, { params })
      const data = await response.json()

      expect(data.success).toBe(true)

      // Verify task is deleted
      const deletedTask = taskStore.getById(testTaskId)
      expect(deletedTask).toBeUndefined()
    })

    it('should return 404 for non-existent task', async () => {
      const request = createMockRequest('http://localhost:3000/api/tasks/non-existent', {
        method: 'DELETE',
      })

      const params = Promise.resolve({ id: 'non-existent' })
      const response = await DELETE(request, { params })
      const data = await response.json()

      expect(data.error).toBe('Task not found')
    })

    it('should handle errors gracefully', async () => {
      jest.spyOn(taskStore, 'delete').mockImplementation(() => {
        throw new Error('Database error')
      })

      const request = createMockRequest(`http://localhost:3000/api/tasks/${testTaskId}`, {
        method: 'DELETE',
      })

      const params = Promise.resolve({ id: testTaskId })
      const response = await DELETE(request, { params })
      const data = await response.json()

      // The actual error message from the route
      expect(data.error).toBe('Failed to delete task')
    })
  })
})