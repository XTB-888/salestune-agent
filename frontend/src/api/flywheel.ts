import { requestWithFallback } from './client'
import type {
  FeedbackItem,
  FlywheelFeedbackResponse,
  FlywheelReport,
  FlywheelTrackRequest,
  FlywheelTrackResponse,
} from '@/types'

/**
 * 数据飞轮相关 API。
 * 后端路由前缀：/api/v1/flywheel
 */

const PREFIX = '/api/v1/flywheel'

/** 本地 mock：飞轮报告兜底 */
export function mockFlywheelReport(customerId = 'demo'): FlywheelReport {
  return {
    customer_id: customerId,
    cleaned_data: {
      logs_count: 1280,
      conversations_count: 342,
      funnel_stages: ['线索', '商机', '方案', '报价', '签约'],
    },
    efficiency_report: {
      summary: '近 7 天数据回流完成，整体效能提升 12%',
      metrics: {
        data_accumulation: 78,
        analysis_depth: 65,
        tuning_precision: 71,
        business_efficiency: 82,
      },
      table: [
        { dimension: '线索转化率', current: '24.5%', baseline: '19.8%', delta: '+4.7%' },
        { dimension: '平均成单周期', current: '32 天', baseline: '41 天', delta: '-9 天' },
        { dimension: '方案采纳率', current: '68%', baseline: '55%', delta: '+13%' },
        { dimension: '陪练通过率', current: '76%', baseline: '62%', delta: '+14%' },
      ],
      recommendations: [
        { agent: 'diagnostic', issue: '需求确认环节提问不够深入', suggestion: '补充追问型提示词，提升痛点挖掘深度' },
        { agent: 'training', issue: '价格异议场景通过率偏低', suggestion: '增加价格异议专项陪练样本' },
        { agent: 'sop', issue: '商机阶段定义仍存歧义', suggestion: '补充阶段准入/准出标准' },
      ],
    },
  }
}

/** 上传使用数据，触发飞轮分析 */
export async function trackData(req: FlywheelTrackRequest): Promise<FlywheelTrackResponse> {
  return requestWithFallback<FlywheelTrackResponse>(
    {
      method: 'POST',
      url: `${PREFIX}/track`,
      data: req,
    },
    {
      customer_id: req.customer_id,
      received: (req.usage_logs?.length ?? 0) + (req.conversations?.length ?? 0),
      status: 'success',
    },
  )
}

/** 获取客户效能报告 */
export async function getFlywheelReport(customerId: string): Promise<FlywheelReport> {
  return requestWithFallback<FlywheelReport>(
    {
      method: 'GET',
      url: `${PREFIX}/report/${customerId}`,
    },
    mockFlywheelReport(customerId),
  )
}

/** 回流调参：将反馈转化为微调任务 */
export async function feedbackTuning(
  customerId: string,
  feedback: FeedbackItem[],
): Promise<FlywheelFeedbackResponse> {
  return requestWithFallback<FlywheelFeedbackResponse>(
    {
      method: 'POST',
      url: `${PREFIX}/feedback`,
      data: { customer_id: customerId, feedback },
    },
    {
      customer_id: customerId,
      tuning_tasks_created: feedback.length,
      status: 'success',
    },
  )
}
