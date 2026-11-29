# การออกแบบ Sequence Diagram แยกตาม Flow การทำงาน (สำหรับ draw.io)
## ระบบบริหารจัดการหลังบ้านร้านขายส่งเครื่องเขียน (Stationery Back-Office ERP)

> **วิธีนำเข้า draw.io ทันที (แนะนำ):** เปิดเว็บ https://app.diagrams.net (draw.io) กดเมนู **File → Open from → Device...** แล้วเลือกไฟล์ `sequence_diagram.drawio` ในโฟลเดอร์โปรเจกต์นี้ ระบบจะเปิดแผนภาพแบบแยก 6 แท็บตาม Flow การทำงานให้ครบทุกหน้าทันทีค่ะ
>
> **ทางเลือกที่ 2 (นำเข้าด้วย Mermaid):** ใน draw.io กดเมนู **Arrange → Insert → Advanced → Mermaid...** แล้วคัดลอกโค้ด `sequenceDiagram` ของแต่ละ Flow ด้านล่างไปวางได้เลยค่ะ

---

## โครงสร้าง Lifelines มาตรฐานในทุก Flow

| ลำดับ | Lifeline | ประเภทใน UML | หน้าที่รับผิดชอบ |
| :---: | :--- | :--- | :--- |
| **1** | **ผู้ใช้งานแต่ละแผนก (`Actor`)** | Actor (`umlActor`) | เจ้าของกิจการ, พนักงานฝ่ายขาย, พนักงานฝ่ายจัดส่ง หรือพนักงานฝ่ายคลังสต็อก |
| **2** | **Frontend UI (`Next.js / React`)** | Boundary / UI | หน้าจอเว็บแอปพลิเคชัน ตรวจสอบข้อมูลเบื้องต้น คำนวณยอดแสดงผล และแสดงเอกสาร PDF ขนาด A4 |
| **3** | **Backend API (`Node.js / TypeScript`)** | Control / Service | ประมวลผล Business Logic ตรวจสอบสิทธิ์ RBAC คำนวณ VAT/สต็อก/ยอดค้างส่ง และควบคุม Transaction |
| **4** | **PostgreSQL Database (`Prisma ORM`)** | Entity / Database | จัดเก็บข้อมูลถาวร (ผู้ใช้งาน ลูกค้า สินค้าหน่วยแพ็ก ใบเสนอราคา บิลขาย ใบแจ้งหนี้ ใบส่งของ และประวัติสต็อก) |

---

## Flow 1: การเข้าสู่ระบบแยกตามแผนกและตรวจสอบสิทธิ์ (Authentication & RBAC)

```mermaid
sequenceDiagram
    autonumber
    actor User as ผู้ใช้งาน 4 ฝ่าย
    participant UI as Frontend UI (Next.js)
    participant API as Auth & RBAC API
    participant DB as PostgreSQL Database

    User->>UI: เปิดหน้าเข้าสู่ระบบ (/login)
    UI-->>User: แสดงปุ่มเลือก 4 แผนก พร้อมช่องอีเมลและรหัสผ่าน
    User->>UI: เลือกแผนก + กรอกอีเมลและรหัสผ่าน แล้วกดเข้าสู่ระบบ
    UI->>API: POST /api/auth/login (email, password, selectedRole)
    API->>DB: SELECT User WHERE email = ?
    DB-->>API: ส่งคืนข้อมูลบัญชี (passwordHash, role, active)
    API->>API: ตรวจสอบรหัสผ่าน, role ตรงกับแผนกที่เลือก และ active = true

    alt ข้อมูลถูกต้องและบัญชีเปิดใช้งาน
        API-->>UI: 200 OK (JWT Token + ข้อมูลผู้ใช้ + สิทธิ์ RBAC)
        UI->>UI: กรองเมนู Sidebar ให้แสดงเฉพาะเมนูที่แผนกมีสิทธิ์
        UI-->>User: นำทางไปยังหน้าหลักของแผนกตนเอง
        opt กรณีเป็นเจ้าของกิจการ (SUPER_ADMIN) เปิดดูหน้าแผนกอื่น
            User->>UI: คลิกเข้าดูหน้า ฝ่ายขาย / จัดส่ง / คลังสต็อก / ลูกค้า / เอกสาร
            UI-->>User: แสดงป้าย โหมดดูอย่างเดียว (Read-Only) และซ่อนปุ่มเพิ่ม-ลบ-แก้ไขทั้งหมด
        end
    else รหัสผ่านผิด / เลือกผิดแผนก / บัญชีถูกระงับ
        API-->>UI: 401 หรือ 403 แจ้งสาเหตุที่เข้าสู่ระบบไม่สำเร็จ
        UI-->>User: แสดงข้อความแจ้งเตือนข้อผิดพลาดบนหน้า Login
    end
```

---

## Flow 2: การสร้างใบเสนอราคา คำนวณ VAT อัตโนมัติ ยืนยันเปิดบิลขาย และยกเลิกใบเสนอราคา

```mermaid
sequenceDiagram
    autonumber
    actor Sales as พนักงานฝ่ายขาย
    participant UI as Frontend UI (Sales Page)
    participant API as Sales & Order API
    participant DB as PostgreSQL Database

    Sales->>UI: กดปุ่ม สร้างใบเสนอราคา
    UI->>API: GET /api/customers และ GET /api/products
    API->>DB: ดึงรายชื่อลูกค้า (พร้อม vatType) และสินค้าหน่วยแพ็กที่พร้อมขาย
    DB-->>API: ส่งคืนข้อมูลลูกค้าและสินค้าคงเหลือ
    API-->>UI: แสดงหน้าต่างสร้างใบเสนอราคา

    Sales->>UI: เลือกลูกค้า (ดึงค่า VAT แยก 7% / รวม 7% / ไม่มี VAT อัตโนมัติ)
    Sales->>UI: ค้นหาสินค้าในแถวรายการ + ระบุจำนวนแพ็ก (เช็กยอดพร้อมขาย)
    UI->>UI: คำนวณยอดรวมก่อนภาษี ภาษี VAT 7% และยอดสุทธิอัตโนมัติ
    Sales->>UI: กดบันทึกใบเสนอราคา
    UI->>API: POST /api/orders/quotations (customerId, vatType, items)
    API->>DB: INSERT SalesOrder (เลขที่ QT, status = QUOTATION) และรายการสินค้า
    DB-->>API: บันทึกสำเร็จ
    API-->>UI: 201 Created แสดงใบเสนอราคา (พิมพ์ PDF ส่งลูกค้าได้)

    alt ลูกค้าอนุมัติสั่งซื้อ (ยืนยันเปิดบิลขาย)
        Sales->>UI: เลือกเงื่อนไขชำระ (เต็ม 100% หรือ มัดจำ 50% / ส่งครบ 50%) แล้วกดยืนยัน
        UI->>API: POST /api/orders/{id}/confirm (paymentTerm)
        API->>DB: UPDATE SalesOrder (เลขที่ SO, status = CONFIRMED)
        API->>DB: INSERT Invoice งวดแรกอัตโนมัติ (FULL_100 หรือ DEPOSIT_50, UNPAID)
        DB-->>API: ยืนยัน Transaction สำเร็จ
        API-->>UI: 200 OK ส่งคืนข้อมูล SO และใบแจ้งหนี้งวดแรก
        UI-->>Sales: แสดงสถานะยืนยันบิลขาย และส่งรายการเข้าคิวฝ่ายจัดส่ง
    else ลูกค้าไม่สนใจสั่งซื้อ (ยกเลิกใบเสนอราคา)
        Sales->>UI: กดปุ่ม ยกเลิกใบเสนอราคา
        UI->>API: PATCH /api/orders/{id}/cancel
        API->>DB: UPDATE SalesOrder SET status = CANCELLED
        DB-->>API: อัปเดตสำเร็จ
        API-->>UI: 200 OK เปลี่ยนป้ายสถานะเป็น ยกเลิกใบเสนอราคา
    end
```

---

## Flow 3: การบันทึกรับชำระเงิน ออกใบเสร็จรับเงิน และคืนเงินลดหนี้ลูกค้า

```mermaid
sequenceDiagram
    autonumber
    actor Sales as พนักงานฝ่ายขาย
    participant UI as Frontend UI (Sales & PDF)
    participant API as Billing & Payment API
    participant DB as PostgreSQL Database

    Sales->>UI: เปิดรายละเอียดบิลขาย (SO) ตรวจสอบใบแจ้งหนี้ค้างชำระ (UNPAID)
    Sales->>UI: เลือกช่องทางชำระ (โอนเงิน / เงินสด / เช็ค) แล้วกดบันทึกรับชำระเงิน
    UI->>API: POST /api/invoices/{invoiceId}/pay (paymentMethod)
    API->>DB: UPDATE Invoice SET status = PAID, receiptNo = RC-..., paidAt = NOW()
    DB-->>API: คืนค่าข้อมูลใบเสร็จรับเงิน (RC)
    API->>DB: ตรวจสอบสถานะใบแจ้งหนี้ทุกงวดและยอดค้างส่ง (Backorder) ของบิลนี้
    DB-->>API: ส่งคืนสถานะการเงินและการจัดส่ง

    opt ชำระครบทุกงวดแล้ว และฝ่ายจัดส่งส่งสินค้าครบทุกรายการแล้ว
        API->>DB: UPDATE SalesOrder SET status = COMPLETED
        DB-->>API: ปิดสถานะบิลขายสมบูรณ์
    end
    API-->>UI: 200 OK อัปเดตสถานะชำระแล้วพร้อมเลขที่ใบเสร็จ RC

    opt กรณีบิลมียอดรอคืนเงินลูกค้าจากของชำรุด (refundDueAmount > 0)
        Sales->>UI: กดปุ่ม บันทึกโอนคืนเงินลูกค้า
        UI->>API: POST /api/orders/{orderId}/refund-settle
        API->>DB: UPDATE SalesOrder SET refundSettledAmount = refundDueAmount, refundDueAmount = 0
        DB-->>API: บันทึกยอดโอนคืนสำเร็จ
        API-->>UI: 200 OK เคลียร์ยอดค้างคืนลูกค้าเรียบร้อย
    end

    Sales->>UI: กดเปิด ใบเสร็จรับเงิน (PDF) เพื่อตรวจดูตัวอย่าง A4 หรือสั่งพิมพ์
    UI-->>Sales: แสดงเอกสารใบเสร็จรับเงินขนาด A4 พร้อมพิมพ์
```

---

## Flow 4: การทยอยจัดส่งสินค้า (`Partial Delivery`) และจัดการของชำรุดหน้างาน

```mermaid
sequenceDiagram
    autonumber
    actor Deliv as พนักงานฝ่ายจัดส่ง
    participant UI as Frontend UI (Delivery Page)
    participant API as Delivery & Stock API
    participant DB as PostgreSQL Database

    Deliv->>UI: เลือกบิลจากคิวรอจัดส่ง + ระบุจำนวนแพ็กที่จะทยอยส่งตามสต็อกที่มี
    UI->>API: POST /api/deliveries (orderId, items, driverName)
    API->>DB: ตรวจสอบยอดพร้อมส่ง (stockOnHand - stockReserved >= sendPacks)
    API->>DB: INSERT DeliveryNote (DO-..., status = IN_TRANSIT) และเพิ่ม stockReserved
    API->>DB: คำนวณยอดค้างส่ง (Backorder) และตั้งสถานะ SO = PARTIAL_DELIVERED
    DB-->>API: บันทึกใบส่งของและจองสต็อกสำเร็จ
    API-->>UI: 201 Created แสดงใบส่งของ DO (พิมพ์ PDF ขนาด A4 ไปส่งลูกค้า)

    Deliv->>UI: ส่งถึงหน้างาน กดบันทึกผลการส่งมอบ (ระบุแพ็กดี / แพ็กชำรุด / วิธีจัดการ)
    UI->>API: POST /api/deliveries/{doId}/complete (goodPacks, damagedPacks, resolution)
    API->>DB: ตัดสต็อกจริง (ลด stockOnHand และลด stockReserved)
    API->>DB: INSERT StockMovement (type = STOCK_OUT, อ้างอิงเลข DO)
    DB-->>API: ตัดสต็อกและบันทึกประวัติสำเร็จ

    opt พบสินค้าชำรุดเสียหายหน้างาน (damagedPacks > 0)
        alt ลูกค้าเลือก เคลมส่งสินค้าให้ใหม่ (REPLACE)
            API->>DB: บวกจำนวนที่ชำรุดกลับเข้าคิวค้างส่ง (Backorder += damagedPacks)
            DB-->>API: อัปเดตคิวรอจัดส่งรอบถัดไปสำเร็จ
        else ลูกค้าเลือก หักลดหนี้ออกจากบิล (DEDUCT_BILL)
            API->>DB: คำนวณมูลค่าของชำรุดรวมสัดส่วน VAT หักออกจากบิล หรือตั้ง refundDueAmount
            DB-->>API: ปรับปรุงยอดสุทธิบิลขายและใบแจ้งหนี้อัตโนมัติ
        end
    end

    opt ส่งสินค้าครบทุกรายการแล้ว (ไม่มี Backorder) และเป็นมัดจำ 50/50
        API->>DB: INSERT Invoice งวดสุดท้ายอัตโนมัติ (FINAL_50 ด้วยยอดสุทธิหลังหักลดหนี้)
    end

    API-->>UI: 200 OK อัปเดตสถานะจัดส่งสำเร็จ
    UI-->>Deliv: แสดงสรุปผลการส่งมอบและซิงค์ข้อมูลให้ฝ่ายขายทันที
```

---

## Flow 5: การจัดการคลังสินค้าหน่วยแพ็ก (ค้นหา รับของเข้า ปรับสต็อก และเคลียร์ของเสีย)

```mermaid
sequenceDiagram
    autonumber
    actor Stock as พนักงานฝ่ายคลังสต็อก
    participant UI as Frontend UI (Inventory Page)
    participant API as Inventory API
    participant DB as PostgreSQL Database

    Stock->>UI: ค้นหาชื่อหรือรหัสสินค้า และกรองหมวดหมู่หรือสถานะสินค้าใกล้หมด
    UI->>API: GET /api/products?search=...&category=...&status=...
    API->>DB: SELECT Products (หน่วยแพ็ก, stockOnHand, stockReserved, minStock)
    DB-->>API: ส่งคืนรายการสินค้าหน่วยแพ็ก
    API-->>UI: แสดงตารางยอดคงเหลือ ยอดพร้อมขาย และแจ้งเตือนสต็อกต่ำ

    alt รับสินค้าเข้าคลัง (STOCK_IN)
        Stock->>UI: เลือกสินค้า + กรอกจำนวนแพ็กที่รับเข้าและต้นทุนต่อแพ็ก
        UI->>API: POST /api/inventory/stock-in (productId, packs, costPerPack)
        API->>DB: UPDATE Product (stockOnHand += packs) และ INSERT StockMovement (STOCK_IN, GR-...)
        DB-->>API: บันทึกใบรับของ GR สำเร็จ
        API-->>UI: 200 OK อัปเดตยอดสต็อกคงเหลือทันที
    else ปรับปรุงยอดตรวจนับสต็อก (ADJUSTMENT)
        Stock->>UI: ระบุจำนวนแพ็กที่ปรับเพิ่มหรือลด (+/-) พร้อมเหตุผลตรวจนับจริง
        UI->>API: POST /api/inventory/adjust (productId, deltaPacks, reason)
        API->>DB: UPDATE Product (stockOnHand += deltaPacks) และ INSERT StockMovement (ADJUSTMENT)
        DB-->>API: บันทึกการปรับปรุงสำเร็จ
        API-->>UI: 200 OK แสดงยอดคงเหลือใหม่หลังปรับปรุง
    else เคลียร์ตัดจำหน่ายสินค้าชำรุดในคลัง (DAMAGED_DISPOSE)
        Stock->>UI: ระบุจำนวนแพ็กที่ชำรุดในคลังและสาเหตุเพื่อตัดจำหน่าย
        UI->>API: POST /api/inventory/dispose-damaged (productId, damagedPacks, note)
        API->>DB: UPDATE Product (stockOnHand -= damagedPacks) และ INSERT StockMovement (DAMAGED_DISPOSE)
        DB-->>API: ตัดยอดของเสียสำเร็จ
        API-->>UI: 200 OK อัปเดตสต็อกพร้อมขายและประวัติความเคลื่อนไหว
    end
```

---

## Flow 6: การดูรายงานยอดขายผู้บริหาร (รายเดือน/รายปี) และจัดการสิทธิ์พนักงาน

```mermaid
sequenceDiagram
    autonumber
    actor Owner as เจ้าของกิจการ (Super Admin)
    participant UI as Frontend UI (Dashboard & Admin)
    participant API as Analytics & Admin API
    participant DB as PostgreSQL Database

    Owner->>UI: เปิดหน้าแดชบอร์ดผู้บริหาร (/)
    UI->>API: GET /api/analytics/dashboard?year=2026&month=...
    API->>DB: คำนวณยอดขายต่อเดือน, ยอดขายต่อปีเทียบปีก่อน (บาท) และดึงสินค้าใกล้หมด
    DB-->>API: ส่งคืนข้อมูลสรุป KPI ทั้งหมด
    API-->>UI: แสดงการ์ดยอดขายต่อเดือน ยอดขายต่อปี หมวดหมู่ขายดี และแจ้งเตือนสต็อก

    opt คลิกดูรายละเอียดสินค้าที่ขายในแต่ละเดือน (Monthly Drill-down)
        Owner->>UI: เลือกเดือนที่ต้องการดู และคลิกปุ่ม ดูรายละเอียดสินค้าที่ขายในเดือนนี้
        UI->>API: GET /api/analytics/monthly-sales?month=YYYY-MM
        API->>DB: SELECT สินค้า จำนวนแพ็ก ยอดขาย และรายการบิลขายของเดือนที่เลือก
        DB-->>API: ส่งคืนรายการสินค้าและบิลขายประจำเดือน
        API-->>UI: เปิดหน้าต่าง Modal แสดงรายละเอียดสินค้าที่ขายได้ในเดือนนั้นครบถ้วน
    end

    opt จัดการสิทธิ์พนักงาน (/users) และตั้งค่าข้อมูลร้านค้า (/settings)
        Owner->>UI: เพิ่มหรือแก้ไขพนักงาน กำหนดแผนก (Role) และสถานะเปิด-ระงับใช้งาน
        UI->>API: POST หรือ PUT /api/users (name, email, password, role, active)
        API->>DB: เข้ารหัสผ่านด้วย bcrypt และบันทึกข้อมูลพนักงานลงตาราง User
        DB-->>API: บันทึกสำเร็จ
        API-->>UI: 200 OK อัปเดตรายชื่อและสิทธิ์พนักงานทันที
        Owner->>UI: แก้ไขชื่อร้าน ที่อยู่ เลขผู้เสียภาษี หรือบัญชีธนาคาร (/settings)
        UI->>API: PUT /api/settings/company
        API->>DB: UPDATE CompanySetting (ซิงค์หัวเอกสาร PDF ทุกใบอัตโนมัติ)
        DB-->>API: บันทึกสำเร็จ
        API-->>UI: 200 OK แสดงข้อความบันทึกการตั้งค่าเรียบร้อย
    end
```
