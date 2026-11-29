import os
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends
from sqlmodel import Session, SQLModel, create_engine

load_dotenv()

# รองรับทั้ง PostgreSQL (ผ่าน DATABASE_URL ในไฟล์ .env)
# และมี Fallback เป็น SQLite เหมือนตัวอย่างใน SQLModel Tutorial หากยังไม่ได้ตั้งค่า PostgreSQL
sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

DATABASE_URL = os.getenv("DATABASE_URL", sqlite_url)

# หากเชื่อมต่อด้วยรูปแบบ postgresql:// ให้แปลงเป็น postgresql+psycopg:// สำหรับ psycopg 3
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, echo=True, connect_args=connect_args)


def create_db_and_tables() -> None:
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
