import { useEffect, useState } from 'react'

interface GriefScoreProps {
  score: number
  summary: string
}

function getScoreColor(score: number): string {
  if (score <= 30) return '#3BFF8A'
  if (score <= 60) return '#FFB800'
  return '#FF3B3B'
}

function getScoreLabel(score: number): string {
  if (score <= 15) return 'surprisingly clean'
  if (score <= 30) return 'not bad'
  if (score <= 50) return 'concerning'
  if (score <= 70) return 'painful'
  if (score <= 85) return 'devastating'
  return 'catastrophic'
}

export default function GriefScore({ score, summary }: GriefScoreProps) {
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    if (score === 0) {
      setDisplayScore(0)
      return
    }

    let current = 0
    const step = Math.max(1, Math.floor(score / 40))
    const interval = setInterval(() => {
      current += step
      if (current >= score) {
        current = score
        clearInterval(interval)
      }
      setDisplayScore(current)
    }, 30)

    return () => clearInterval(interval)
  }, [score])

  const color = getScoreColor(score)

  return (
    <div className="animate-fade-in text-center py-6">
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-text font-mono mb-2">
        regret score
      </div>
      <div
        className="text-[96px] leading-none font-mono font-bold tabular-nums"
        style={{ color }}
      >
        {displayScore}
      </div>
      <div
        className="text-xs font-mono uppercase tracking-[0.15em] mt-2"
        style={{ color }}
      >
        {getScoreLabel(score)}
      </div>
      <p className="text-sm text-muted-text font-sans mt-4 max-w-md mx-auto leading-relaxed">
        {summary}
      </p>
    </div>
  )
}
