import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskForm } from '../task-form'
import { Task } from '@/app/lib/types'

describe('TaskForm', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Create Mode', () => {
    it('should render form with empty fields', () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      expect(screen.getByPlaceholderText('Task title...')).toHaveValue('')
      expect(screen.getByPlaceholderText('Add a description for this task...')).toHaveValue('')
      // Check that both selects are rendered with correct defaults
      const selects = screen.getAllByRole('combobox')
      expect(selects).toHaveLength(2)
      expect(selects[0]).toHaveValue('todo') // Status select
      expect(selects[1]).toHaveValue('medium') // Priority select
    })

    it('should call onSubmit with form data when submitted', async () => {
      const user = userEvent.setup()
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      const titleInput = screen.getByPlaceholderText('Task title...')
      const descriptionInput = screen.getByPlaceholderText('Add a description for this task...')

      await user.type(titleInput, 'New Task')
      await user.type(descriptionInput, 'Task description')

      // Change priority (second select is priority)
      const selects = screen.getAllByRole('combobox')
      await user.selectOptions(selects[1], 'high')

      // Submit form
      const submitButton = screen.getByRole('button', { name: /create task/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: 'New Task',
          description: 'Task description',
          priority: 'high',
          status: 'todo',
          labels: [],
          assignee: undefined,
        })
      })
    })

    it('should validate required title field', async () => {
      const user = userEvent.setup()
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      const submitButton = screen.getByRole('button', { name: /create task/i })
      await user.click(submitButton)

      // Should not submit with empty title
      expect(mockOnSubmit).not.toHaveBeenCalled()
    })

    it('should call onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup()
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      const cancelButton = screen.getByRole('button', { name: /cancel/i })
      await user.click(cancelButton)

      expect(mockOnCancel).toHaveBeenCalled()
    })
  })

  describe('Edit Mode', () => {
    const existingTask: Task = {
      id: 'task-1',
      title: 'Existing Task',
      description: 'Existing description',
      priority: 'high',
      status: 'in-progress',
      labels: ['bug', 'urgent'],
      assignee: 'user@example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'user',
    }

    it('should populate form with existing task data', () => {
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Existing description')).toBeInTheDocument()
      const selects = screen.getAllByRole('combobox')
      expect(selects[0]).toHaveValue('in-progress') // Status select
      expect(selects[1]).toHaveValue('high') // Priority select
    })

    it('should show "Update Task" button in edit mode', () => {
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.getByRole('button', { name: /update task/i })).toBeInTheDocument()
    })

    it('should call onSubmit with updated data', async () => {
      const user = userEvent.setup()
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const titleInput = screen.getByDisplayValue('Existing Task')
      await user.clear(titleInput)
      await user.type(titleInput, 'Updated Task')

      const submitButton = screen.getByRole('button', { name: /update task/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Updated Task',
            description: 'Existing description',
            priority: 'high',
            status: 'in-progress',
          })
        )
      })
    })
  })

  describe('Keyboard Shortcuts', () => {
    it('should close form on Escape key', () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      fireEvent.keyDown(document, { key: 'Escape' })

      expect(mockOnCancel).toHaveBeenCalled()
    })

    it('should submit form on Cmd/Ctrl + Enter', async () => {
      const user = userEvent.setup()
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      const titleInput = screen.getByPlaceholderText('Task title...')
      await user.type(titleInput, 'Quick Task')

      fireEvent.keyDown(titleInput, { key: 'Enter', metaKey: true })

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Quick Task',
          })
        )
      })
    })
  })

  describe('Labels Management', () => {
    it('should render label input field', () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
      
      const labelsInput = screen.getByPlaceholderText('Add label...')
      expect(labelsInput).toBeInTheDocument()
    })

    it('should allow typing in label field', async () => {
      const user = userEvent.setup()
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)

      const labelsInput = screen.getByPlaceholderText('Add label...')
      await user.type(labelsInput, 'test-label')
      
      expect(labelsInput).toHaveValue('test-label')
    })
  })
})