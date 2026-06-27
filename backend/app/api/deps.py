"""依赖注入。"""

import uuid
from typing import Any

from app.agents.planner import planner_agent
from app.services.analytics_service import analytics_service
from app.services.llm_service import llm_service
from app.services.rag_service import rag_service
from app.services.tuning_service import tuning_service


def get_planner():  # type: ignore[no-untyped-def]
    return planner_agent


def get_llm_service():  # type: ignore[no-untyped-def]
    return llm_service


def get_rag_service():  # type: ignore[no-untyped-def]
    return rag_service


def get_tuning_service():  # type: ignore[no-untyped-def]
    return tuning_service


def get_analytics_service():  # type: ignore[no-untyped-def]
    return analytics_service


def gen_task_id(prefix: str = "task") -> str:
    """生成任务ID。"""
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


# 简易内存任务存储（mock 环境使用）
task_store: dict[str, dict[str, Any]] = {}
