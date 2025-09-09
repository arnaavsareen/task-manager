'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { TaskStats } from '@/app/lib/types'
import { cn } from '@/app/lib/utils'

export default function StatsPage() {
  const [stats, setStats] = React.useState<TaskStats | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/tasks/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0a0a0a]">
        <div className="text-gray-500 text-sm">Loading analytics...</div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0a0a0a]">
        <div className="text-gray-500 text-sm">Failed to load analytics</div>
      </div>
    )
  }

  const completedThisWeek = stats.recentlyCompleted
  const avgCompletionTime = stats.total > 0 ? '0 days' : '0 days'
  const blockedTasks = 0

  const priorityData = [
    { name: 'Urgent', value: stats.byPriority.urgent, color: 'bg-red-500' },
    { name: 'High', value: stats.byPriority.high, color: 'bg-orange-500' },
    { name: 'Medium', value: stats.byPriority.medium, color: 'bg-yellow-500' },
    { name: 'Low', value: stats.byPriority.low, color: 'bg-gray-500' },
  ]

  const statusData = [
    { name: 'Backlog', value: stats.byStatus.backlog, color: 'bg-gray-500' },
    { name: 'To Do', value: stats.byStatus.todo, color: 'bg-purple-500' },
    { name: 'In Progress', value: stats.byStatus['in-progress'], color: 'bg-blue-500' },
    { name: 'Done', value: stats.byStatus.done, color: 'bg-emerald-500' },
    { name: 'Cancelled', value: stats.byStatus.cancelled, color: 'bg-red-500' },
  ]

  const maxStatusValue = Math.max(...statusData.map(d => d.value))
  const maxPriorityValue = Math.max(...priorityData.map(d => d.value))

  const weeklyData = [
    { day: 'Mon', tasks: 0 },
    { day: 'Tue', tasks: 0 },
    { day: 'Wed', tasks: 0 },
    { day: 'Thu', tasks: 0 },
    { day: 'Fri', tasks: 0 },
    { day: 'Sat', tasks: 0 },
    { day: 'Sun', tasks: 0 },
  ]

  const maxWeeklyValue = Math.max(...weeklyData.map(d => d.tasks))

  return (
    <div className="flex h-full flex-col bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-[#1a1a1a] px-4 md:px-6 py-4">
        <div className="pl-11 md:pl-0 flex items-center h-7">
          <h1 className="text-xl font-semibold text-gray-100">Analytics</h1>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 md:p-6">

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-3 md:p-4">
            <p className="text-xl md:text-2xl font-semibold text-gray-100">{stats.total}</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Total Tasks</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-3 md:p-4">
            <p className="text-xl md:text-2xl font-semibold text-gray-100">{Math.round(stats.completionRate)}%</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Completion Rate</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-3 md:p-4">
            <p className="text-xl md:text-2xl font-semibold text-gray-100">{completedThisWeek}</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Completed This Week</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-3 md:p-4">
            <p className="text-xl md:text-2xl font-semibold text-gray-100">{stats.overdueCount}</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Overdue</p>
          </div>
        </div>

        {/* Charts Grid - Stack on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">

          {/* Task Status Distribution */}
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-4 md:p-6">
            <h3 className="text-sm font-medium text-gray-200 mb-4 md:mb-6">Status Distribution</h3>
            <div className="space-y-4">
              {statusData.map((status) => {
                const percentage = stats.total > 0 ? Math.round((status.value / stats.total) * 100) : 0
                return (
                  <div key={status.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">{status.name}</span>
                      <span className="text-sm text-gray-200 font-medium">{status.value}</span>
                    </div>
                    <div className="h-2 bg-[#262626] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(status.value / maxStatusValue) * 100}%` }}
                        transition={{ duration: 0.5 }}
                        className={cn('h-full', status.color)}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Priority Breakdown */}
          <div className="rounded-lg bg-[#1a1a1a] border border-[#262626] p-4 md:p-6">
            <h3 className="text-sm font-medium text-gray-200 mb-4 md:mb-6">Priority Breakdown</h3>
            <div className="space-y-4">
              {priorityData.map((priority) => {
                const percentage = stats.total > 0 ? Math.round((priority.value / stats.total) * 100) : 0
                return (
                  <div key={priority.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">{priority.name}</span>
                      <span className="text-sm text-gray-200 font-medium">{priority.value}</span>
                    </div>
                    <div className="h-2 bg-[#262626] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(priority.value / maxPriorityValue) * 100}%` }}
                        transition={{ duration: 0.5 }}
                        className={cn('h-full', priority.color)}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}