"""数据分析服务（mock 实现）。

负责原始数据清洗、效能分析与报告生成。
"""

import logging
from typing import Any

logger = logging.getLogger("salestune.analytics")


class AnalyticsService:
    """数据分析服务。"""

    async def clean_data(
        self,
        usage_logs: list[dict[str, Any]],
        conversations: list[dict[str, Any]],
        funnel_data: dict[str, Any],
    ) -> dict[str, Any]:
        """清洗原始数据，返回统计摘要。"""
        cleaned_logs = [log for log in usage_logs if log]
        cleaned_convs = [c for c in conversations if c]
        return {
            "logs_count": len(cleaned_logs),
            "conversations_count": len(cleaned_convs),
            "funnel_stages": list(funnel_data.keys()) if funnel_data else [],
            "dedup_rate": 0.05,
        }

    async def analyze(self, cleaned: dict[str, Any]) -> dict[str, Any]:
        """对清洗后数据做效能分析。"""
        return {
            "avg_response_time_s": 1.8,
            "intent_accuracy": 0.92,
            "conversion_rate": 0.21,
            "drop_off_stage": cleaned.get("funnel_stages", ["提案"])[-1] if cleaned.get("funnel_stages") else "提案",
        }

    async def generate_report(self, customer_id: str, analysis: dict[str, Any]) -> dict[str, Any]:
        """生成完整效能报告。"""
        return {
            "customer_id": customer_id,
            "summary": "整体效能良好，提案阶段转化率有提升空间",
            "metrics": analysis,
            "recommendations": [
                "优化提案阶段话术，强化价值锚点",
                "对低意图对话增加澄清式追问",
            ],
        }


analytics_service = AnalyticsService()
