import os
from motor.motor_asyncio import AsyncIOMotorClient
from databases.agents_schema import ensure_index

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

db_instance = MongoDB()

async def connect_to_mongo():
    """Khởi tạo kết nối đến MongoDB"""
    # Lấy URL từ file .env, nếu không có sẽ lấy mặc định là localhost
    mongo_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB_NAME", "agent_platform")
    
    print("⏳ Đang kết nối đến MongoDB...")
    try:
        # Khởi tạo Motor Client
        db_instance.client = AsyncIOMotorClient(mongo_url)
        db_instance.db = db_instance.client[db_name]
        
        # Ping thử để đảm bảo kết nối thành công
        await db_instance.client.admin.command('ping')
        print(f"✅ Kết nối MongoDB thành công! (Database: {db_name})")
        
        # Chạy hàm tạo Index mà bạn đã viết
        await ensure_index(db_instance.db)
        
    except Exception as e:
        print(f"❌ Lỗi kết nối MongoDB: {e}")

async def close_mongo_connection():
    """Đóng kết nối khi tắt app"""
    if db_instance.client:
        db_instance.client.close()
        print("🛑 Đã đóng kết nối MongoDB.")

def get_database():
    return db_instance.db

