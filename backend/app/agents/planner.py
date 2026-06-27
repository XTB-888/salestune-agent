"""Planner 路由 Agent。

根据用户输入路由到对应子 Agent，支持单 Agent 调用与多 Agent 串联。
"""

import logging
from typing import Any

from app.agents.base import BaseAgent
from app.agents.diagnostic_agent import DiagnosticAgent
from app.agents.flywheel_agent import FlywheelAgent
from app.agents.sop_agent import SopAgent
from app.agents.training_agent import TrainingAgent
from app.core.prompts import PLANNER_SYSTEM_PROMPT
from app.models.enums import AgentName
from app.services.llm_service import llm_service

logger = logging.getLogger("salestune.agent.planner")

# 关键词路由表（mock 模式下基于关键词匹配）
_ROUTE_KEYWORDS: dict[str, list[str]] = {
    AgentName.DIAGNOSTIC.value: ["诊断", "业务流", "成熟度", "diagnose"],
    AgentName.TRAINING.value: ["培训", "陪练", "话术", "赋能", "training"],
    AgentName.SOP.value: ["sop", "流程重塑", "组织", "落地"],
    AgentName.FLYWHEEL.value: ["飞轮", "数据", "效能", "调参", "funnel"],
}


class PlannerAgent(BaseAgent):
    name = "planner"
    description = "总调度，路由到各子 Agent"
    input_schema = {"query": "str"}
    output_schema = {"agent": "str", "result": "dict"}

    def __init__(self) -> None:
        # 子 Agent 注册表
        self._registry: dict[str, BaseAgent] = {
            AgentName.DIAGNOSTIC.value: DiagnosticAgent(),
            AgentName.TRAINING.value: TrainingAgent(),
            AgentName.SOP.value: SopAgent(),
            AgentName.FLYWHEEL.value: FlywheelAgent(),
        }

    def register(self, agent: BaseAgent) -> None:
        """注册子 Agent。"""
        self._registry[agent.name] = agent

    @property
    def agents(self) -> dict[str, BaseAgent]:
        return self._registry

    async def route(self, query: str) -> str:
        """根据查询文本返回目标 agent 名称。"""
        # 真实环境下用 LLM 判断，mock 下用关键词匹配兜底
        lowered = query.lower()
        for agent_name, keywords in _ROUTE_KEYWORDS.items():
            if any(kw.lower() in lowered for kw in keywords):
                logger.info("Planner 路由：%s -> %s", query[:30], agent_name)
                return agent_name
        # 调用 LLM（mock 时返回 diagnostic）
        try:
            resp = await llm_service.chat(
                prompt=f"请判断以下问题应路由给哪个 agent（diagnostic/training/sop/flywheel）：{query}",
                system=PLANNER_SYSTEM_PROMPT,
            )
            for name in self._registry:
                if name in resp:
                    return name
        except Exception:  # pragma: no cover
            pass
        return AgentName.DIAGNOSTIC.value

    async def execute(self, agent_name: str, input_data: dict) -> dict:
        """执行指定子 Agent。"""
        agent = self._registry.get(agent_name)
        if agent is None:
            raise ValueError(f"未知 Agent: {agent_name}，可用: {list(self._registry.keys())}")
        return await agent.run(input_data)

    async def execute_chain(self, plan: list[tuple[str, dict]]) -> list[dict]:
        """按顺序串联执行多个子 Agent。"""
        results: list[dict[str, Any]] = []
        for agent_name, input_data in plan:
            res = await self.execute(agent_name, input_data)
            results.append({"agent": agent_name, "result": res})
        return results

    async def run(self, input_data: dict) -> dict:
        """便捷入口：根据 query 自动路由并执行。"""
        query = input_data.get("query", "")
        agent_name = await self.route(query)
        # 透传其余参数
        payload = {k: v for k, v in input_data.items() if k != "query"}
        result = await self.execute(agent_name, payload)
        return {"agent": agent_name, "result": result}


planner_agent = PlannerAgent()
