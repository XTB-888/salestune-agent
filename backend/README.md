# SalesTune Agent Backend

> 销冠智配师 SalesTune Agent —— 面向 B2B 销售的智能体后端服务。

基于 FastAPI 构建的多 Agent 后端骨架，包含业务诊断、赋能培训、SOP 重塑、数据飞轮四大子 Agent，由 Planner 统一路由调度。**未配置真实 LLM/DB 时自动走 mock 模式**，可直接启动并用于前端联调。

## 快速开始

```bash
# 1. 安装依赖
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# 2. 配置环境变量
cp .env.example .env

# 3. 启动服务
uvicorn app.main:app --reload --port 8000

# 4. 查看文档
#    Swagger:  http://localhost:8000/docs
#    ReDoc:    http://localhost:8000/redoc
```

Docker 启动：

```bash
docker compose up --build
```

运行测试：

```bash
pytest -v
```

## API 概览

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 系统 | GET | `/health` | 健康检查 |
| 业务诊断 | POST | `/api/v1/diagnostic/diagnose` | 执行业务诊断 |
| 业务诊断 | GET | `/api/v1/diagnostic/diagnose/{task_id}` | 查询诊断结果 |
| 赋能培训 | POST | `/api/v1/training/packages` | 生成培训包与陪练场景 |
| 赋能培训 | POST | `/api/v1/training/practice` | 启动陪练会话 |
| 赋能培训 | GET | `/api/v1/training/adoption/{customer_id}` | 查询培训采纳度 |
| SOP重塑 | POST | `/api/v1/sop/analyze` | 组织诊断 |
| SOP重塑 | POST | `/api/v1/sop/redesign` | SOP 重塑 |
| 数据飞轮 | POST | `/api/v1/flywheel/track` | 上传使用数据 |
| 数据飞轮 | GET | `/api/v1/flywheel/report/{customer_id}` | 获取效能报告 |
| 数据飞轮 | POST | `/api/v1/flywheel/feedback` | 回流调参 |

## 项目结构

```
salestune-agent-backend/
├── app/
│   ├── main.py            # FastAPI 入口
│   ├── config.py          # 配置管理
│   ├── api/v1/            # 路由层（diagnostic/training/sop/flywheel）
│   ├── agents/            # Agent 层（planner + 四个子 Agent）
│   ├── models/            # Pydantic 模型与枚举
│   ├── services/          # 服务层（llm/rag/tuning/analytics）
│   ├── core/prompts.py    # Prompt 模板
│   └── db/session.py      # 数据库 session
├── tests/                 # 接口测试
├── requirements.txt
├── Dockerfile / docker-compose.yml
└── .env.example
```

## 说明

- `LLM_API_KEY` 留空或为占位值时，`LLMService` 自动切换 mock 模式，返回演示数据。
- 各子 Agent 返回结构化演示数据，字段与 `app/models/schemas.py` 一致，便于前端联调。
- 接入真实 LLM 仅需在 `.env` 配置 `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL`。
