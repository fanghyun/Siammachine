# Stationery Back-Office ERP — Backend (`FastAPI` + `SQLModel` + `PostgreSQL`)

ระบบหลังบ้านพัฒนาด้วย **Python (FastAPI)** คู่กับ **SQLModel** ตามรูปแบบ Official Tutorial ของ FastAPI/SQLModel และออกแบบตารางให้สอดคล้องกับ **ER-Diagram ทั้งหมด** รวมถึงฟีเจอร์ในโฟลเดอร์ `mockup/`

## โครงสร้างไฟล์ในโฟลเดอร์ `Backend/`

```text
Backend/
├── database.py         # ตั้งค่า create_engine (PostgreSQL / SQLite Fallback), SessionDep และ create_db_and_tables()
├── models.py           # โมเดลตารางทั้งหมดด้วย SQLModel (table=True) ตรงตาม ER-Diagram
├── seed.py             # สร้างข้อมูลเริ่มต้นอัตโนมัติ (4 แผนก, ลูกค้า 3 รูปแบบ VAT, สินค้าหน่วยแพ็ก)
├── main.py             # FastAPI Path Operations ครบทั้ง 8 หมวดหมู่ พร้อม CORS เชื่อมต่อ Next.js
├── requirements.txt    # รายการแพ็กเกจ Python ที่ต้องติดตั้ง
└── .env.example        # ตัวอย่างไฟล์ตั้งค่า DATABASE_URL สำหรับเชื่อมต่อ PostgreSQL
```

---

## วิธีติดตั้งและรันเซิร์ฟเวอร์

### 1. สร้าง Virtual Environment และติดตั้งแพ็กเกจ
```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

### 2. ตั้งค่าการเชื่อมต่อฐานข้อมูล `PostgreSQL`
คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วแก้ไขรหัสผ่านและชื่อฐานข้อมูล PostgreSQL ของคุณ:
```env
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/stationery_erp
```
*(หมายเหตุ: หากยังไม่ได้สร้างไฟล์ `.env` ระบบจะใช้ `sqlite:///database.db` ชั่วคราวให้อัตโนมัติ เพื่อให้ทดลองรันและเปิดดูหน้า API Docs ได้ทันที)*

### 3. รัน FastAPI Server (Development Mode)
```powershell
fastapi dev main.py
```
หรือรันผ่าน Uvicorn:
```powershell
uvicorn main:app --reload --port 8000
```

### 4. เปิดหน้าทดสอบ API อัตโนมัติ (Swagger UI)
- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc
