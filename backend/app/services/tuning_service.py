"""Agent 微调服务（mock 实现）。

模拟 LoRA 微调任务的创建与状态查询。
"""

import logging
import uuid
from typing import Any

from app.models.enums import TaskStatus

logger = logging.getLogger("salestune.tuning")


class TuningService:
    """Agent 微调服务。"""

    def __init__(self) -> None:
        # 任务ID -> 任务详情
        self._tasks: dict[str, dict[str, Any]] = {}

    async def create_lora_task(
        self,
        agent_name: str,
        dataset: list[dict[str, Any]],
        config: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """创建一个 LoRA 微调任务。"""
        task_id = f"lora-{uuid.uuid4().hex[:8]}"
        self._tasks[task_id] = {
            "task_id": task_id,
            "agent": agent_name,
            "samples": len(dataset),
            "config": config or {"lora_r": 8, "epochs": 3},
            "status": TaskStatus.RUNNING,
        }
        logger.info("创建微调任务 %s for agent=%s", task_id, agent_name)
        return self._tasks[task_id]

    async def get_task_status(self, task_id: str) -> dict[str, Any]:
        """查询微调任务状态。"""
        if task_id not in self._tasks:
            return {"task_id": task_id, "status": TaskStatus.FAILED, "message": "任务不存在"}
        # mock：直接标记为成功
        self._tasks[task_id]["status"] = TaskStatus.SUCCESS
        return self._tasks[task_id]

    async def list_tasks(self) -> list[dict[str, Any]]:
        """列出所有微调任务。"""
        return list(self._tasks.values())


tuning_service = TuningService()
