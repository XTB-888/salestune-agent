/**
 * 全局类型定义，与后端 Pydantic Schema 对齐。
 */

// ---------------------------------------------------------------------------
// 通用
// ---------------------------------------------------------------------------

/** 异步任务状态 */
export type TaskStatus = 'pending' | 'running' | 'success' | 'failed'

/** 异步任务创建响应 */
export interface TaskCreatedResponse {
  task_id: string
  status: TaskStatus
  message: string
}

// ---------------------------------------------------------------------------
// 业务诊断
// ---------------------------------------------------------------------------

/** 诊断请求入参（前端表单） */
export interface DiagnosticRequest {
  industry: string
  interview_notes: string
  info_level: string
  env_params?: Record<string, unknown>
}

/** 微调任务 */
export interface TuningTask {
  name: string
  priority: 'high' | 'medium' | 'low' | string
  description: string
}

/** 诊断结果 */
export interface DiagnosticResult {
  task_id: string
  status: TaskStatus
  business_flow: string[]
  maturity_score: number
  adaptation_suggestions: string[]
  tuning_tasks: TuningTask[]
}

// ---------------------------------------------------------------------------
// 赋能培训
// ---------------------------------------------------------------------------

/** 培训请求 */
export interface TrainingRequest {
  sales_script: string
  sop: string
  role: string
}

/** 培训包 */
export interface TrainingPackage {
  title: string
  modules: string[]
  duration_min: number
}

/** 陪练场景 */
export interface PracticeScenario {
  name: string
  customer_persona: string
  difficulty: string
  script_outline: string
}

/** 培训结果 */
export interface TrainingResult {
  training_packages: TrainingPackage[]
  practice_scenarios: PracticeScenario[]
  adoption_metrics: Record<string, number>
}

/** 陪练会话启动请求 */
export interface PracticeStartRequest {
  customer_id: string
  scenario_id?: string
  role: string
}

/** 陪练会话启动响应 */
export interface PracticeStartResponse {
  session_id: string
  scenario: PracticeScenario
  greeting: string
}

/** 陪练对话气泡 */
export interface ChatMessage {
  role: 'customer' | 'agent'
  content: string
  score?: number
}

// ---------------------------------------------------------------------------
// SOP 重塑
// ---------------------------------------------------------------------------

export interface SopAnalyzeRequest {
  current_flow: string
  org_structure: string
  interview?: string
}

export interface BeforeAfter {
  before: string[]
  after: string[]
}

export interface RolloutStep {
  step: number
  action: string
  owner: string
  duration_days: number
}

export interface SopResult {
  pain_points: string[]
  before_after: BeforeAfter
  rollout_plan: RolloutStep[]
}

// ---------------------------------------------------------------------------
// 数据飞轮
// ---------------------------------------------------------------------------

export interface FlywheelTrackRequest {
  customer_id: string
  usage_logs?: Record<string, unknown>[]
  conversations?: Record<string, unknown>[]
  funnel_data?: Record<string, unknown>
}

export interface FlywheelTrackResponse {
  customer_id: string
  received: number
  status: TaskStatus
}

export interface FlywheelReport {
  customer_id: string
  cleaned_data: Record<string, unknown>
  efficiency_report: Record<string, unknown>
}

export interface FeedbackItem {
  agent: string
  issue: string
  suggestion: string
}

export interface FlywheelFeedbackResponse {
  customer_id: string
  tuning_tasks_created: number
  status: TaskStatus
}

// ---------------------------------------------------------------------------
// Dashboard 仪表盘
// ---------------------------------------------------------------------------

/** 仪表盘统计数据 */
export interface DashboardStats {
  customerCount: number
  onlineAgents: number
  adoptionRate: number
  tuningCount: number
  /** 各指标环比趋势（正数为上升） */
  trends: {
    customerCount: number
    onlineAgents: number
    adoptionRate: number
    tuningCount: number
  }
}

/** Agent 卡片信息 */
export interface AgentInfo {
  key: string
  name: string
  description: string
  path: string
  icon: string
  accent: 'accent' | 'accent2'
}
