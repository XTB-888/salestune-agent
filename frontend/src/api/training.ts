import { requestWithFallback } from './client'
import type {
  PracticeStartRequest,
  PracticeStartResponse,
  TrainingRequest,
  TrainingResult,
} from '@/types'

/**
 * 赋能培训相关 API。
 * 后端路由前缀：/api/v1/training
 */

const PREFIX = '/api/v1/training'

/** 本地 mock：培训结果兜底 */
function mockTrainingResult(): TrainingResult {
  return {
    training_packages: [
      {
        title: '破冰与需求挖掘',
        modules: ['开场白模板', 'SPIN提问法', '痛点确认'],
        duration_min: 30,
      },
      {
        title: '价值传递与异议处理',
        modules: ['FABE话术', '常见异议库', '价格谈判'],
        duration_min: 45,
      },
    ],
    practice_scenarios: [
      {
        name: '决策人首次拜访',
        customer_persona: '务实型CTO，关注ROI与落地周期',
        difficulty: 'hard',
        script_outline: '破冰→现状痛点→方案价值→下一步',
      },
      {
        name: '价格异议处理',
        customer_persona: '预算敏感的采购经理',
        difficulty: 'medium',
        script_outline: '共情→价值锚定→替代方案',
      },
    ],
    adoption_metrics: {
      training_completion: 0.72,
      practice_pass_rate: 0.65,
      sop_adoption: 0.58,
      target_completion: 0.8,
    },
  }
}

/** 生成培训包与陪练场景 */
export async function generateTraining(req: TrainingRequest): Promise<TrainingResult> {
  return requestWithFallback<TrainingResult>(
    {
      method: 'POST',
      url: `${PREFIX}/packages`,
      data: req,
    },
    mockTrainingResult(),
  )
}

/** 启动陪练会话 */
export async function startPractice(req: PracticeStartRequest): Promise<PracticeStartResponse> {
  return requestWithFallback<PracticeStartResponse>(
    {
      method: 'POST',
      url: `${PREFIX}/practice`,
      data: req,
    },
    {
      session_id: `practice-mock-${Date.now()}`,
      scenario: {
        name: '决策人首次拜访',
        customer_persona: '务实型CTO，关注ROI与落地周期',
        difficulty: 'hard',
        script_outline: '破冰→现状痛点→方案价值→下一步',
      },
      greeting: `您好 ${req.role}，我们今天聊聊贵司在销售增长上的目标吧？`,
    },
  )
}
