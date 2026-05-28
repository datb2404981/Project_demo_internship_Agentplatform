from core import AgentProcessor

class ChatAgentProcessor(AgentProcessor):
    async def process_message(self, message: str) -> str:
        # Giả lập gọi LLM Async
        return f"[ChatAgent] Phản hồi từ AI cho: {message}"