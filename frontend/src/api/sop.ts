import { requestWithFallback } from './client'
import type { SopAnalyzeRequest, SopResult } from '@/types'

/**
 * SOP 重塑相关 API。
 * 后端路由前缀：/api/v1/sop
 */

const PREFIX = '/api/v1/sop'

/** 本地 mock：SOP 重塑结果兜底 */
function mockSopResult(): SopResult {
  return {
    pain_points: [
      '线索流转无统一标准，跨部门交接信息缺失',
      '销售与售前分工模糊，方案演示环节重复投入',
      '缺少阶段转化标准，难以判断商机健康度',
    ],
    before_after: {
      before: [
        '线索手工分配，平均响应 8 小时',
        '方案由销售自行制作，质量参差',
        '无统一商机阶段定义',
      ],
      after: [
        '线索自动评分分配，平均响应 1 小时',
        '方案模板化，售前统一产出',
        '标准化 6 阶段商机管道与健康度评分',
      ],
    },
    rollout_plan: [
      { step: 1, action: '梳理并发布标准化商机阶段定义', owner: '销售负责人', duration_days: 7 },
      { step: 2, action: '上线线索自动分配规则', owner: '运营', duration_days: 10 },
      { step: 3, action: '方案模板库建设与培训', owner: '售前负责人', duration_days: 14 },
      { step: 4, action: '灰度上线并复盘优化', owner: '销售负责人', duration_days: 21 },
    ],
  }
}

/** SOP 分析（识别痛点） */
export async function analyzeSop(req: SopAnalyzeRequest): Promise<SopResult> {
  return requestWithFallback<SopResult>(
    {
      method: 'POST',
      url: `${PREFIX}/analyze`,
      data: req,
    },
    mockSopResult(),
  )
}

/** SOP 重塑（前后对比 + 落地路径） */
export async function redesignSop(
  req: SopAnalyzeRequest & { pain_points?: string[] },
): Promise<SopResult> {
  return requestWithFallback<SopResult>(
    {
      method: 'POST',
      url: `${PREFIX}/redesign`,
      data: req,
    },
    mockSopResult(),
  )
}
