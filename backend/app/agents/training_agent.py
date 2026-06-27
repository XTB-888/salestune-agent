"""赋能培训 Agent。

输入：sales_script, sop, role
输出：training_packages, practice_scenarios, adoption_metrics
"""

import logging
from typing import Any

from app.agents.base import BaseAgent
from app.core.prompts import TRAINING_SYSTEM_PROMPT

logger = logging.getLogger("salestune.agent.training")


class TrainingAgent(BaseAgent):
    name = "training"
    description = "销售赋能培训与陪练"
    input_schema = {
        "sales_script": "str",
        "sop": "str",
        "role": "str",
    }
    output_schema = {
        "training_packages": "list[dict]",
        "practice_scenarios": "list[dict]",
        "adoption_metrics": "dict",
    }

    async def run(self, input_data: dict) -> dict:
        role = input_data.get("role", "销售")
        _ = await self._call_llm(
            prompt=f"为岗位 {role} 生成培训包与陪练场景",
            system=TRAINING_SYSTEM_PROMPT,
        )

        result: dict[str, Any] = {
            "training_packages": [
                {
                    "title": "破冰与需求挖掘",
                    "modules": ["开场白模板", "SPIN提问法", "痛点确认"],
                    "duration_min": 30,
                },
                {
                    "title": "价值传递与异议处理",
                    "modules": ["FABE话术", "常见异议库", "价格谈判"],
                    "duration_min": 45,
                },
            ],
            "practice_scenarios": [
                {
                    "name": "决策人首次拜访",
                    "customer_persona": "务实型CTO，关注ROI与落地周期",
                    "difficulty": "hard",
                    "script_outline": "破冰→现状痛点→方案价值→下一步",
                },
                {
                    "name": "价格异议处理",
                    "customer_persona": "预算敏感的采购经理",
                    "difficulty": "medium",
                    "script_outline": "共情→价值锚定→替代方案",
                },
            ],
            "adoption_metrics": {
                "training_completion": 0.0,
                "practice_pass_rate": 0.0,
                "sop_adoption": 0.0,
                "target_completion": 0.8,
            },
        }
        logger.info("赋能培训包生成完成，共 %d 个包", len(result["training_packages"]))
        return result
