from enum import Enum
from fastapi import HTTPException, status
from core.base import AgentProcessor
from agents.chat_agent import ChatAgentProcessor
from agents.data_agent import DataAgentProcessor

class AgentType(str, Enum):
    CHAT = "chat"
    DATA = "data"

class AgentFactory:
  def __init__(self):
    self._processor ={
      AgentType.CHAT: ChatAgentProcessor(),
      AgentType.DATA: DataAgentProcessor()
    }
  
  def get_processor(self, agent_type: AgentType) -> AgentProcessor:
    processor = self._processor.get(agent_type)
    if not processor:
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=f"Invalid agent type: {agent_type}"
      )
    return processor

agent_factory = AgentFactory()

def get_agent_factory()-> AgentFactory:
  return agent_factory
