import { requestWithFallback } from './client'
import type { DiagnosticRequest, DiagnosticResult } from '@/types'

/**
 * 业务诊断相关 API。
 * 后端路由前缀：/api/v1/diagnostic
 */

const PREFIX = '/api/v1/diagnostic'

/** 本地 mock：诊断结果兜底数据 */
function mockDiagnosticResult(req: DiagnosticRequest): DiagnosticResult {
  return {
    task_id: `diag-mock-${Date.now()}`,
    status: 'success',
    business_flow: [
      '线索获取（市场活动/转介绍）',
      '初步接触与需求确认',
      '方案演示与价值传递',
      '报价与异议处理',
      '商务谈判与签约',
      '交付与回款',
    ],
    maturity_score: 3,
    adaptation_suggestions: [
      '需求确认环节缺少结构化提问框架，建议引入 SPIN 提问法',
      '方案演示未结合客户 KPI，建议增加价值量化模型',
      '缺少异议处理话术库，建议沉淀常见异议与应对策略',
    ],
    tuning_tasks: [
      {
        name: '诊断Agent-行业知识增强',
        priority: 'high',
        description: `补充 ${req.industry} 行业最佳实践语料`,
      },
      {
        name: '诊断Agent-提问框架适配',
        priority: 'medium',
        description: '适配 SPIN/BANT 等提问框架',
      },
    ],
  }
}

/**
 * 执行业务诊断。
 *
 * 后端为异步模式：先 POST 创建任务，再用 task_id 轮询结果。
 * 此处封装为同步返回结果（内部串行调用），失败时使用 mock。
 */
export async function diagnose(req: DiagnosticRequest): Promise<DiagnosticResult> {
  // 1. 创建诊断任务
  const created = await requestWithFallback<{ task_id: string; status: string; message: string }>(
    {
      method: 'POST',
      url: `${PREFIX}/diagnose`,
      data: req,
    },
    { task_id: '', status: 'success', message: 'mock' },
  )

  // 后端不可用（task_id 为空）直接返回 mock
  if (!created.task_id) {
    return mockDiagnosticResult(req)
  }

  // 2. 拉取诊断结果
  return requestWithFallback<DiagnosticResult>(
    {
      method: 'GET',
      url: `${PREFIX}/diagnose/${created.task_id}`,
    },
    mockDiagnosticResult(req),
  )
}
