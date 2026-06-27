import { useEffect, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import {
  Database,
  RefreshCw,
  Loader2,
  AlertCircle,
  TableProperties,
  Lightbulb,
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { StatCard } from '@/components/StatCard'
import { getFlywheelReport, mockFlywheelReport } from '@/api/flywheel'
import { formatNumber } from '@/utils/format'
import type { FlywheelReport } from '@/types'

/** 雷达四维度中文标签与取值键 */
const RADAR_DIMS = [
  { key: 'data_accumulation', name: '数据积累', max: 100 },
  { key: 'analysis_depth', name: '分析深度', max: 100 },
  { key: 'tuning_precision', name: '调参精度', max: 100 },
  { key: 'business_efficiency', name: '业务效能', max: 100 },
]

/** 从报告中安全取值 */
function num(v: unknown, def = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : def
}
function str(v: unknown, def = ''): string {
  return typeof v === 'string' ? v : def
}

interface TableRow {
  dimension: string
  current: string
  baseline: string
  delta: string
}

interface Recommendation {
  agent: string
  issue: string
  suggestion: string
}

/** 雷达图配置 */
function radarOption(metrics: Record<string, number>) {
  return {
    tooltip: {},
    radar: {
      indicator: RADAR_DIMS.map((d) => ({
        name: d.name,
        max: d.max,
      })),
      axisName: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#1e293b' } },
      splitArea: { areaStyle: { color: ['transparent', 'rgba(59,130,246,0.04)'] } },
      axisLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: RADAR_DIMS.map((d) => num(metrics[d.key], 50)),
            name: '当前效能',
            areaStyle: { color: 'rgba(59,130,246,0.25)' },
            lineStyle: { color: '#3b82f6', width: 2 },
            itemStyle: { color: '#3b82f6' },
          },
        ],
      },
    ],
  }
}

export default function Flywheel() {
  const [report, setReport] = useState<FlywheelReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    getFlywheelReport('demo')
      .then((r) => {
        if (active) setReport(r)
      })
      .catch(() => {
        if (active) {
          setError('数据加载失败，已使用本地演示数据')
          setReport(mockFlywheelReport('demo'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading && !report) {
    return (
      <div className="flex h-64 items-center justify-center text-muted">
        <Loader2 className="mr-2 animate-spin" size={20} />
        加载中...
      </div>
    )
  }

  const r = report ?? mockFlywheelReport('demo')
  const cleaned = r.cleaned_data as Record<string, unknown>
  const eff = r.efficiency_report as Record<string, unknown>
  const metrics = (eff.metrics ?? {}) as Record<string, number>
  const table = (eff.table ?? []) as TableRow[]
  const recommendations = (eff.recommendations ?? []) as Recommendation[]
  const iterations = num(eff.iterations, 6)
  const dataCount = num(cleaned.logs_count, 0) + num(cleaned.conversations_count, 0)

  return (
    <div>
      <PageHeader
        title="数据飞轮"
        subtitle="回流使用数据，分析效能并驱动持续调参优化"
      />

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-accent2/40 bg-accent2/10 px-4 py-2 text-sm text-accent2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* 顶部统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="数据条数"
          value={formatNumber(dataCount)}
          trend={8}
          icon={<Database size={20} />}
          accent="accent"
        />
        <StatCard
          label="飞轮迭代次数"
          value={iterations}
          trend={2}
          icon={<RefreshCw size={20} />}
          accent="accent2"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* 雷达图 */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 text-sm font-medium text-ink">四维效能雷达</div>
          <ReactECharts option={radarOption(metrics)} style={{ height: 300 }} />
        </div>

        {/* 效能报告表格 */}
        <div className="card p-5 lg:col-span-3">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
            <TableProperties size={16} className="text-accent" />
            效能报告
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-rule text-left text-xs text-muted">
                  <th className="py-2 pr-4 font-medium">维度</th>
                  <th className="py-2 pr-4 font-medium">当前</th>
                  <th className="py-2 pr-4 font-medium">基线</th>
                  <th className="py-2 font-medium">变化</th>
                </tr>
              </thead>
              <tbody>
                {table.map((row, idx) => {
                  const positive = str(row.delta).startsWith('+')
                  return (
                    <tr key={idx} className="border-b border-rule/60 last:border-0">
                      <td className="py-2.5 pr-4 text-ink">{row.dimension}</td>
                      <td className="py-2.5 pr-4 text-ink">{row.current}</td>
                      <td className="py-2.5 pr-4 text-muted">{row.baseline}</td>
                      <td
                        className={[
                          'py-2.5 font-medium',
                          positive ? 'text-emerald-400' : 'text-accent2',
                        ].join(' ')}
                      >
                        {row.delta}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {str(eff.summary) && (
            <div className="mt-3 rounded-lg border border-rule bg-bg p-3 text-xs text-muted">
              <span className="text-ink">总结：</span>
              {str(eff.summary)}
            </div>
          )}
        </div>
      </div>

      {/* 调参建议列表 */}
      <div className="card mt-6 p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
          <Lightbulb size={16} className="text-accent2" />
          调参建议
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="rounded-lg border border-rule bg-bg p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] text-accent">
                  {rec.agent}
                </span>
              </div>
              <div className="text-sm font-medium text-ink">{rec.issue}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{rec.suggestion}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
