"""业务枚举定义。"""

from enum import Enum


class AgentName(str, Enum):
    """子 Agent 名称，Planner 路由使用。"""

    DIAGNOSTIC = "diagnostic"
    TRAINING = "training"
    SOP = "sop"
    FLYWHEEL = "flywheel"


class InfoLevel(str, Enum):
    """客户提供的信息完备程度。"""

    FULL = "full"        # 信息完备
    PARTIAL = "partial"  # 信息部分缺失
    MINIMAL = "minimal"  # 信息极少


class TaskStatus(str, Enum):
    """异步任务状态。"""

    PENDING = "pending"
    RUNNING = "running"
    SUCCESS = "success"
    FAILED = "failed"


class Industry(str, Enum):
    """支持的行业。"""

    SAAS = "saas"
    MANUFACTURING = "manufacturing"
    FINANCE = "finance"
    RETAIL = "retail"
    EDUCATION = "education"
    OTHER = "other"
