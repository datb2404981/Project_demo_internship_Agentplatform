from agents import chat_agent
from databases.connection import get_database
from databases.agents_schema import RegisterAgentDTO
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic_core import ValidationError

router = APIRouter(prefix="/v1/agent", tags=["Agents"])

@router.post("/register",status_code=status.HTTP_201_CREATED)
async def register_agent(dto: RegisterAgentDTO,db = Depends(get_database)):
  # Kiểm tra trùng lặp
  existing_agent = await db.agents.find_one({"agent_id": dto.agent_id}, {"_id": 1})
  if existing_agent:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail=f"Agent ID {dto.agent_id} existed"
    )
  
  # chuyển DTO sang Dictionary để insert vào MongoDB
  agent_data = dto.model_dump()
  result = await db.agents.insert_one(agent_data)
  agent_data["_id"] = str(result.inserted_id)

  return {
    "success": True,
    "message": "Agent registerd successfully",
    "data": agent_data
  }

