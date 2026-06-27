# 销冠智配师 · SalesTune Agent 前端控制台

> React 18 + Vite + TypeScript + TailwindCSS（暗色主题）实现的「销冠智配师 SalesTune Agent」管理控制台。

## 项目简介

本控制台围绕四大子 Agent（业务诊断 / 赋能培训 / SOP重塑 / 数据飞轮）提供可视化操作界面，支持表单输入、结果展示、图表分析与陪练模拟。前端通过 axios 调用后端 API，并在请求失败时自动回退到本地 mock 数据，保证演示链路始终可用。

## 技术栈

- React 18 + Vite + TypeScript（严格模式）
- TailwindCSS（暗色主题，自定义配色变量）
- React Router v6
- Axios（API 请求 + mock 兜底）
- ECharts（折线 / 饼 / 雷达图）
- Lucide React（图标）

## 快速开始

```bash
# 安装依赖（任选其一）
pnpm install
# 或
npm install

# 启动开发服务（默认 http://localhost:5173）
pnpm dev
# 或
npm run dev

# 生产构建
pnpm build

# 预览构建产物
pnpm preview

# 类型检查
pnpm lint
```

## 环境变量

复制 `.env.example` 为 `.env` 并按需修改：

```bash
cp .env.example .env
```

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | 后端 API 地址 | `http://localhost:8000` |

## 页面路由表

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 总览仪表盘 | 客户/Agent 统计、Agent 卡片、调参趋势与行业分布图 |
| `/diagnostic` | 业务诊断 | 行业/信息化基础/访谈纪要 → 业务流节点、成熟度评分、适配建议、微调任务 |
| `/training` | 赋能培训 | 角色/话术/SOP → 培训包、陪练场景与对话模拟打分 |
| `/sop` | SOP重塑 | 当前流程/组织架构 → 痛点、Before/After 对比、落地路径时间线 |
| `/flywheel` | 数据飞轮 | 数据统计、四维效能雷达、效能报告表与调参建议 |
| `*` | 404 | 页面不存在 |

## 与后端联调说明

1. 启动后端服务（FastAPI，默认 `http://localhost:8000`），详见 `salestune-agent-backend`。
2. 开发环境已配置 Vite 代理：`/api → http://localhost:8000`，前端可直接请求 `/api/...`。
3. 所有 API 调用封装在 `src/api/*.ts` 中，统一经 `src/api/client.ts` 的 `requestWithFallback` 处理：
   - 请求成功：返回后端真实数据。
   - 请求失败：自动使用本地 mock 数据展示，并在控制台打印告警。
4. 后端为 mock 模式时，前端表单的「行业」使用业务领域标签（地产/家装/医美/教培/其他），「信息化基础」为 5 级单选（内部映射到后端 `InfoLevel` 枚举）。

### 后端接口对应关系

| 前端模块 | 后端接口 |
| --- | --- |
| 业务诊断 | `POST /api/v1/diagnostic/diagnose` → `GET /api/v1/diagnostic/diagnose/{task_id}` |
| 赋能培训 | `POST /api/v1/training/packages`、`POST /api/v1/training/practice` |
| SOP重塑 | `POST /api/v1/sop/redesign` |
| 数据飞轮 | `GET /api/v1/flywheel/report/{customer_id}`、`POST /api/v1/flywheel/track`、`POST /api/v1/flywheel/feedback` |

## 目录结构

```
salestune-agent-frontend/
├── public/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── router/index.tsx
│   ├── api/            # client + diagnostic/training/sop/flywheel
│   ├── components/     # Layout/Sidebar/Header/StatCard/AgentCard/PageHeader
│   ├── pages/          # Dashboard/Diagnostic/Training/SOP/Flywheel/NotFound
│   ├── types/index.ts
│   └── utils/format.ts
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```
