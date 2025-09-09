import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { taskStore } from '@/app/lib/store'
import { TaskFilter, SortOptions } from '@/app/lib/types'

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).optional(),
  status: z.enum(['backlog', 'todo', 'in-progress', 'done', 'cancelled']).optional(),
  labels: z.array(z.string()).optional(),
  assignee: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    const filter: TaskFilter = {}
    const sort: SortOptions = {
      field: 'createdAt',
      order: 'desc'
    }
    
    // Parse filter parameters
    const status = searchParams.get('status')
    if (status) filter.status = status as TaskFilter['status']
    
    const priority = searchParams.get('priority')
    if (priority) filter.priority = priority as TaskFilter['priority']
    
    const assignee = searchParams.get('assignee')
    if (assignee) filter.assignee = assignee
    
    const labels = searchParams.get('labels')
    if (labels) filter.labels = labels.split(',')
    
    const search = searchParams.get('search')
    if (search) filter.search = search
    
    // Parse sort parameters
    const sortField = searchParams.get('sort')
    if (sortField && ['createdAt', 'updatedAt', 'priority', 'title'].includes(sortField)) {
      sort.field = sortField as SortOptions['field']
    }
    
    const sortOrder = searchParams.get('order')
    if (sortOrder && ['asc', 'desc'].includes(sortOrder)) {
      sort.order = sortOrder as SortOptions['order']
    }
    
    const tasks = taskStore.getAll(filter, sort)
    
    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validatedData = createTaskSchema.parse(body)
    
    const task = taskStore.create(validatedData)
    
    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error creating task:', error)
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    )
  }
}