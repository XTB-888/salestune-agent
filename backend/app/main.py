"""FastAPI 应用入口。"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import __version__
from app.api.v1.router import api_router
from app.config import settings

# 日志配置
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("salestune")


def create_app() -> FastAPI:
    """创建并配置 FastAPI 应用。"""
    app = FastAPI(
        title="SalesTune Agent API",
        description="销冠智配师 SalesTune Agent 后端服务",
        version=__version__,
        debug=settings.DEBUG,
    )

    # CORS：开发环境允许所有来源
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # 挂载 v1 路由
    app.include_router(api_router, prefix=settings.API_V1_PREFIX)

    # 健康检查
    @app.get("/health", tags=["system"])
    async def health_check() -> dict:
        return {"status": "ok", "app": settings.APP_NAME, "version": __version__}

    @app.on_event("startup")
    async def on_startup() -> None:
        logger.info("SalesTune Agent 启动中... mock=%s", settings.llm_mock)
        logger.info("API 前缀: %s", settings.API_V1_PREFIX)

    @app.on_event("shutdown")
    async def on_shutdown() -> None:
        logger.info("SalesTune Agent 已停止")

    return app


app = create_app()
