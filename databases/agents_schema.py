from pydantic import ConfigDict
from enum import Enum
from typing import List, Optional, Any
from datetime import datetime
from pydantic import BaseModel, Field
from bson import ObjectId
from pydantic import BaseModel, Field

class AgentType(str, Enum):
    CHAT = "CHAT"
    DATA = "DATA"

class AgentStatus(str,Enum):
    ACTIVE = "ACTIVE"
    PENDING = "PENDING"
    FAILED = "FAILED"

class AgentInDB(BaseModel):
    id: Optional[str] = Field(default_factory=ObjectId, alias="_id")
    agent_id: str = Field(...,description="Unique identification for Agent")
    name: str = Field(..., min_length=1, max_length=100, description= "Name of the agent")
    type: AgentType
    adk_config: dict[str, Any] = Field(..., description="Cấu hình ADK dạng JSON (tools, prompts...)")
    status: AgentStatus = AgentStatus.PENDING
    created_at: datetime = Field(default_factory=datetime.now)
    tools: List[str]=[]
    google_endpoint: str = Field(None,description="URL endpoint of Agent")

    model_config = ConfigDict(
        populate_by_name = True,
        json_encoders = {ObjectId: str},
        arbitrary_types_allowed = True
    )

async def ensure_index(db):
    await db.agents.create_index([("agent_id", 1)], unique=True)
    await db.agents.create_index([("type", 1),("status",1)])
    print("✅ Đã tạo Index cho collection agents")

class RegisterAgentDTO(BaseModel):
    agent_id: str = Field(..., min_length=3, max_length=50)
    name: str = Field(..., min_length=2)
    type: AgentType
    version: Optional[str] = "1.0.0"
    tools: List[str] = []
    status: Optional[AgentStatus] = AgentStatus.ACTIVE

