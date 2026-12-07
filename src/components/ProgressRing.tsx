export function ProgressRing({
  percentage,
  size = 30,
  strokeWidth = 3,
  inverted = false,
}: {
  percentage: number
  size?: number
  strokeWidth?: number
  inverted?: boolean
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, percentage))
  const offset = circumference - (clamped / 100) * circumference

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={inverted ? 'rgba(255,255,255,0.18)' : 'rgba(28,27,25,0.1)'}
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={inverted ? '#FFFFFF' : '#5B8A68'}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-300"
      />
    </svg>
  )
}
