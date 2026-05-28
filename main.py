import os
import asyncio
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    print("⚠️  Chưa cài đặt thư viện 'python-dotenv'.")

# 'from agent import run_agent'
from databases.connection import connect_to_mongo, close_mongo_connection
# pyrefly: ignore [missing-import]
from fastapi import FastAPI
from routers.agents import router as agent_router

app = FastAPI()
app.include_router(agent_router)


@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()
    
    # 2. Chạy logic chính của agent
    # await run_agent()
    
    # 3. Đóng kết nối DB khi kết thúc
    await close_mongo_connection()
    
    print("✅ Quá trình thực thi hoàn tất.")

if __name__ == "__main__":
    # Dùng asyncio.run() để chạy hàm bất đồng bộ (async)
    asyncio.run(startup_event())
