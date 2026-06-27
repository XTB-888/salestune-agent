"""业务诊断 Agent。

输入：industry, interview_notes, info_level, env_params
输出：business_flow, maturity_score, adaptation_suggestions, tuning_tasks
"""

import logging
from typing import Any

from app.agents.base import BaseAgent
from app.core.prompts import DIAGNOSTIC_SYSTEM_PROMPT
from app.models.enums import InfoLevel

logger = logging.getLogger("salestune.agent.diagnostic")


class DiagnosticAgent(BaseAgent):
    name = "diagnostic"
    description = "业务流程诊断与成熟度评估"
    input_schema = {
        "industry": "str",
        "interview_notes": "str",
        "info_level": "InfoLevel",
        "env_params": "dict",
    }
    output_schema = {
        "business_flow": "list[str]",
        "maturity_score": "int(1-5)",
        "adaptation_suggestions": "list[str]",
        "tuning_tasks": "list[dict]",
    }

    async def run(self, input_data: dict) -> dict:
        industry = input_data.get("industry", "other")
        info_level = input_data.get("info_level", InfoLevel.PARTIAL)
        notes = input_data.get("interview_notes", "")

        # 真实环境下调用 LLM；此处 mock 返回演示数据
        _ = await self._call_llm(
            prompt=f"诊断行业 {industry}，信息完备度 {info_level}，访谈：{notes[:200]}",
            system=DIAGNOSTIC_SYSTEM_PROMPT,
        )

        result: dict[str, Any] = {
            "business_flow": [
                "线索获取（市场活动/转介绍）",
                "初步接触与需求确认",
                "方案演示与价值传递",
                "报价与异议处理",
                "商务谈判与签约",
                "交付与回款",
            ],
            "maturity_score": 3,
            "adaptation_suggestions": [
                "需求确认环节缺少结构化提问框架，建议引入 SPIN 提问法",
                "方案演示未结合客户 KPI，建议增加价值量化模型",
                "缺少异议处理话术库，建议沉淀常见异议与应对策略",
            ],
            "tuning_tasks": [
                {"name": "诊断Agent-行业知识增强", "priority": "high", "description": f"补充 {industry} 行业最佳实践语料"},
                {"name": "诊断Agent-提问框架适配", "priority": "medium", "description": "适配 SPIN/BANT 等提问框架"},
            ],
        }
        logger.info("业务诊断完成，成熟度 %s/5", result["maturity_score"])
        return result
