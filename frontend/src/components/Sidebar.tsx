import { type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Stethoscope,
  GraduationCap,
  Workflow,
  RefreshCw,
  Crown,
} from 'lucide-react'

/** 侧栏菜单项 */
interface MenuItem {
  label: string
  path: string
  icon: ReactNode
}

const menus: MenuItem[] = [
  { label: '总览', path: '/', icon: <LayoutDashboard size={18} /> },
  { label: '业务诊断', path: '/diagnostic', icon: <Stethoscope size={18} /> },
  { label: '赋能培训', path: '/training', icon: <GraduationCap size={18} /> },
  { label: 'SOP重塑', path: '/sop', icon: <Workflow size={18} /> },
  { label: '数据飞轮', path: '/flywheel', icon: <RefreshCw size={18} /> },
]

/** 侧栏：产品 logo + 主导航菜单 */
export function Sidebar() {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-rule bg-bg2">
      {/* Logo 区域 */}
      <div className="flex h-16 items-center gap-2.5 border-b border-rule px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 ring-1 ring-accent/30">
          <Crown size={20} className="text-accent" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-ink">销冠智配师</div>
          <div className="text-[11px] text-muted">SalesTune Agent</div>
        </div>
      </div>

      {/* 菜单 */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {menus.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                isActive
                  ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                  : 'text-muted hover:bg-bg hover:text-ink',
              ].join(' ')
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* 底部版本信息 */}
      <div className="border-t border-rule p-4 text-[11px] text-muted">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          服务运行中
        </div>
        <div className="mt-1">v0.1.0 · 演示控制台</div>
      </div>
    </aside>
  )
}

export default Sidebar
