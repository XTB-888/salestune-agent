import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Loader2,
  GraduationCap,
  Package,
  MessageSquare,
  Upload,
  AlertCircle,
  Star,
  User,
  Bot,
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { generateTraining, startPractice } from '@/api/training'
import { difficultyLabel, formatPercent } from '@/utils/format'
import type {
  ChatMessage,
  PracticeStartResponse,
  TrainingResult,
} from '@/types'

/** 陪练模拟：基于场景生成固定对话脚本（后端无多轮接口，前端演示） */
function buildScript(greeting: string): ChatMessage[] {
  return [
    { role: 'customer', content: greeting },
    {
      role: 'agent',
      content: '您好！感谢信任。先确认下：贵司目前最关注的是获客效率、转化率，还是人效提升？',
    },
    {
      role: 'customer',
      content: '主要是转化率偏低，商机流失在方案演示之后比较多。',
    },
    {
      role: 'agent',
      content: '明白。我们可在方案演示环节引入价值量化模型，结合客户 KPI 输出差异化方案，预计能提升 15%-20% 转化。',
    },
    {
      role: 'customer',
      content: '听起来可行，落地周期多久？需要我们投入多少？',
    },
    {
      role: 'agent',
      content: '标准落地约 3 周，含诊断+培训+SOP 重塑；贵司只需提供销售话术与流程资料，其余由我们承接。',
    },
    {
      role: 'customer',
      content: '好，我们下周安排一次深度沟通。',
    },
  ]
}

export default function Training() {
  const [role, setRole] = useState('一线销售')
  const [script, setScript] = useState('')
  const [sopContent, setSopContent] = useState('')
  const [sopFileName, setSopFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TrainingResult | null>(null)

  // 陪练状态
  const [practiceLoading, setPracticeLoading] = useState(false)
  const [practice, setPractice] = useState<PracticeStartResponse | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [score, setScore] = useState<number | null>(null)

  /** 读取 SOP 文件为文本 */
  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setSopFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => setSopContent(String(reader.result || ''))
    reader.readAsText(file)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await generateTraining({ sales_script: script, sop: sopContent, role })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : '培训包生成失败')
    } finally {
      setLoading(false)
    }
  }

  /** 启动陪练 */
  async function handlePractice() {
    setPracticeLoading(true)
    setError(null)
    try {
      const res = await startPractice({ customer_id: 'demo', role })
      setPractice(res)
      setMessages(buildScript(res.greeting))
      // 演示打分
      setScore(Math.round(72 + Math.random() * 18))
    } catch (err) {
      setError(err instanceof Error ? err.message : '陪练启动失败')
    } finally {
      setPracticeLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="赋能培训"
        subtitle="生成岗位培训包与陪练场景，沉淀销售话术与 SOP"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 表单区 */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-5 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <GraduationCap size={16} className="text-accent" />
            培训输入
          </div>

          {/* 角色 */}
          <div>
            <label className="mb-2 block text-xs text-muted">岗位角色</label>
            <div className="grid grid-cols-3 gap-2">
              {['一线销售', '管理层', '运营'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={[
                    'rounded-lg border px-2 py-2 text-sm transition-colors',
                    role === r
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-rule bg-bg text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* 销售话术 */}
          <div>
            <label className="mb-2 block text-xs text-muted">销售话术</label>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={5}
              placeholder="粘贴现有销售话术、开场白、异议处理等..."
              className="input-field resize-none"
            />
          </div>

          {/* SOP 文件 */}
          <div>
            <label className="mb-2 block text-xs text-muted">SOP 文件</label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center gap-2 rounded-lg border border-dashed border-rule bg-bg px-3 py-3 text-sm text-muted hover:border-accent hover:text-accent"
            >
              <Upload size={16} />
              {sopFileName ? sopFileName : '点击上传 SOP 文件（.txt / .md）'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.markdown,.csv"
              className="hidden"
              onChange={handleFile}
            />
            {sopContent && (
              <textarea
                value={sopContent}
                onChange={(e) => setSopContent(e.target.value)}
                rows={4}
                className="input-field mt-2 resize-none text-xs"
              />
            )}
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                生成中...
              </>
            ) : (
              '生成培训包'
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
              <GraduationCap size={32} className="mb-3 opacity-50" />
              <div className="text-sm">填写左侧表单并点击「生成培训包」</div>
            </div>
          )}

          {result && (
            <>
              {/* 培训包列表 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink">
                  <Package size={16} className="text-accent" />
                  培训包
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.training_packages.map((pkg, idx) => (
                    <div key={idx} className="rounded-lg border border-rule bg-bg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-ink">{pkg.title}</span>
                        <span className="chip">{pkg.duration_min} 分钟</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pkg.modules.map((m, i) => (
                          <span key={i} className="chip">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 陪练场景 */}
              <div className="card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink">
                    <MessageSquare size={16} className="text-accent2" />
                    陪练场景
                  </div>
                  <button
                    type="button"
                    onClick={handlePractice}
                    className="btn-ghost text-xs"
                    disabled={practiceLoading}
                  >
                    {practiceLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                    开始陪练模拟
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {result.practice_scenarios.map((s, idx) => (
                    <div key={idx} className="rounded-lg border border-rule bg-bg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-ink">{s.name}</span>
                        <span className="chip">{difficultyLabel(s.difficulty)}</span>
                      </div>
                      <p className="mt-2 text-xs text-muted">{s.customer_persona}</p>
                      <p className="mt-1 text-[11px] text-muted/70">大纲：{s.script_outline}</p>
                    </div>
                  ))}
                </div>

                {/* 采纳度指标 */}
                {result.adoption_metrics &&
                  Object.keys(result.adoption_metrics).length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-4 border-t border-rule pt-4 text-xs text-muted">
                      {Object.entries(result.adoption_metrics).map(([k, v]) => (
                        <div key={k} className="flex items-center gap-1.5">
                          <span className="text-muted/70">{k}：</span>
                          <span className="text-ink">
                            {typeof v === 'number' && v <= 1 ? formatPercent(v) : v}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {/* 陪练对话区 */}
              {practice && messages.length > 0 && (
                <div className="card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="text-sm font-medium text-ink">
                      陪练模拟 · {practice.scenario.name}
                    </div>
                    {score !== null && (
                      <div className="flex items-center gap-1.5 rounded-full border border-accent2/40 bg-accent2/10 px-2.5 py-0.5 text-xs text-accent2">
                        <Star size={12} />
                        得分 {score} / 100
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {messages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={[
                          'flex items-start gap-2',
                          msg.role === 'agent' ? 'flex-row-reverse text-right' : '',
                        ].join(' ')}
                      >
                        <div
                          className={[
                            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                            msg.role === 'agent'
                              ? 'bg-accent/15 text-accent'
                              : 'bg-accent2/15 text-accent2',
                          ].join(' ')}
                        >
                          {msg.role === 'agent' ? <Bot size={14} /> : <User size={14} />}
                        </div>
                        <div
                          className={[
                            'max-w-[75%] rounded-xl px-3 py-2 text-sm',
                            msg.role === 'agent'
                              ? 'bg-accent/15 text-ink'
                              : 'bg-bg text-ink border border-rule',
                          ].join(' ')}
                        >
                          {msg.content}
                        </div>
                      </div>
                    ))}
                  </div>
                  {score !== null && (
                    <div className="mt-4 rounded-lg border border-rule bg-bg p-3 text-xs text-muted">
                      <span className="text-ink">点评：</span>
                      {score >= 85
                        ? '话术结构清晰，痛点挖掘到位，价值传递有量化锚点。'
                        : score >= 70
                          ? '基本覆盖关键节点，建议在异议处理与下一步推进上更主动。'
                          : '需加强需求确认与价值量化，建议增加专项陪练。'}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
