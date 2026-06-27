"""RAG 知识库服务（mock 实现）。

提供文档索引与检索接口，真实环境下对接向量数据库。
"""

import logging
from typing import Any

from app.config import settings

logger = logging.getLogger("salestune.rag")


class RAGService:
    """RAG 检索增强服务。"""

    def __init__(self, vector_db_url: str | None = None) -> None:
        self.vector_db_url = vector_db_url or settings.RAG_VECTOR_DB_URL
        # 内存中的简易知识库
        self._store: dict[str, str] = {}

    async def index(self, docs: dict[str, str]) -> int:
        """索引文档，返回索引条数。"""
        self._store.update(docs)
        logger.info("RAG 索引 %d 条文档，当前共 %d 条", len(docs), len(self._store))
        return len(docs)

    async def retrieve(self, query: str, top_k: int = 3) -> list[dict[str, Any]]:
        """检索相关文档（mock：返回简单匹配结果）。"""
        results: list[dict[str, Any]] = []
        for key, content in self._store.items():
            if query.lower() in content.lower() or query.lower() in key.lower():
                results.append({"id": key, "content": content, "score": 0.9})
            if len(results) >= top_k:
                break
        # 没命中也返回一个占位，便于联调
        if not results:
            results.append(
                {"id": "mock-doc", "content": f"未找到与「{query}」相关的知识条目", "score": 0.0}
            )
        return results

    async def health(self) -> dict[str, Any]:
        """向量库健康检查。"""
        return {"vector_db_url": self.vector_db_url, "docs": len(self._store)}


rag_service = RAGService()
