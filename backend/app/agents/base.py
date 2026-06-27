"""Agent 抽象基类。

所有子 Agent 继承 BaseAgent，实现 run 方法。
提供 LLM 调用辅助方法。
"""

import logging
from abc import ABC, abstractmethod
from typing import Any, Optional

from app.services.llm_service import llm_service

logger = logging.getLogger("salestune.agent")


class BaseAgent(ABC):
    """Agent 抽象基类。"""

    # 子类需覆盖以下属性
    name: str = "base"
    description: str = "基础 Agent"
    input_schema: dict[str, Any] = {}
    output_schema: dict[str, Any] = {}

    @abstractmethod
    async def run(self, input_data: dict) -> dict:
        """执行 Agent 核心逻辑，返回结构化结果。"""
        raise NotImplementedError

    async def _call_llm(self, prompt: str, system: Optional[str] = None) -> str:
        """调用 LLM 的辅助方法（返回文本）。"""
        return await llm_service.chat(prompt, system=system)

    async def _call_llm_json(self, prompt: str, system: Optional[str] = None) -> Any:
        """调用 LLM 并解析为 JSON。"""
        return await llm_service.chat_json(prompt, system=system)

    def __repr__(self) -> str:
        return f"<{self.__class__.__name__} name={self.name}>"
