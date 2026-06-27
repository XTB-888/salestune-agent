"""LLM 调用封装。

封装 OpenAI 兼容 API 调用；未配置真实 key 时走 mock 模式，
返回固定演示文本，保证项目可独立运行与联调。
"""

import json
import logging
from typing import Any, Optional

from app.config import settings

logger = logging.getLogger("salestune.llm")


class LLMService:
    """LLM 调用服务。"""

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
    ) -> None:
        self.api_key = api_key or settings.LLM_API_KEY
        self.base_url = base_url or settings.LLM_BASE_URL
        self.model = model or settings.LLM_MODEL
        self.mock = settings.llm_mock
        self._client: Any = None

    def _get_client(self) -> Any:
        """惰性初始化 OpenAI 客户端。"""
        if self.mock:
            return None
        if self._client is None:
            # 延迟导入，避免 mock 环境下强依赖
            from openai import AsyncOpenAI

            self._client = AsyncOpenAI(api_key=self.api_key, base_url=self.base_url)
        return self._client

    async def chat(
        self,
        prompt: str,
        system: Optional[str] = None,
        temperature: float = 0.2,
    ) -> str:
        """调用 LLM 完成对话，返回文本。"""
        if self.mock:
            logger.debug("LLM mock 模式：返回占位文本")
            return self._mock_response(prompt, system)

        client = self._get_client()
        messages: list[dict[str, str]] = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        try:
            resp = await client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=temperature,
            )
            return resp.choices[0].message.content or ""
        except Exception as exc:  # pragma: no cover - 真实调用异常兜底
            logger.warning("LLM 调用失败，回退 mock：%s", exc)
            return self._mock_response(prompt, system)

    async def chat_json(
        self,
        prompt: str,
        system: Optional[str] = None,
    ) -> Any:
        """调用 LLM 并解析为 JSON。mock 模式下直接返回结构化占位数据。"""
        text = await self.chat(prompt, system)
        if self.mock:
            # mock 已返回合法 JSON 字符串
            return json.loads(text)
        try:
            # 兼容可能包含 markdown 代码块的情况
            cleaned = text.strip().strip("`")
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
            return json.loads(cleaned)
        except json.JSONDecodeError:
            logger.warning("LLM 返回非 JSON，返回原始文本包装")
            return {"raw": text}

    def _mock_response(self, prompt: str, system: Optional[str]) -> str:
        """mock 模式占位响应（返回合法 JSON 字符串）。"""
        return json.dumps(
            {"mock": True, "echo_prompt": prompt[:200], "system": system or ""},
            ensure_ascii=False,
        )


# 单例
llm_service = LLMService()
