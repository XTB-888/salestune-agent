import { type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

interface AgentCardProps {
  /** Agent 唯一标识 */
  name: string
  /** 描述文案 */
  description: string
  /** 跳转路径 */
  path: string
  /** 左上图标 */
  icon: ReactNode
  /** 强调色 */
  accent?: 'accent' | 'accent2'
}

/** Agent 卡片：图标 + 名称 + 描述 + “进入”按钮，点击跳转 */
export function AgentCard({
  name,
  description,
  path,
  icon,
  accent = 'accent',
}: AgentCardProps) {
  const navigate = useNavigate()

  const isAccent = accent === 'accent'
  const iconWrap = isAccent
    ? 'bg-accent/15 text-accent ring-accent/30'
    : 'bg-accent2/15 text-accent2 ring-accent2/30'
  const btnHover = isAccent ? 'group-hover:text-accent' : 'group-hover:text-accent2'

  return (
    <button
      type="button"
      onClick={() => navigate(path)}
      className="card group flex w-full flex-col items-start gap-3 p-5 text-left transition-all hover:border-accent/50 hover:shadow-glow"
    >
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${iconWrap}`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-ink">{name}</div>
        <div className="mt-1 text-xs leading-relaxed text-muted">{description}</div>
      </div>
      <div className={`flex items-center gap-1 text-xs text-muted ${btnHover}`}>
        进入
        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  )
}

export default AgentCard
