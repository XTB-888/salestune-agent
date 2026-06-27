"""数据飞轮 Agent。

输入：usage_logs, conversations, funnel_data
输出：cleaned_data, efficiency_report, tuning_feedback
"""

import logging
from typing import Any

from app.agents.base import BaseAgent
from app.core.prompts import FLYWHEEL_SYSTEM_PROMPT
from app.services.analytics_service import analytics_service

logger = logging.getLogger("salestune.agent.flywheel")


class FlywheelAgent(BaseAgent):
    name = "flywheel"
    description = "数据飞轮、效能分析与回流调参"
    input_schema = {
        "usage_logs": "list[dict]",
        "conversations": "list[dict]",
        "funnel_data": "dict",
    }
    output_schema = {
        "cleaned_data": "dict",
        "efficiency_report": "dict",
        "tuning_feedback": "list[dict]",
    }

    async def run(self, input_data: dict) -> dict:
        usage_logs = input_data.get("usage_logs", [])
        conversations = input_data.get("conversations", [])
        funnel_data = input_data.get("funnel_data", {})

        _ = await self._call_llm(
            prompt="对使用日志与对话进行清洗分析，产出效能报告与调参反馈",
            system=FLYWHEEL_SYSTEM_PROMPT,
        )

        # 复用 analytics_service 做真实清洗与分析
        cleaned = await analytics_service.clean_data(usage_logs, conversations, funnel_data)
        analysis = await analytics_service.analyze(cleaned)
        report = await analytics_service.generate_report(
            input_data.get("customer_id", "unknown"), analysis
        )

        result: dict[str, Any] = {
            "cleaned_data": cleaned,
            "efficiency_report": report,
            "tuning_feedback": [
                {
                    "agent": "diagnostic",
                    "issue": "需求确认环节提问不够深入",
                    "suggestion": "补充追问型提示词，提升痛点挖掘深度",
                },
                {
                    "agent": "training",
                    "issue": "价格异议场景通过率偏低",
                    "suggestion": "增加价格异议专项陪练样本",
                },
            ],
        }
        logger.info("数据飞轮分析完成，反馈 %d 条", len(result["tuning_feedback"]))
        return result
