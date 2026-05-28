from abc import ABC,abstractmethod

class AgentProcessor(ABC):
    @abstractmethod
    async def process_message(self, text: str) -> str:
        pass