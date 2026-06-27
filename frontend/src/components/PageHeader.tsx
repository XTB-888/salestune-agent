import { type ReactNode } from 'react'

interface PageHeaderProps {
  /** 页面标题 */
  title: string
  /** 副标题/描述 */
  subtitle?: string
  /** 右侧操作区 */
  extra?: ReactNode
}

/** 页面通用头部：标题 + 描述 + 右侧操作 */
export function PageHeader({ title, subtitle, extra }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {extra && <div className="flex items-center gap-2">{extra}</div>}
    </div>
  )
}

export default PageHeader
