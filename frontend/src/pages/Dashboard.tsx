import { useEffect, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import {
  Users,
  Bot,
  Target,
  SlidersHorizontal,
  Stethoscope,
  GraduationCap,
  Workflow,
  RefreshCw,
  Loader2,
} from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { AgentCard } from '@/components/AgentCard'
import { PageHeader } from '@/components/PageHeader'
import { formatNumber, formatPercent } from '@/utils/format'

/** 仪表盘聚合数据（后端无对应接口，使用本地演示数据） */
interface DashboardData {
  stats: {
    customerCount: number
    onlineAgents: number
    adoptionRate: number
    tuningCount: number
  }
  trends: {
    customerCount: number
    onlineAgents: number
    adoptionRate: number
    tuningCount: number
  }
  /** 近 7 天调参趋势 */
  tuningTrend: { date: string; value: number }[]
  /** 客户行业分布 */
  industryDist: { name: string; value: number }[]
}

/** 本地 mock 数据 */
function mockDashboard(): DashboardData {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  return {
    stats: {
      customerCount: 128,
      onlineAgents: 4,
      adoptionRate: 0.68,
      tuningCount: 36,
    },
    trends: {
      customerCount: 8,
      onlineAgents: 0,
      adoptionRate: 0.05,
      tuningCount: 12,
    },
    tuningTrend: days.map((d, i) => ({ date: d, value: [4, 6, 5, 8, 7, 3, 6][i] })),
    industryDist: [
      { name: '地产', value: 38 },
      { name: '家装', value: 26 },
      { name: '医美', value: 22 },
      { name: '教培', value: 28 },
      { name: '其他', value: 14 },
    ],
  }
}

/** 模拟异步加载 */
function fetchDashboard(): Promise<DashboardData> {
  return new Promise((resolve) => setTimeout(() => resolve(mockDashboard()), 400))
}

const agents = [
  {
    key: 'diagnostic',
    name: '业务诊断',
    description: '还原业务流程，评估成熟度，输出适配建议与微调任务。',
    path: '/diagnostic',
    icon: <Stethoscope size={22} />,
    accent: 'accent' as const,
  },
  {
    key: 'training',
    name: '赋能培训',
    description: '生成培训包与陪练场景，提升销售话术与 SOP 落地。',
    path: '/training',
    icon: <GraduationCap size={22} />,
    accent: 'accent2' as const,
  },
  {
    key: 'sop',
    name: 'SOP重塑',
    description: '识别流程痛点，输出前后对比与落地推进路径。',
    path: '/sop',
    icon: <Workflow size={22} />,
    accent: 'accent' as const,
  },
  {
    key: 'flywheel',
    name: '数据飞轮',
    description: '回流使用数据，分析效能并驱动持续调参优化。',
    path: '/flywheel',
    icon: <RefreshCw size={22} />,
    accent: 'accent2' as const,
  },
]

/** 近 7 天调参趋势折线图配置 */
function trendOption(data: { date: string; value: number }[]) {
  return {
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.date),
      axisLine: { lineStyle: { color: '#1e293b' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#1e293b' } },
      axisLabel: { color: '#94a3b8' },
    },
    series: [
      {
        name: '调参次数',
        type: 'line',
        smooth: true,
        data: data.map((d) => d.value),
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: '#3b82f6', width: 2 },
        itemStyle: { color: '#3b82f6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59,130,246,0.35)' },
              { offset: 1, color: 'rgba(59,130,246,0.02)' },
            ],
          },
        },
      },
    ],
  }
}

/** 客户行业分布饼图配置 */
function pieOption(data: { name: string; value: number }[]) {
  const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#64748b']
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: {
      bottom: 0,
      textStyle: { color: '#94a3b8' },
      icon: 'circle',
    },
    color: colors,
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#0a0e1a', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, color: '#f1f5f9', fontSize: 13, fontWeight: 'bold' },
        },
        data,
      },
    ],
  }
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchDashboard()
      .then((d) => {
        if (active) setData(d)
      })
      .catch(() => {
        // 失败兜底：使用本地演示数据
        if (active) {
          setError('数据加载失败，已使用本地演示数据')
          setData(mockDashboard())
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center text-muted">
        <Loader2 className="mr-2 animate-spin" size={20} />
        加载中...
      </div>
    )
  }

  const d = data ?? mockDashboard()

  return (
    <div>
      <PageHeader title="总览仪表盘" subtitle="客户规模、Agent 运行状态与调参趋势一览" />

      {error && (
        <div className="mb-4 rounded-lg border border-accent2/40 bg-accent2/10 px-4 py-2 text-sm text-accent2">
          {error}
        </div>
      )}

      {/* 顶部统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="客户数"
          value={formatNumber(d.stats.customerCount)}
          trend={d.trends.customerCount}
          icon={<Users size={20} />}
          accent="accent"
        />
        <StatCard
          label="在线 Agent 数"
          value={d.stats.onlineAgents}
          trend={d.trends.onlineAgents}
          icon={<Bot size={20} />}
          accent="accent2"
        />
        <StatCard
          label="平均采纳率"
          value={formatPercent(d.stats.adoptionRate)}
          trend={d.trends.adoptionRate}
          trendSuffix="%"
          icon={<Target size={20} />}
          accent="accent"
        />
        <StatCard
          label="本月调参次数"
          value={formatNumber(d.stats.tuningCount)}
          trend={d.trends.tuningCount}
          icon={<SlidersHorizontal size={20} />}
          accent="accent2"
        />
      </div>

      {/* Agent 卡片 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map((a) => (
          <AgentCard
            key={a.key}
            name={a.name}
            description={a.description}
            path={a.path}
            icon={a.icon}
            accent={a.accent}
          />
        ))}
      </div>

      {/* 图表区 */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 text-sm font-medium text-ink">近 7 天调参趋势</div>
          <ReactECharts option={trendOption(d.tuningTrend)} style={{ height: 280 }} />
        </div>
        <div className="card p-5">
          <div className="mb-4 text-sm font-medium text-ink">客户行业分布</div>
          <ReactECharts option={pieOption(d.industryDist)} style={{ height: 280 }} />
        </div>
      </div>
    </div>
  )
}
