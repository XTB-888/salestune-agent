"""业务诊断接口。"""

import logging

from fastapi import APIRouter, Depends, HTTPException

from app.agents.planner import PlannerAgent
from app.api.deps import gen_task_id, get_planner, task_store
from app.models.enums import TaskStatus
from app.models.schemas import (
    DiagnosticRequest,
    DiagnosticResult,
    DiagnosticTaskResult,
    TaskCreatedResponse,
)

router = APIRouter()
logger = logging.getLogger("salestune.api.diagnostic")


@router.post("/diagnose", response_model=TaskCreatedResponse)
async def diagnose(
    req: DiagnosticRequest,
    planner: PlannerAgent = Depends(get_planner),
) -> TaskCreatedResponse:
    """执行业务诊断，返回任务ID（同步出结果并存入任务存储）。"""
    task_id = gen_task_id("diag")
    task_store[task_id] = {"status": TaskStatus.RUNNING}
    try:
        result = await planner.execute(
            "diagnostic",
            {
                "industry": req.industry.value,
                "interview_notes": req.interview_notes,
                "info_level": req.info_level.value,
                "env_params": req.env_params,
            },
        )
        task_store[task_id] = {"status": TaskStatus.SUCCESS, "result": result}
    except Exception as exc:  # pragma: no cover
        logger.exception("诊断失败")
        task_store[task_id] = {"status": TaskStatus.FAILED, "error": str(exc)}
        raise HTTPException(status_code=500, detail=f"诊断失败: {exc}")

    return TaskCreatedResponse(task_id=task_id, status=TaskStatus.SUCCESS, message="诊断完成")


@router.get("/diagnose/{task_id}", response_model=DiagnosticTaskResult)
async def get_diagnose_result(task_id: str) -> DiagnosticTaskResult:
    """查询诊断结果。"""
    task = task_store.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail=f"任务不存在: {task_id}")
    if task["status"] != TaskStatus.SUCCESS:
        return DiagnosticTaskResult(
            task_id=task_id,
            status=task["status"],
            business_flow=[],
            maturity_score=3,
            adaptation_suggestions=[],
            tuning_tasks=[],
        )
    result = task["result"]
    return DiagnosticTaskResult(task_id=task_id, status=TaskStatus.SUCCESS, **result)
