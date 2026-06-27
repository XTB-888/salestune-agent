"""Pydantic v2 请求/响应模型。

与各 Agent 的输入输出一一对应，便于接口联调。
"""

from typing import Any, Optional

from pydantic import BaseModel, Field

from app.models.enums import InfoLevel, Industry, TaskStatus


# ---------------------------------------------------------------------------
# 通用响应
# ---------------------------------------------------------------------------
class TaskCreatedResponse(BaseModel):
    """异步任务创建响应。"""

    task_id: str = Field(..., description="任务ID")
    status: TaskStatus = TaskStatus.PENDING
    message: str = "任务已创建"


class HealthResponse(BaseModel):
    status: str = "ok"
    app: str
    version: str


# ---------------------------------------------------------------------------
# 业务诊断 Agent
# ---------------------------------------------------------------------------
class DiagnosticRequest(BaseModel):
    industry: Industry = Industry.OTHER
    interview_notes: str = Field("", description="访谈纪要")
    info_level: InfoLevel = InfoLevel.PARTIAL
    env_params: dict[str, Any] = Field(default_factory=dict, description="环境参数")


class TuningTask(BaseModel):
    name: str
    priority: str = "medium"
    description: str = ""


class DiagnosticResult(BaseModel):
    business_flow: list[str] = Field(default_factory=list, description="还原的业务流程")
    maturity_score: int = Field(3, ge=1, le=5, description="成熟度评分 1-5")
    adaptation_suggestions: list[str] = Field(default_factory=list)
    tuning_tasks: list[TuningTask] = Field(default_factory=list)


class DiagnosticTaskResult(DiagnosticResult):
    task_id: str
    status: TaskStatus


# ---------------------------------------------------------------------------
# 赋能培训 Agent
# ---------------------------------------------------------------------------
class TrainingRequest(BaseModel):
    sales_script: str = Field("", description="销售话术")
    sop: str = Field("", description="标准作业流程")
    role: str = Field("销售", description="岗位角色")


class TrainingPackage(BaseModel):
    title: str
    modules: list[str] = Field(default_factory=list)
    duration_min: int = 30


class PracticeScenario(BaseModel):
    name: str
    customer_persona: str
    difficulty: str = "medium"
    script_outline: str = ""


class TrainingResult(BaseModel):
    training_packages: list[TrainingPackage] = Field(default_factory=list)
    practice_scenarios: list[PracticeScenario] = Field(default_factory=list)
    adoption_metrics: dict[str, Any] = Field(default_factory=dict)


class PracticeStartRequest(BaseModel):
    customer_id: str
    scenario_id: Optional[str] = None
    role: str = "销售"


class PracticeStartResponse(BaseModel):
    session_id: str
    scenario: PracticeScenario
    greeting: str


class AdoptionResponse(BaseModel):
    customer_id: str
    training_completion: float = Field(0.0, ge=0.0, le=1.0)
    practice_pass_rate: float = Field(0.0, ge=0.0, le=1.0)
    sop_adoption: float = Field(0.0, ge=0.0, le=1.0)
    notes: list[str] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# SOP 重塑 Agent
# ---------------------------------------------------------------------------
class SopAnalyzeRequest(BaseModel):
    current_flow: str = Field("", description="当前业务流")
    org_structure: str = Field("", description="组织架构")
    interview: str = Field("", description="访谈记录")


class SopRedesignRequest(SopAnalyzeRequest):
    pain_points: list[str] = Field(default_factory=list)


class BeforeAfter(BaseModel):
    before: list[str] = Field(default_factory=list)
    after: list[str] = Field(default_factory=list)


class RolloutStep(BaseModel):
    step: int
    action: str
    owner: str = "销售负责人"
    duration_days: int = 7


class SopResult(BaseModel):
    pain_points: list[str] = Field(default_factory=list)
    before_after: BeforeAfter = Field(default_factory=BeforeAfter)
    rollout_plan: list[RolloutStep] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# 数据飞轮 Agent
# ---------------------------------------------------------------------------
class FlywheelTrackRequest(BaseModel):
    customer_id: str
    usage_logs: list[dict[str, Any]] = Field(default_factory=list)
    conversations: list[dict[str, Any]] = Field(default_factory=list)
    funnel_data: dict[str, Any] = Field(default_factory=dict)


class FlywheelTrackResponse(BaseModel):
    customer_id: str
    received: int
    status: TaskStatus = TaskStatus.SUCCESS


class FlywheelReport(BaseModel):
    customer_id: str
    cleaned_data: dict[str, Any] = Field(default_factory=dict)
    efficiency_report: dict[str, Any] = Field(default_factory=dict)


class FeedbackItem(BaseModel):
    agent: str
    issue: str
    suggestion: str


class FlywheelFeedbackRequest(BaseModel):
    customer_id: str
    feedback: list[FeedbackItem] = Field(default_factory=list)


class FlywheelFeedbackResponse(BaseModel):
    customer_id: str
    tuning_tasks_created: int
    status: TaskStatus = TaskStatus.SUCCESS
