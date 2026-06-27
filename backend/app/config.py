"""应用配置管理。

使用 pydantic-settings 从环境变量 / .env 文件读取配置。
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """全局配置项。"""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # 应用基础
    APP_NAME: str = "SalesTune Agent"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # LLM 配置
    LLM_API_KEY: str = "mock-key"
    LLM_BASE_URL: str = "https://api.openai.com/v1"
    LLM_MODEL: str = "gpt-4o-mini"

    # 数据库与向量库
    DATABASE_URL: str = "sqlite+aiosqlite:///./salestune.db"
    RAG_VECTOR_DB_URL: str = "http://localhost:6333"

    # Mock 开关：未配置真实 key 时自动启用 mock 模式
    @property
    def llm_mock(self) -> bool:
        """未配置真实 key 则走 mock。"""
        return not self.LLM_API_KEY or self.LLM_API_KEY.startswith("your-") or self.LLM_API_KEY == "mock-key"


@lru_cache
def get_settings() -> Settings:
    """获取单例配置。"""
    return Settings()


settings = get_settings()
