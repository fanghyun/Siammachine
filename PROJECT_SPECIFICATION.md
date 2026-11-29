# เอกสารสรุปข้อมูลและโครงสร้างระบบ (System Specification)
## โครงการ: ระบบบริหารจัดการหลังบ้านร้านขายส่งเครื่องเขียน (Stationery Back-Office ERP)
**หน่วยงานต้นแบบ:** บริษัท สยามเครื่องเขียน ซัพพลาย จำกัด

---

## 1. ภาพรวมและขอบเขตของระบบ (Project Overview & Scope)

ระบบเว็บแอปพลิเคชันสำหรับบริหารจัดการงานหลังบ้าน (Back-Office) ของธุรกิจค้าส่งเครื่องเขียน ออกแบบมาเพื่อลดความซ้ำซ้อนของเอกสาร ป้องกันความผิดพลาดในการคำนวณภาษีและการแบ่งงวดชำระเงิน รวมถึงควบคุมสต็อกสินค้าในหน่วย **"แพ็ก"** และติดตามการทยอยส่งมอบสินค้าได้อย่างแม่นยำ

### ขอบเขตหลักของระบบ
* รองรับการเข้าสู่ระบบแยกตามแผนกทั้ง **4 ฝ่าย (RBAC)** โดยแสดงเฉพาะเมนูที่เกี่ยวข้องกับฝ่ายนั้น
* เจ้าของกิจการสามารถดู **Executive Dashboard (ยอดขายต่อเดือน และยอดขายต่อปี)** เป็นจำนวนเงินบาท และตรวจสอบข้อมูลของทุกแผนกในรูปแบบ **ดูอย่างเดียว (Read-Only)**
* จัดการใบเสนอราคา (สร้าง / ยืนยันเปิดบิล / ยกเลิกกรณีลูกค้าไม่สนใจ) คำสั่งขาย ใบแจ้งหนี้ และใบเสร็จรับเงิน
* คำนวณภาษีมูลค่าเพิ่มอัตโนมัติตามการตั้งค่าของลูกค้าแต่ละราย (**แยก VAT 7%**, **รวม VAT 7%**, **ไม่มี VAT**)
* รองรับเงื่อนไขการชำระเงินทั้งแบบ **ชำระเต็ม 100%** และ **แบ่งชำระ 2 งวด (มัดจำ 50% / ส่งของครบ 50%)**
* รองรับการ **ทยอยส่งของตามสต็อกที่มีจริง (Partial Delivery)** พร้อมบันทึกยอดค้างส่ง (`Backorder`) และการจัดการ **สินค้าชำรุดหน้างาน** (เลือกส่งเคลมใหม่ หรือหักลดหนี้ในใบวางบิลงวดสุดท้ายอัตโนมัติ)
* จัดการคลังสินค้าและประวัติความเคลื่อนไหวสต็อกในหน่วยนับมาตรฐาน **"แพ็ก"** เท่านั้น
* พิมพ์เอกสารมาตรฐานขนาด **A4 PDF ครบ 4 ประเภท** พร้อมโลโก้ร้านและช่องแก้ไขชื่อผู้รับในส่วนลายเซ็น

---

## 2. ชุดภาษาและเทคโนโลยีที่แนะนำ (Recommended Tech Stack)

```mermaid
flowchart LR
  UI["Frontend (หน้าบ้าน)<br/>TypeScript + Next.js (React) + Tailwind CSS"]
  API["Backend (หลังบ้าน)<br/>Node.js + TypeScript (NestJS / Next.js API)"]
  DB[("Database (ฐานข้อมูล)<br/>PostgreSQL + Prisma ORM")]

  UI <-->|"REST API / JSON"| API
  API <-->|"ACID Transactions"| DB
```

| ส่วนของระบบ | ภาษาและเทคโนโลยีที่แนะนำ | เหตุผลความเหมาะสม |
| :--- | :--- | :--- |
| **หน้าบ้าน (Frontend)** | `TypeScript` + `Next.js (React)` + `Tailwind CSS` | ป้องกันความผิดพลาดของตัวเลขการเงินด้วย TypeScript, จัดการตารางข้อมูลซับซ้อนและจัดหน้ากระดาษพิมพ์ PDF ขนาด A4 ได้แม่นยำ |
| **หลังบ้าน (Backend)** | `TypeScript` บน `Node.js` (`NestJS` หรือ `Next.js API`) | ใช้ภาษา TypeScript เดียวกันทั้งหน้าบ้านและหลังบ้าน แชร์โครงสร้างข้อมูลร่วมกันได้ 100% พัฒนาและดูแลรักษาง่าย |
| **ฐานข้อมูล (Database)** | `PostgreSQL` (SQL) คู่กับ `Prisma ORM` | รองรับ **ACID Transaction** สูงสุด ป้องกันปัญหาสต็อกเพี้ยนหรือยอดเงินคลาดเคลื่อนเมื่อใช้งานพร้อมกันหลายแผนก |
| **ต้นแบบปัจจุบัน (Mockup)** | `Next.js Static Frontend` + `LocalStorage` | ทดสอบ UX/UI และ Flow การทำงานครบทุกแผนกบนเบราว์เซอร์ได้ทันทีโดยไม่ต้องติดตั้งเซิร์ฟเวอร์ฐานข้อมูล |

---

## 3. โครงสร้างสิทธิ์ผู้ใช้งานทั้ง 4 ฝ่าย (RBAC Permission Matrix)

| เมนู / การทำงาน | เจ้าของกิจการ (`SUPER_ADMIN`) | ฝ่ายขาย (`SALES_ADMIN`) | ฝ่ายคลังสต็อก (`STOCK_ADMIN`) | ฝ่ายจัดส่ง (`DELIVERY_ADMIN`) |
| :--- | :---: | :---: | :---: | :---: |
| **แดชบอร์ดผู้บริหาร (ยอดขายต่อเดือน / ต่อปี)** | ดูข้อมูลทั้งหมด | - | - | - |
| **ระบบงานขาย & ใบเสนอราคา / รับชำระเงิน** | ดูอย่างเดียว (Read-Only) | เพิ่ม / แก้ไข / ยืนยัน / ยกเลิก | - | - |
| **ทะเบียนลูกค้า & ตั้งค่า VAT รายลูกค้า** | ดูอย่างเดียว (Read-Only) | เพิ่ม / แก้ไขข้อมูล | - | - |
| **คลังสินค้า (ค้นหา / รับเข้า / ปรับยอดแพ็ก)** | ดูอย่างเดียว (Read-Only) | - | เพิ่ม / รับเข้า / ปรับยอด | - |
| **ระบบจัดส่ง (ทยอยส่ง / แจ้งของชำรุดหน้างาน)** | ดูอย่างเดียว (Read-Only) | - | - | ออกใบส่งของ / ยืนยันส่งมอบ |
| **เอกสาร PDF 4 ประเภท (A4)** | เปิดดู / พิมพ์ PDF | แก้ไขชื่อผู้รับ / พิมพ์ PDF | - | แก้ไขชื่อผู้รับ / พิมพ์ใบส่งของ |
| **จัดการสิทธิ์พนักงาน & ตั้งค่าร้านค้า** | เพิ่ม / แก้ไขข้อมูล | - | - | - |

---

## 4. กระบวนการทำงานหลัก (Core Business Workflows)

```mermaid
flowchart TD
  A["1. ฝ่ายขายเพิ่มข้อมูลลูกค้า + ตั้งค่ารูปแบบ VAT"] --> B["2. ฝ่ายขายสร้างใบเสนอราคา (QT)"]
  B --> C{"ลูกค้าอนุมัติหรือไม่?"}
  C -->|"ไม่สนใจ"| D["กดยกเลิกใบเสนอราคา (CANCELLED)"]
  C -->|"อนุมัติสั่งซื้อ"| E["ยืนยันเปิดบิลขาย (SO) + ออกใบแจ้งหนี้งวดแรก (100% หรือ มัดจำ 50%)"]
  E --> F["รับชำระเงิน & ออกใบเสร็จรับเงิน (RC)"]
  F --> G["ฝ่ายจัดส่งออกใบส่งของ (DO) จองสต็อกตามจำนวนที่มี"]
  G --> H{"ตรวจรับสินค้าหน้างาน"}
  H -->|"รับครบปกติ"| I["ยืนยันส่งมอบสำเร็จ & ตัดสต็อกอัตโนมัติ"]
  H -->|"พบของชำรุด"| J{"เลือกวิธีจัดการของเสีย"}
  J -->|"ส่งเคลมใหม่ (REPLACE)"| K["คืนยอดกลับเป็นค้างส่ง (Backorder)"]
  J -->|"หักลดราคา (DEDUCT_BILL)"| L["หักลดหนี้ในใบวางบิลงวดสุดท้ายอัตโนมัติ"]
  I --> M["เมื่อส่งครบทุกรายการ: ออกใบวางบิลงวด 2 (กรณี 50/50) และปิดบิล COMPLETED"]
  L --> M
```

---

## 5. การออกแบบฐานข้อมูลสำหรับพัฒนาระบบจริง (Database Schema Design)

```mermaid
erDiagram
  CUSTOMER ||--o{ SALES_ORDER : places
  SALES_ORDER ||--|{ SALES_ORDER_ITEM : contains
  PRODUCT ||--o{ SALES_ORDER_ITEM : referenced_in
  PRODUCT ||--o{ STOCK_MOVEMENT : logs
  SALES_ORDER ||--o{ INVOICE : bills
  SALES_ORDER ||--o{ DELIVERY_ORDER : ships
  DELIVERY_ORDER ||--|{ DELIVERY_ORDER_ITEM : packs
  SALES_ORDER_ITEM ||--o{ DELIVERY_ORDER_ITEM : fulfills
```

### รายละเอียดตารางฐานข้อมูล (Data Dictionary)

1. **`User` (ผู้ใช้งานพนักงาน)**
   * `id` (PK), `username` (Unique), `email` (Unique), `password` (Hashed), `name`, `role` (`SUPER_ADMIN` | `SALES_ADMIN` | `STOCK_ADMIN` | `DELIVERY_ADMIN`), `active`, `createdAt`, `updatedAt`
2. **`CompanySetting` (ข้อมูลร้านค้าและหัวเอกสาร)**
   * `id` (PK), `companyName`, `taxId`, `address`, `phone`, `email`, `bankName`, `bankAccountNo`, `bankAccountName`
3. **`Customer` (ทะเบียนลูกค้า)**
   * `id` (PK), `code` (`CUS-XXXX`), `name`, `taxId`, `address`, `phone`, `email`, `contactPerson`, `vatType` (`EXCLUSIVE` | `INCLUSIVE` | `NONE`)
4. **`Product` (สินค้าเครื่องเขียน - หน่วย: แพ็ก)**
   * `id` (PK), `sku` (Unique), `name`, `category`, `packDescription`, `unit` (`"แพ็ก"`), `costPerPack`, `pricePerPack`, `minStockLevel`, `stockOnHand`, `stockReserved`, `stockDamaged`
5. **`StockMovement` (ประวัติความเคลื่อนไหวสต็อก)**
   * `id` (PK), `productId` (FK), `type` (`STOCK_IN` | `DELIVERY_OUT` | `DEFECT_RETURN` | `ADJUSTMENT` | `DAMAGED_DISPOSE`), `quantity`, `balanceAfter`, `referenceNo`, `note`, `createdBy`, `createdAt`
6. **`SalesOrder` (ใบเสนอราคาและคำสั่งขาย)**
   * `id` (PK), `quotationNo` (`QT-YYYYMM-XXXX`), `orderNo` (`SO-YYYYMM-XXXX`), `customerId` (FK), `status` (`QUOTATION` | `CONFIRMED` | `PARTIAL_DELIVERED` | `COMPLETED` | `CANCELLED`), `paymentTerm` (`FULL_100` | `SPLIT_50_50`), `vatType`, `originalSubTotal`, `originalVatAmount`, `originalGrandTotal`, `defectDeductionTotal`, `subTotal`, `vatAmount`, `grandTotal`, `paidAmount`, `refundDueAmount`, `refundCompleted`, `deliveryStatus`, `notes`, `createdBy`, `createdAt`
7. **`SalesOrderItem` (รายการสินค้าในใบสั่งขาย)**
   * `id` (PK), `salesOrderId` (FK), `productId` (FK), `unitPrice`, `orderedQty`, `inTransitQty`, `deliveredQty`, `cancelledDefectQty`
8. **`Invoice` (ใบแจ้งหนี้และใบเสร็จรับเงิน)**
   * `id` (PK), `invoiceNo` (`INV-YYYYMM-XXXX`), `receiptNo` (`RC-YYYYMM-XXXX`), `salesOrderId` (FK), `type` (`FULL_100` | `DEPOSIT_50` | `FINAL_50`), `subTotal`, `vatAmount`, `defectDeductionAmount`, `grandTotal`, `status` (`UNPAID` | `PAID` | `VOID`), `paymentMethod`, `paymentReference`, `paidAt`, `paidBy`, `notes`
9. **`DeliveryOrder` & `DeliveryOrderItem` (ใบส่งของและรายการตรวจรับ/ของชำรุด)**
   * `DeliveryOrder`: `id` (PK), `deliveryNo` (`DO-YYYYMM-XXXX`), `salesOrderId` (FK), `status` (`IN_TRANSIT` | `COMPLETED`), `driverName`, `vehicleNo`, `deliveryAddress`, `notes`, `dispatchedBy`, `dispatchedAt`, `completedBy`, `completedAt`
   * `DeliveryOrderItem`: `id` (PK), `deliveryOrderId` (FK), `salesOrderItemId` (FK), `productId` (FK), `shippedQty`, `acceptedQty`, `defectQty`, `defectResolution` (`NONE` | `REPLACE` | `DEDUCT_BILL`), `defectReason`

---

## 6. รายละเอียดหน้าจอในระบบต้นแบบ (Frontend Mockup Pages)

| เส้นทาง (Route) | ชื่อหน้าจอ | รายละเอียดการทำงาน |
| :--- | :--- | :--- |
| `/login` | หน้าเข้าสู่ระบบ | กดเลือกฝ่าย (เจ้าของกิจการ, ฝ่ายขาย, ฝ่ายคลังสต็อก, ฝ่ายจัดส่ง) แล้วกรอกอีเมลและรหัสผ่าน |
| `/` | แดชบอร์ดผู้บริหาร | แสดงการ์ดยอดขายต่อเดือน (เลือกเดือนได้), ยอดขายต่อปี, กราฟเทียบรายปี และคลิกดูรายการขายรายเดือน |
| `/sales` | ระบบงานขาย & เอกสาร | รายการบิลแบบคลีน กดกางดูรายละเอียด, สร้างใบเสนอราคา (ค้นหาสินค้าในแถว), ยืนยัน/ยกเลิกบิล และรับชำระเงิน |
| `/customers` | ทะเบียนลูกค้า | แสดงรายชื่อลูกค้า ยอดซื้อสะสม ป้ายประเภท VAT พร้อมปุ่มเพิ่มและแก้ไขรายละเอียดลูกค้า |
| `/inventory` | คลังสินค้า (หน่วย: แพ็ก) | ช่องค้นหาสินค้าและกรองหมวดหมู่/สต็อกต่ำ, รับของเข้าคลัง, ปรับยอดสต็อก และดูประวัติความเคลื่อนไหว |
| `/delivery` | ระบบจัดส่ง & ของชำรุด | คิวออเดอร์ค้างส่งเพื่อเปิดใบส่งของตามสต็อกที่มี และปุ่มยืนยันส่งมอบ/แจ้งของชำรุดหน้างาน |
| `/documents` | พิมพ์เอกสาร PDF (A4) | แสดงตัวอย่างเอกสาร A4 ทั้ง 4 ประเภท พร้อมโลโก้ร้าน ช่องแก้ไขชื่อผู้รับในลายเซ็น และปุ่มสั่งพิมพ์ PDF |
| `/users` | จัดการสิทธิ์พนักงาน | เพิ่มบัญชีพนักงาน แก้ไขข้อมูลส่วนตัว/รหัสผ่าน และกำหนดสิทธิ์แผนก |
| `/settings` | ตั้งค่าข้อมูลร้านค้า | แก้ไขชื่อบริษัท เลขผู้เสียภาษี ที่อยู่ และบัญชีธนาคารสำหรับแสดงบนหัวเอกสาร PDF |

---

## 7. ข้อมูลบัญชีทดสอบและการรันระบบต้นแบบ

### คำสั่งรันโปรเจกต์
```bash
npm install
npm run dev
```
เปิดเบราว์เซอร์ที่ `http://localhost:3000`

### บัญชีสำหรับทดสอบทั้ง 4 ฝ่าย
| ฝ่าย | อีเมล (Email) | รหัสผ่าน (Password) |
| :--- | :--- | :--- |
| **เจ้าของกิจการ** | `owner@siamstationery.co.th` | `password123` |
| **ฝ่ายขาย** | `sales@siamstationery.co.th` | `password123` |
| **ฝ่ายคลังสต็อก** | `stock@siamstationery.co.th` | `password123` |
| **ฝ่ายจัดส่ง** | `delivery@siamstationery.co.th` | `password123` |
