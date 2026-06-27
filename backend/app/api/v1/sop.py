"""SOP 重塑接口。"""

from fastapi import APIRouter, Depends

from app.agents.planner import PlannerAgent
from app.api.deps import get_planner
from app.models.schemas import SopAnalyzeRequest, SopRedesignRequest, SopResult

router = APIRouter()


@router.post("/analyze", response_model=SopResult)
async def analyze_sop(
    req: SopAnalyzeRequest,
    planner: PlannerAgent = Depends(get_planner),
) -> SopResult:
    """组织诊断：识别当前 SOP 的痛点。"""
    result = await planner.execute(
        "sop",
        {
            "current_flow": req.current_flow,
            "org_structure": req.org_structure,
            "interview": req.interview,
        },
    )
    # 仅返回痛点部分（before_after / rollout_plan 留给 redesign）
    return SopResult(
        pain_points=result.get("pain_points", []),
        before_after=result.get("before_after", {}),
        rollout_plan=result.get("rollout_plan", []),
    )


@router.post("/redesign", response_model=SopResult)
async def redesign_sop(
    req: SopRedesignRequest,
    planner: PlannerAgent = Depends(get_planner),
) -> SopResult:
    """SOP 重塑：输出前后对比与落地推进计划。"""
    result = await planner.execute(
        "sop",
        {
            "current_flow": req.current_flow,
            "org_structure": req.org_structure,
            "interview": req.interview,
            "pain_points": req.pain_points,
        },
    )
    return SopResult(**result)
