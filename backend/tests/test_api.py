"""API 接口测试。

使用 httpx AsyncClient + ASGITransport 对 FastAPI app 做异步测试。
"""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.main import app

pytestmark = pytest.mark.asyncio


@pytest_asyncio.fixture
async def client() -> AsyncClient:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


async def test_health(client: AsyncClient) -> None:
    """健康检查应返回 ok。"""
    resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "version" in data


async def test_diagnostic_flow(client: AsyncClient) -> None:
    """业务诊断：执行诊断并查询结果。"""
    resp = await client.post(
        "/api/v1/diagnostic/diagnose",
        json={
            "industry": "saas",
            "interview_notes": "客户线索分散，缺少统一商机阶段",
            "info_level": "partial",
            "env_params": {"team_size": 12},
        },
    )
    assert resp.status_code == 200
    task_id = resp.json()["task_id"]
    assert task_id.startswith("diag-")

    result = await client.get(f"/api/v1/diagnostic/diagnose/{task_id}")
    assert result.status_code == 200
    body = result.json()
    assert body["status"] == "success"
    assert isinstance(body["business_flow"], list) and len(body["business_flow"]) > 0
    assert 1 <= body["maturity_score"] <= 5


async def test_training_packages(client: AsyncClient) -> None:
    """生成培训包应返回培训包与陪练场景。"""
    resp = await client.post(
        "/api/v1/training/packages",
        json={"sales_script": "我们的产品能帮您提升转化率", "sop": "线索->演示->报价", "role": "SDR"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["training_packages"]) >= 1
    assert len(body["practice_scenarios"]) >= 1
    assert "adoption_metrics" in body


async def test_flywheel_track_and_report(client: AsyncClient) -> None:
    """飞轮：上传数据后应能查到报告。"""
    track = await client.post(
        "/api/v1/flywheel/track",
        json={
            "customer_id": "cust-001",
            "usage_logs": [{"event": "login"}],
            "conversations": [{"id": "c1", "text": "你好"}],
            "funnel_data": {"线索": 100, "成交": 10},
        },
    )
    assert track.status_code == 200
    assert track.json()["status"] == "success"

    report = await client.get("/api/v1/flywheel/report/cust-001")
    assert report.status_code == 200
    rj = report.json()
    assert rj["customer_id"] == "cust-001"
    assert "efficiency_report" in rj


async def test_sop_redesign(client: AsyncClient) -> None:
    """SOP 重塑应返回痛点与落地计划。"""
    resp = await client.post(
        "/api/v1/sop/redesign",
        json={
            "current_flow": "手工分配线索->销售自做方案",
            "org_structure": "销售+售前",
            "interview": "交接信息缺失",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert "pain_points" in body
    assert "before_after" in body
    assert isinstance(body["rollout_plan"], list)
