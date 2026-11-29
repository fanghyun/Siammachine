# ระบบบริหารจัดการหลังบ้านร้านขายส่งเครื่องเขียน (Stationery Back-Office ERP)

โครงสร้างโปรเจกต์แบ่งออกเป็นส่วนต้นแบบ (Mockup), ส่วนพัฒนาระบบจริง (Frontend / Backend) และเอกสารวิเคราะห์ออกแบบระบบ ดังนี้:

## โครงสร้างโฟลเดอร์หลัก

```text
project/
├── mockup/                     # เว็บแอปพลิเคชันต้นแบบ Frontend-Only Interactive Mockup (Next.js + LocalStorage)
├── Frontend/                   # โฟลเดอร์สำหรับพัฒนา Frontend ระบบจริง
├── Backend/                    # โฟลเดอร์สำหรับพัฒนา Backend API & Database ระบบจริง
├── PROJECT_SPECIFICATION.md    # เอกสารข้อกำหนดระบบและโครงสร้างฐานข้อมูล (ER Diagram)
├── USE_CASE_DIAGRAM.md         # คำอธิบาย Use Case Diagram ของระบบทั้ง 4 ฝ่าย
├── use_case_diagram.drawio     # ไฟล์ Use Case Diagram สำหรับเปิดใน draw.io
├── SEQUENCE_DIAGRAM.md         # คำอธิบาย Sequence Diagram แยก 6 Flow การทำงาน
└── sequence_diagram.drawio     # ไฟล์ Sequence Diagram แยก 6 แท็บ สำหรับเปิดใน draw.io
```

## วิธีรันระบบต้นแบบ (Mockup)

```bash
cd mockup
npm install
npm run dev
```

เปิดใช้งานผ่านเบราว์เซอร์ที่ [http://localhost:3000](http://localhost:3000) (ดูรายละเอียดฟีเจอร์และบัญชีทดสอบทั้ง 4 แผนกเพิ่มเติมได้ใน [`mockup/README.md`](./mockup/README.md))
