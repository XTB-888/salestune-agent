"""v1 路由聚合。"""

from fastapi import APIRouter

from app.api.v1 import diagnostic, flywheel, sop, training

api_router = APIRouter()
api_router.include_router(diagnostic.router, prefix="/diagnostic", tags=["业务诊断"])
api_router.include_router(training.router, prefix="/training", tags=["赋能培训"])
api_router.include_router(sop.router, prefix="/sop", tags=["SOP重塑"])
api_router.include_router(flywheel.router, prefix="/flywheel", tags=["数据飞轮"])
