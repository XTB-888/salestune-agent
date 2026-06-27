import { useState, type FormEvent } from 'react'
import {
  Loader2,
  Workflow,
  AlertTriangle,
  GitCompare,
  Route,
  ArrowRight,
  CircleCheck,
  AlertCircle,
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { redesignSop } from '@/api/sop'
import type { SopResult } from '@/types'

export default function SOP() {
  const [currentFlow, setCurrentFlow] = useState('')
  const [orgStructure, setOrgStructure] = useState('')
  const [interview, setInterview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SopResult | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await redesignSop({
        current_flow: currentFlow,
        org_structure: orgStructure,
        interview,
      })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SOP 重塑失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="SOP重塑"
        subtitle="识别流程痛点，输出前后对比方案与落地推进路径"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 表单区 */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-5 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <Workflow size={16} className="text-accent" />
            重塑输入
          </div>

          <div>
            <label className="mb-2 block text-xs text-muted">当前流程描述</label>
            <textarea
              value={currentFlow}
              onChange={(e) => setCurrentFlow(e.target.value)}
              rows={6}
              placeholder="描述当前销售/交付流程，如：线索→分配→跟进→报价→签约→交付..."
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-muted">组织架构</label>
            <textarea
              value={orgStructure}
              onChange={(e) => setOrgStructure(e.target.value)}
              rows={5}
              placeholder="描述团队结构，如：销售部 10 人 + 售前 3 人 + 运营 2 人..."
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-muted">访谈记录（可选）</label>
            <textarea
              value={interview}
              onChange={(e) => setInterview(e.target.value)}
              rows={3}
              placeholder="补充一线反馈与痛点访谈..."
              className="input-field resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                重塑中...
              </>
            ) : (
              '开始重塑'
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
              <Workflow size={32} className="mb-3 opacity-50" />
              <div className="text-sm">填写左侧表单并点击「开始重塑」</div>
            </div>
          )}

          {result && (
            <>
              {/* 痛点卡片 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <AlertTriangle size={16} className="text-accent2" />
                  流程痛点
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.pain_points.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 rounded-lg border border-accent2/30 bg-accent2/5 p-3"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent2/20 text-[11px] font-medium text-accent2">
                        {idx + 1}
                      </span>
                      <span className="text-sm text-ink">{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Before/After 对比 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <GitCompare size={16} className="text-accent" />
                  流程对比（Before / After）
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Before */}
                  <div className="rounded-lg border border-rule bg-bg p-4">
                    <div className="mb-3 text-xs font-medium text-red-400">Before · 现状</div>
                    <ul className="space-y-2">
                      {result.before_after.before.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400/70" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* After */}
                  <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
                    <div className="mb-3 text-xs font-medium text-accent">After · 重塑后</div>
                    <ul className="space-y-2">
                      {result.before_after.after.map((a, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-ink">
                          <CircleCheck size={15} className="mt-0.5 shrink-0 text-accent" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 落地路径时间线 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <Route size={16} className="text-accent2" />
                  落地路径
                </div>
                <ol className="relative space-y-5 border-l border-rule pl-6">
                  {result.rollout_plan.map((step) => (
                    <li key={step.step} className="relative">
                      <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border border-accent2/40 bg-bg2 text-[11px] font-medium text-accent2">
                        {step.step}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">{step.action}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span className="chip">负责人：{step.owner}</span>
                        <span className="chip">周期：{step.duration_days} 天</span>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-rule bg-bg p-3 text-xs text-muted">
                  <ArrowRight size={14} className="text-accent" />
                  总落地周期约{' '}
                  {result.rollout_plan.reduce((s, x) => s + x.duration_days, 0)} 天，建议分阶段灰度推进。
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
