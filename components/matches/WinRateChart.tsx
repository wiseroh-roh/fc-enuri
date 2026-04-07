'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { MatchStats } from '@/lib/types'

interface WinRateChartProps {
  stats: MatchStats
}

export function WinRateChart({ stats }: WinRateChartProps) {
  if (stats.total === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-gray-400 text-sm">
        경기 기록이 없습니다
      </div>
    )
  }

  const data = [
    { name: '승', value: stats.wins, color: '#16a34a' },
    { name: '무', value: stats.draws, color: '#ca8a04' },
    { name: '패', value: stats.losses, color: '#dc2626' },
  ].filter((d) => d.value > 0)

  return (
    <div className="flex flex-col items-center">
      <div className="text-3xl font-bold text-gray-900 mb-1">{stats.winRate}%</div>
      <div className="text-sm text-gray-500 mb-4">승률</div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => [`${v}경기`]} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
