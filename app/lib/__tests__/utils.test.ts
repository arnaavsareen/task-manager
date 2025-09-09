import { cn, formatDate, getPriorityColor, getStatusColor } from '../utils'

describe('Utils', () => {
  describe('cn (className merger)', () => {
    it('should merge class names', () => {
      const result = cn('base-class', 'additional-class')
      expect(result).toBe('base-class additional-class')
    })

    it('should handle conditional classes', () => {
      const result = cn('base', false && 'hidden', true && 'visible')
      expect(result).toBe('base visible')
    })

    it('should handle undefined and null values', () => {
      const result = cn('base', undefined, null, 'end')
      expect(result).toBe('base end')
    })

    it('should merge Tailwind classes correctly', () => {
      const result = cn('px-2 py-1', 'px-4')
      expect(result).toBe('py-1 px-4')
    })
  })

  describe('formatDate', () => {
    it('should format recent dates as relative time', () => {
      const now = new Date()
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)
      
      const result = formatDate(fiveMinutesAgo)
      expect(result).toBe('5m ago')
    })

    it('should format dates from today', () => {
      const now = new Date()
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)
      
      const result = formatDate(twoHoursAgo)
      expect(result).toBe('2h ago')
    })

    it('should format yesterday dates', () => {
      const now = new Date()
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      
      const result = formatDate(yesterday)
      expect(result).toBe('1d ago')
    })

    it('should format older dates with full date', () => {
      const oldDate = new Date('2024-01-15')
      const result = formatDate(oldDate)
      expect(result).toMatch(/Jan 1[45]/)
    })

    it('should handle string dates', () => {
      const dateString = new Date().toISOString()
      const result = formatDate(dateString)
      expect(result).toBeDefined()
    })
  })

  describe('getPriorityColor', () => {
    it('should return correct colors for each priority', () => {
      expect(getPriorityColor('urgent')).toBe('text-red-500 bg-red-50 dark:bg-red-900/20')
      expect(getPriorityColor('high')).toBe('text-orange-500 bg-orange-50 dark:bg-orange-900/20')
      expect(getPriorityColor('medium')).toBe('text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20')
      expect(getPriorityColor('low')).toBe('text-gray-500 bg-gray-50 dark:bg-gray-900/20')
    })
  })

  describe('getStatusColor', () => {
    it('should return correct colors for each status', () => {
      expect(getStatusColor('backlog')).toBe('text-gray-600 bg-gray-50 dark:bg-gray-900/20')
      expect(getStatusColor('todo')).toBe('text-purple-600 bg-purple-50 dark:bg-purple-900/20')
      expect(getStatusColor('in-progress')).toBe('text-blue-600 bg-blue-50 dark:bg-blue-900/20')
      expect(getStatusColor('done')).toBe('text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20')
      expect(getStatusColor('cancelled')).toBe('text-red-600 bg-red-50 dark:bg-red-900/20')
    })
  })
})