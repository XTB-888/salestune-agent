import { type ReactNode } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { trendArrow } from '@/utils/format'

interface StatCardProps {
  /** 大数字 */
  value: string | number
  /** 小标签 */
  label: string
  /** 环比趋势（正数上升 / 负数下降） */
  trend?: number
  /** 趋势后缀，如 % */
  trendSuffix?: string
  /** 左侧图标 */
  icon?: ReactNode
  /** 图标强调色 */
  accent?: 'accent' | 'accent2'
}

/** 统计卡片：大数字 + 小标签 + 趋势小图标 */
export function StatCard({
  value,
  label,
  trend,
  trendSuffix = '',
  icon,
  accent = 'accent',
}: StatCardProps) {
  const arrow = trend !== undefined ? trendArrow(trend) : '·'
  const isUp = arrow === '↑'
  const isDown = arrow === '↓'
  const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus
  const trendColor = isUp
    ? 'text-emerald-400'
    : isDown
      ? 'text-red-400'
      : 'text-muted'

  const iconWrap =
    accent === 'accent' ? 'bg-accent/15 text-accent' : 'bg-accent2/15 text-accent2'

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="text-[13px] text-muted">{label}</div>
          <div className="mt-2 truncate text-2xl font-semibold text-ink">{value}</div>
        </div>
        {icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconWrap}`}>
            {icon}
          </div>
        )}
      </div>
      {trend !== undefined && (
        <div className={`mt-3 flex items-center gap-1 text-xs ${trendColor}`}>
          <TrendIcon size={14} />
          <span>
            {Math.abs(trend)}
            {trendSuffix}
          </span>
          <span className="text-muted">较上周</span>
        </div>
      )}
    </div>
  )
}

export default StatCard
