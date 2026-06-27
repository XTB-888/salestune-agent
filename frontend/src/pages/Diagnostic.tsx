import { useState, type FormEvent } from 'react'
import {
  Loader2,
  Stethoscope,
  ListOrdered,
  Gauge,
  Lightbulb,
  Wrench,
  AlertCircle,
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { diagnose } from '@/api/diagnostic'
import { priorityClass, priorityLabel } from '@/utils/format'
import type { DiagnosticRequest, DiagnosticResult } from '@/types'

/** 行业选项 */
const INDUSTRIES = [
  { value: '地产', label: '地产' },
  { value: '家装', label: '家装' },
  { value: '医美', label: '医美' },
  { value: '教培', label: '教培' },
  { value: '其他', label: '其他' },
]

/** 信息化基础 5 级 */
const INFO_LEVELS = [1, 2, 3, 4, 5]

/** 将 1-5 级映射到后端 InfoLevel 枚举 */
function mapInfoLevel(level: number): string {
  if (level <= 2) return 'minimal'
  if (level === 3) return 'partial'
  return 'full'
}

const LEVEL_DESC: Record<number, string> = {
  1: '几乎无系统，依赖手工/Excel',
  2: '有零散工具，未打通',
  3: '部分流程线上化',
  4: '系统较完整，数据有断层',
  5: '全流程数字化，数据闭环',
}

export default function Diagnostic() {
  const [industry, setIndustry] = useState('地产')
  const [infoLevel, setInfoLevel] = useState(3)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<DiagnosticResult | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const payload: DiagnosticRequest = {
      industry,
      interview_notes: notes,
      info_level: mapInfoLevel(infoLevel),
      env_params: { info_level_raw: infoLevel },
    }
    try {
      const res = await diagnose(payload)
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : '诊断失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="业务诊断"
        subtitle="还原客户业务流程，评估销售成熟度并输出适配建议"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 表单区 */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-5 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <Stethoscope size={16} className="text-accent" />
            诊断输入
          </div>

          {/* 行业选择 */}
          <div>
            <label className="mb-2 block text-xs text-muted">行业</label>
            <div className="grid grid-cols-3 gap-2">
              {INDUSTRIES.map((it) => (
                <button
                  key={it.value}
                  type="button"
                  onClick={() => setIndustry(it.value)}
                  className={[
                    'rounded-lg border px-3 py-2 text-sm transition-colors',
                    industry === it.value
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-rule bg-bg text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {it.label}
                </button>
              ))}
            </div>
          </div>

          {/* 信息化基础 5 级 */}
          <div>
            <label className="mb-2 block text-xs text-muted">
              信息化基础
              <span className="ml-2 text-ink">L{infoLevel} · {LEVEL_DESC[infoLevel]}</span>
            </label>
            <div className="flex gap-2">
              {INFO_LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setInfoLevel(lv)}
                  className={[
                    'flex-1 rounded-lg border py-2 text-sm font-medium transition-colors',
                    infoLevel === lv
                      ? 'border-accent2 bg-accent2/15 text-accent2'
                      : 'border-rule bg-bg text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          {/* 访谈纪要 */}
          <div>
            <label className="mb-2 block text-xs text-muted">访谈纪要</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
              placeholder="粘贴客户访谈要点：当前销售流程、痛点、目标..."
              className="input-field resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                诊断中...
              </>
            ) : (
              '开始诊断'
            )}
          </button>
        </form>

        {/* 结果区 */}
        <div className="space-y-5 lg:col-span-2">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {!result && !error && (
            <div className="card flex h-64 flex-col items-center justify-center text-muted">
              <Stethoscope size={32} className="mb-3 opacity-50" />
              <div className="text-sm">填写左侧表单并点击「开始诊断」查看结果</div>
            </div>
          )}

          {result && (
            <>
              {/* 业务流节点 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <ListOrdered size={16} className="text-accent" />
                  业务流节点
                </div>
                <ol className="space-y-3">
                  {result.business_flow.map((node, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-medium text-accent">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5 text-sm text-ink">{node}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 成熟度评分卡 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <Gauge size={16} className="text-accent2" />
                  成熟度评分
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-bold text-ink">
                    {result.maturity_score}
                    <span className="text-lg text-muted">/5</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <div
                          key={lv}
                          className={[
                            'h-2 flex-1 rounded-full',
                            lv <= result.maturity_score ? 'bg-accent2' : 'bg-rule',
                          ].join(' ')}
                        />
                      ))}
                    </div>
                    <div className="mt-2 text-xs text-muted">
                      {result.maturity_score >= 4
                        ? '成熟度较高，可重点优化增量场景'
                        : result.maturity_score >= 3
                          ? '基础流程具备，存在结构性提升空间'
                          : '流程不成熟，建议优先补齐基础 SOP'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 适配建议 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <Lightbulb size={16} className="text-accent" />
                  适配建议
                </div>
                <ul className="space-y-2">
                  {result.adaptation_suggestions.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-ink">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 微调任务卡 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <Wrench size={16} className="text-accent2" />
                  微调任务
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.tuning_tasks.map((task, idx) => (
                    <div key={idx} className="rounded-lg border border-rule bg-bg p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink">{task.name}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] ${priorityClass(task.priority)}`}
                        >
                          {priorityLabel(task.priority)}
                        </span>
                      </div>
                      {task.description && (
                        <p className="mt-2 text-xs leading-relaxed text-muted">{task.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
