# 销冠智配师 SalesTune Agent

> 面向地产 / 家装 / 医美等前线销售场景，提供「诊断 — 调参 — 培训 — 复盘」全链路的软硬件一体化 Agent 调优平台。

把资深交付顾问的经验沉淀为可复用、可追溯、可迭代的 Agent 能力，缩短上线排异期，构建数据飞轮。

---

## 一、产品定位

- **服务对象**：交付实施顾问、客户销售一线、销售管理层、运营团队
- **核心价值**：经验沉淀可复用 → 上线周期 ↓ → 数据闭环越用越准
- **覆盖行业**：地产、家装、医美、教培等高客单长决策链销售场景

## 二、核心能力：四大子 Agent

| Agent | 对应职责 | 核心能力 |
|-------|---------|---------|
| 🔍 **业务诊断 Agent** | 业务场景诊断与产品适配调优 | 业务流解构、信息化成熟度评估、软硬件参数适配、微调任务卡输出 |
| 🎓 **赋能培训 Agent** | 客户产品赋能与落地培训 | 分层培训包生成、贴身陪练模拟、采纳率埋点追踪 |
| 🔄 **SOP 重塑 Agent** | 销售 SOP 流程优化咨询 | 组织诊断、Before/After 流程对比、配套制度与落地路径 |
| 📊 **数据飞轮 Agent** | 数据驱动效能优化 | 数据清洗、多维效能分析、低效环节回流调参闭环 |

## 三、仓库结构

```
salestune-repo/
├── docs/                    # 产品设计方案（HTML 报告，浏览器直接打开）
│   ├── salestune-agent.html
│   ├── assets/              # 图表与配图
│   └── _shared/             # 字体、JS 库
├── backend/                 # FastAPI 后端
│   ├── app/
│   │   ├── agents/          # 四大 Agent + Planner 路由
│   │   ├── api/v1/          # REST 接口
│   │   ├── services/        # LLM / RAG / 微调 / 分析
│   │   ├── models/          # Pydantic 模型
│   │   └── core/            # Prompt 模板
│   ├── tests/
│   ├── Dockerfile
│   └── docker-compose.yml
└── frontend/                # React + Vite 控制台
    ├── src/
    │   ├── pages/           # Dashboard / Diagnostic / Training / SOP / Flywheel
    │   ├── components/      # Layout / StatCard / AgentCard
    │   ├── api/             # API 封装 + mock fallback
    │   └── router/
    └── package.json
```

## 四、技术架构

```
┌─────────────────────────────────────────────┐
│  应用层：调参台 / 陪练间 / SOP 画布 / 效能看板    │
├─────────────────────────────────────────────┤
│  Agent 编排层（4 子 Agent + Planner 路由）       │
│  · 诊断 Agent  · 赋能 Agent                    │
│  · SOP Agent   · 飞轮 Agent                    │
├─────────────────────────────────────────────┤
│  能力层：LLM 微调 / RAG(话术&案例库) /            │
│         规则引擎 / 数据分析 / 硬件参数下发          │
└─────────────────────────────────────────────┘
```

- **Planner 路由**：根据输入自动分派到对应子 Agent，支持多 Agent 串联（诊断 → 调参 → 生成培训包）
- **RAG 知识库**：行业话术库、历史交付案例、SOP 模板
- **微调通道**：LoRA 轻量微调，落地行业差异化策略
- **闭环飞轮**：四模块数据互通，使用即训练，越用越准

## 五、快速开始

### 后端

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

启动后访问：
- 健康检查：http://localhost:8000/health
- API 文档：http://localhost:8000/docs

### 前端

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

访问 http://localhost:5173

### Docker 一键启动

```bash
cd backend
docker-compose up -d
```

## 六、API 概览

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 诊断 | POST | `/api/v1/diagnostic/diagnose` | 执行业务诊断 |
| 诊断 | GET | `/api/v1/diagnostic/{task_id}` | 查询诊断结果 |
| 培训 | POST | `/api/v1/training/packages` | 生成培训包 |
| 培训 | POST | `/api/v1/training/practice` | 启动陪练 |
| 培训 | GET | `/api/v1/training/adoption/{customer_id}` | 采纳率追踪 |
| SOP | POST | `/api/v1/sop/analyze` | 组织诊断 |
| SOP | POST | `/api/v1/sop/redesign` | SOP 重塑 |
| 飞轮 | POST | `/api/v1/flywheel/track` | 上传使用数据 |
| 飞轮 | GET | `/api/v1/flywheel/report/{customer_id}` | 效能报告 |
| 飞轮 | POST | `/api/v1/flywheel/feedback` | 回流调参 |

## 七、典型工作流（医美客户）

1. **诊断 Agent** 读取访谈 → 输出"高客单+长决策链"画像，建议强化异议处理与合规话术
2. **调参台** 据此调整 Agent 转人工阈值、加载医美话术库
3. **赋能 Agent** 生成咨询师陪练包，模拟"比价/安全顾虑/效果不确定"场景
4. **SOP Agent** 重塑"初诊 → 方案 → 成交"流程，新增系统留痕节点
5. **飞轮 Agent** 跟踪 2 周，发现"方案阶段人工接管率 38%" → 回流微调任务卡 → 迭代话术

## 八、面试应用设计

把产品拆成 4 个面试关卡，每关对应一个岗位职责，候选人在统一产品上完成实操：

| 关卡 | 考核职责 | 评分点 |
|------|---------|--------|
| 关卡 1 | 业务诊断与调参 | 解构准确性、调参合理性 |
| 关卡 2 | 赋能培训 | 培训包可用性、临场辅导力 |
| 关卡 3 | SOP 优化 | 卡点识别、制度配套完整性 |
| 关卡 4 | 数据飞轮 | 分析深度、闭环思维 |

## 九、差异化优势

- **软硬件一体**：参数调整可直连现场设备，不止停在软件层
- **经验沉淀**：把顾问经验转为可复用 Agent 能力，降低对个人能力依赖
- **闭环飞轮**：四模块数据互通，使用即训练，越用越准

## 十、文档

- [产品设计方案完整版（HTML 报告）](./docs/salestune-agent.html) — 浏览器直接打开
- [后端 README](./backend/README.md)
- [前端 README](./frontend/README.md)

## License

MIT
