import { Bell, Search } from 'lucide-react'

/** 顶栏：产品名 + 搜索 + 用户头像 */
export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-rule bg-bg2 px-6">
      {/* 面包屑 / 标题 */}
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold text-ink">销冠智配师 · 管理控制台</h1>
        <span className="chip">企业版</span>
      </div>

      {/* 右侧操作区 */}
      <div className="flex items-center gap-4">
        {/* 搜索框 */}
        <div className="hidden items-center gap-2 rounded-lg border border-rule bg-bg px-3 py-1.5 md:flex">
          <Search size={15} className="text-muted" />
          <input
            type="text"
            placeholder="搜索客户、任务..."
            className="w-40 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        {/* 通知 */}
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-rule text-muted hover:text-ink"
          aria-label="通知"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent2" />
        </button>

        {/* 用户头像 */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-sm font-medium text-accent ring-1 ring-accent/30">
            管
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="text-sm text-ink">管理员</div>
            <div className="text-[11px] text-muted">admin@salestune.ai</div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
