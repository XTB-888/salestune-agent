"""数据飞轮接口。"""

import logging

from fastapi import APIRouter, Depends, HTTPException

from app.agents.planner import PlannerAgent
from app.api.deps import get_planner, task_store
from app.models.enums import TaskStatus
from app.models.schemas import (
    FlywheelFeedbackRequest,
    FlywheelFeedbackResponse,
    FlywheelReport,
    FlywheelTrackRequest,
    FlywheelTrackResponse,
)
from app.services.tuning_service import tuning_service

router = APIRouter()
logger = logging.getLogger("salestune.api.flywheel")


@router.post("/track", response_model=FlywheelTrackResponse)
async def track_data(
    req: FlywheelTrackRequest,
    planner: PlannerAgent = Depends(get_planner),
) -> FlywheelTrackResponse:
    """上传使用数据，触发飞轮分析与存储。"""
    received = len(req.usage_logs) + len(req.conversations)
    task_store[f"flywheel-{req.customer_id}"] = {
        "status": TaskStatus.SUCCESS,
        "payload": req.model_dump(),
    }
    # 同时跑一次飞轮 Agent 分析并缓存结果
    result = await planner.execute(
        "flywheel",
        {
            "customer_id": req.customer_id,
            "usage_logs": req.usage_logs,
            "conversations": req.conversations,
            "funnel_data": req.funnel_data,
        },
    )
    task_store[f"flywheel-report-{req.customer_id}"] = result
    return FlywheelTrackResponse(customer_id=req.customer_id, received=received, status=TaskStatus.SUCCESS)


@router.get("/report/{customer_id}", response_model=FlywheelReport)
async def get_report(customer_id: str) -> FlywheelReport:
    """获取客户效能报告。"""
    cached = task_store.get(f"flywheel-report-{customer_id}")
    if cached:
        return FlywheelReport(
            customer_id=customer_id,
            cleaned_data=cached.get("cleaned_data", {}),
            efficiency_report=cached.get("efficiency_report", {}),
        )
    # mock：未上传数据时返回示例报告
    return FlywheelReport(
        customer_id=customer_id,
        cleaned_data={"logs_count": 0, "conversations_count": 0, "funnel_stages": []},
        efficiency_report={
            "summary": "暂无数据，请先调用 /flywheel/track 上传数据",
            "metrics": {},
            "recommendations": [],
        },
    )


@router.post("/feedback", response_model=FlywheelFeedbackResponse)
async def feedback_tuning(req: FlywheelFeedbackRequest) -> FlywheelFeedbackResponse:
    """回流调参：将反馈转化为微调任务。"""
    if not req.feedback:
        raise HTTPException(status_code=400, detail="feedback 不能为空")
    created = 0
    for item in req.feedback:
        await tuning_service.create_lora_task(
            agent_name=item.agent,
            dataset=[{"issue": item.issue, "suggestion": item.suggestion}],
        )
        created += 1
    return FlywheelFeedbackResponse(
        customer_id=req.customer_id,
        tuning_tasks_created=created,
        status=TaskStatus.SUCCESS,
    )
