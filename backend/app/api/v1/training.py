"""赋能培训接口。"""

import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException

from app.agents.planner import PlannerAgent
from app.api.deps import get_planner, task_store
from app.models.schemas import (
    AdoptionResponse,
    PracticeScenario,
    PracticeStartRequest,
    PracticeStartResponse,
    TrainingRequest,
    TrainingResult,
)

router = APIRouter()
logger = logging.getLogger("salestune.api.training")


@router.post("/packages", response_model=TrainingResult)
async def gen_training_packages(
    req: TrainingRequest,
    planner: PlannerAgent = Depends(get_planner),
) -> TrainingResult:
    """生成培训包与陪练场景。"""
    result = await planner.execute(
        "training",
        {"sales_script": req.sales_script, "sop": req.sop, "role": req.role},
    )
    return TrainingResult(**result)


@router.post("/practice", response_model=PracticeStartResponse)
async def start_practice(req: PracticeStartRequest) -> PracticeStartResponse:
    """启动一次陪练会话。"""
    # mock：返回一个固定场景
    scenario = PracticeScenario(
        name="决策人首次拜访",
        customer_persona="务实型CTO，关注ROI与落地周期",
        difficulty="hard",
        script_outline="破冰→现状痛点→方案价值→下一步",
    )
    session_id = f"practice-{uuid.uuid4().hex[:8]}"
    task_store[session_id] = {"customer_id": req.customer_id, "scenario": scenario.model_dump()}
    return PracticeStartResponse(
        session_id=session_id,
        scenario=scenario,
        greeting=f"您好 {req.role}，我们今天聊聊贵司在销售增长上的目标吧？",
    )


@router.get("/adoption/{customer_id}", response_model=AdoptionResponse)
async def get_adoption(customer_id: str) -> AdoptionResponse:
    """查询客户培训采纳度。"""
    if not customer_id:
        raise HTTPException(status_code=400, detail="customer_id 不能为空")
    # mock：返回演示数据
    return AdoptionResponse(
        customer_id=customer_id,
        training_completion=0.72,
        practice_pass_rate=0.65,
        sop_adoption=0.58,
        notes=[
            "价格异议场景通过率偏低，建议加强专项陪练",
            "新 SOP 在西区团队采纳较慢，需补充培训",
        ],
    )
