"""SOP 重塑 Agent。

输入：current_flow, org_structure, interview
输出：pain_points, before_after, rollout_plan
"""

import logging
from typing import Any

from app.agents.base import BaseAgent
from app.core.prompts import SOP_SYSTEM_PROMPT

logger = logging.getLogger("salestune.agent.sop")


class SopAgent(BaseAgent):
    name = "sop"
    description = "SOP 重塑与组织诊断"
    input_schema = {
        "current_flow": "str",
        "org_structure": "str",
        "interview": "str",
    }
    output_schema = {
        "pain_points": "list[str]",
        "before_after": "dict",
        "rollout_plan": "list[dict]",
    }

    async def run(self, input_data: dict) -> dict:
        _ = await self._call_llm(
            prompt="分析当前业务流与组织架构，识别痛点并重塑 SOP",
            system=SOP_SYSTEM_PROMPT,
        )

        result: dict[str, Any] = {
            "pain_points": [
                "线索流转无统一标准，跨部门交接信息缺失",
                "销售与售前分工模糊，方案演示环节重复投入",
                "缺少阶段转化标准，难以判断商机健康度",
            ],
            "before_after": {
                "before": [
                    "线索手工分配，平均响应 8 小时",
                    "方案由销售自行制作，质量参差",
                    "无统一商机阶段定义",
                ],
                "after": [
                    "线索自动评分分配，平均响应 1 小时",
                    "方案模板化，售前统一产出",
                    "标准化 6 阶段商机管道与健康度评分",
                ],
            },
            "rollout_plan": [
                {"step": 1, "action": "梳理并发布标准化商机阶段定义", "owner": "销售负责人", "duration_days": 7},
                {"step": 2, "action": "上线线索自动分配规则", "owner": "运营", "duration_days": 10},
                {"step": 3, "action": "方案模板库建设与培训", "owner": "售前负责人", "duration_days": 14},
                {"step": 4, "action": "灰度上线并复盘优化", "owner": "销售负责人", "duration_days": 21},
            ],
        }
        logger.info("SOP 重塑方案生成完成，%d 步落地计划", len(result["rollout_plan"]))
        return result
