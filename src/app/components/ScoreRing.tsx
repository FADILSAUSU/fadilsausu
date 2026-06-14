'use client'

import { useEffect, useState } from 'react'

interface ScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  label: string
  color: 'green' | 'yellow' | 'red' | 'blue' | 'purple'
}

const colorMap = {
  green: { stroke: '#22c55e', bg: '#dcfce7', text: '#15803d' },
  yellow: { stroke: '#eab308', bg: '#fef9c3', text: '#a16207' },
  red: { stroke: '#ef4444', bg: '#fee2e2', text: '#b91c1c' },
  blue: { stroke: '#3b82f6', bg: '#dbeafe', text: '#1d4ed8' },
  purple: { stroke: '#8b5cf6', bg: '#ede9fe', text: '#6d28d9' },
}

export default function ScoreRing({
  score,
  size = 140,
  strokeWidth = 10,
  label,
  color,
}: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (animatedScore / 100) * circumference
  const colors = colorMap[color]

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100)
    return () => clearTimeout(timer)
  }, [score])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e5e7eb"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="score-ring"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-3xl font-bold"
            style={{ color: colors.text }}
          >
            {animatedScore}%
          </span>
        </div>
      </div>
      <span className="text-sm font-medium text-gray-600">{label}</span>
    </div>
  )
}
