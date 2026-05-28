from core import AgentProcessor

class DataAgentProcessor(AgentProcessor):
    async def process_message(self, message: str) -> str:
        # Giả lập gọi LLM Async
        return f"[DataAgent] Phản hồi từ AI cho: {message}"