from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Optional

from sqlalchemy import Column, Numeric
from sqlmodel import Field, Relationship, SQLModel


# ==================== ENUMS (ค่าสถานะมาตรฐานตาม ER-Diagram & Mockup) ====================

class UserRole(str, Enum):
    owner = "owner"         # เจ้าของกิจการ (ดูรายงาน + ดูแผนกอื่นแบบ Read-Only + จัดการสิทธิ์)
    sales = "sales"         # พนักงานฝ่ายขาย
    stock = "stock"         # พนักงานฝ่ายคลังสต็อก
    delivery = "delivery"   # พนักงานฝ่ายจัดส่ง


class VatType(str, Enum):
    EXCLUSIVE = "EXCLUSIVE"  # แยก VAT 7%
    INCLUSIVE = "INCLUSIVE"  # รวม VAT 7%
    NONE = "NONE"            # ไม่มี VAT


class PaymentCondition(str, Enum):
    FULL_100 = "100%"        # ชำระเต็ม 100%
    SPLIT_50_50 = "50/50"    # มัดจำ 50% / ส่งของครบ 50%


class OrderStatus(str, Enum):
    Pending = "Pending"
    Quoted = "Quoted"                        # ใบเสนอราคา
    Confirmed = "Confirmed"                  # ยืนยันเปิดบิลขาย
    Invoiced = "Invoiced"                    # ออกใบแจ้งหนี้แล้ว
    Partial_Delivered = "Partial_Delivered"  # ทยอยส่งบางส่วน (มีค้างส่ง Backorder)
    Completed = "Completed"                  # ส่งครบและรับชำระครบสมบูรณ์
    Cancelled = "Cancelled"                  # ยกเลิกใบเสนอราคา


class MovementType(str, Enum):
    IN = "IN"            # รับสินค้าเข้าคลัง (หน่วย: แพ็ก)
    OUT = "OUT"          # ตัดสต็อกจัดส่งให้ลูกค้า
    DEFECT = "DEFECT"    # สินค้าชำรุดจากการจัดส่ง
    ADJUST = "ADJUST"    # ปรับปรุงยอดตรวจนับสต็อก (+/-)
    DISPOSE = "DISPOSE"  # เคลียร์ตัดจำหน่ายของเสียในคลัง


class InvoiceType(str, Enum):
    FULL = "FULL"              # เรียกเก็บเต็มจำนวน 100%
    DEPOSIT_50 = "DEPOSIT_50"  # เรียกเก็บมัดจำงวดแรก 50%
    FINAL_50 = "FINAL_50"      # เรียกเก็บงวดสุดท้าย 50% (หลังหักของชำรุดถ้ามี)


class InvoiceStatus(str, Enum):
    Unpaid = "Unpaid"
    Paid = "Paid"
    Void = "Void"


class DeliveryStatus(str, Enum):
    Shipped = "Shipped"          # กำลังจัดส่ง (จองสต็อก)
    Completed = "Completed"      # ส่งมอบเรียบร้อย
    Has_Defect = "Has_Defect"    # ส่งมอบแล้วแต่พบสินค้าชำรุดหน้างาน


class DefectResolution(str, Enum):
    NONE = "NONE"
    REPLACE = "REPLACE"          # ตั้งยอดค้างส่งเพื่อส่งเคลมให้ใหม่
    DEDUCT_BILL = "DEDUCT_BILL"  # หักลดหนี้ออกจากใบวางบิลอัตโนมัติ


# ==================== SQLMODEL TABLES (ตรงตาม ER-Diagram) ====================

# 1. ตาราง USERS
class User(SQLModel, table=True):
    __tablename__ = "users"

    user_id: int | None = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    password_hash: str
    full_name: str
    role: UserRole = Field(index=True)
    is_active: bool = Field(default=True)


# 2. ตาราง CUSTOMERS
class Customer(SQLModel, table=True):
    __tablename__ = "customers"

    customer_id: int | None = Field(default=None, primary_key=True)
    customer_code: str = Field(index=True, unique=True)
    company_name: str = Field(index=True)
    contact_person: str
    phone_number: str
    email: str | None = Field(default=None)
    address: str
    tax_id: str
    default_vat_type: VatType = Field(default=VatType.EXCLUSIVE)

    orders: list["Order"] = Relationship(back_populates="customer")


# 3. ตาราง PRODUCTS (ควบคุมสต็อกหน่วย "แพ็ก" เท่านั้น)
class Product(SQLModel, table=True):
    __tablename__ = "products"

    product_id: int | None = Field(default=None, primary_key=True)
    product_code: str = Field(index=True, unique=True)
    product_name: str = Field(index=True)
    category: str = Field(default="ทั่วไป", index=True)
    pack_description: str = Field(default="1 แพ็ก")
    cost_per_pack: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    price_per_pack: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    min_stock_level: int = Field(default=10)
    stock_quantity: int = Field(default=0)   # ยอดคงเหลือปัจจุบัน (แพ็ก)
    stock_reserved: int = Field(default=0)   # ยอดจองระหว่างกำลังจัดส่ง (แพ็ก)


# 4. ตาราง STOCK_MOVEMENTS
class StockMovement(SQLModel, table=True):
    __tablename__ = "stock_movements"

    movement_id: int | None = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="products.product_id", index=True)
    user_id: int = Field(foreign_key="users.user_id", index=True)
    movement_type: MovementType = Field(index=True)
    quantity: int  # จำนวน (แพ็ก)
    balance_after: int = Field(default=0)
    movement_date: datetime = Field(default_factory=datetime.now)
    reference_doc: str = Field(default="-", index=True)
    note: str | None = Field(default=None)


# 5. ตาราง ORDERS
class Order(SQLModel, table=True):
    __tablename__ = "orders"

    order_id: int | None = Field(default=None, primary_key=True)
    order_no: str | None = Field(default=None, index=True, unique=True)
    customer_id: int = Field(foreign_key="customers.customer_id", index=True)
    created_by: int = Field(foreign_key="users.user_id", index=True)
    order_date: datetime = Field(default_factory=datetime.now)
    payment_condition: PaymentCondition = Field(default=PaymentCondition.FULL_100)
    vat_type: VatType = Field(default=VatType.EXCLUSIVE)
    sub_total: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    vat_amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    defect_deduction_amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    total_amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    refund_due_amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    refund_completed: bool = Field(default=False)
    status: OrderStatus = Field(default=OrderStatus.Quoted, index=True)
    notes: str | None = Field(default=None)

    customer: Optional[Customer] = Relationship(back_populates="orders")
    quotation: Optional["Quotation"] = Relationship(back_populates="order")
    items: list["OrderItem"] = Relationship(back_populates="order")
    invoices: list["Invoice"] = Relationship(back_populates="order")
    delivery_orders: list["DeliveryOrder"] = Relationship(back_populates="order")


# 6. ตาราง QUOTATIONS
class Quotation(SQLModel, table=True):
    __tablename__ = "quotations"

    quotation_id: int | None = Field(default=None, primary_key=True)
    quotation_no: str = Field(index=True, unique=True)
    order_id: int = Field(foreign_key="orders.order_id", unique=True, index=True)
    created_date: datetime = Field(default_factory=datetime.now)
    pdf_url: str | None = Field(default=None)

    order: Optional[Order] = Relationship(back_populates="quotation")


# 7. ตาราง ORDER_ITEMS
class OrderItem(SQLModel, table=True):
    __tablename__ = "order_items"

    order_item_id: int | None = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.order_id", index=True)
    product_id: int = Field(foreign_key="products.product_id", index=True)
    quantity_ordered: int
    quantity_delivered: int = Field(default=0)
    quantity_defected: int = Field(default=0)
    unit_price: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    total_price: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )

    order: Optional[Order] = Relationship(back_populates="items")


# 8. ตาราง INVOICES
class Invoice(SQLModel, table=True):
    __tablename__ = "invoices"

    invoice_id: int | None = Field(default=None, primary_key=True)
    invoice_no: str = Field(index=True, unique=True)
    order_id: int = Field(foreign_key="orders.order_id", index=True)
    invoice_type: InvoiceType
    amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    defect_deduction_amount: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    created_date: datetime = Field(default_factory=datetime.now)
    due_date: datetime | None = Field(default=None)
    status: InvoiceStatus = Field(default=InvoiceStatus.Unpaid, index=True)
    pdf_url: str | None = Field(default=None)

    order: Optional[Order] = Relationship(back_populates="invoices")
    receipt: Optional["Receipt"] = Relationship(back_populates="invoice")


# 9. ตาราง RECEIPTS
class Receipt(SQLModel, table=True):
    __tablename__ = "receipts"

    receipt_id: int | None = Field(default=None, primary_key=True)
    receipt_no: str = Field(index=True, unique=True)
    invoice_id: int = Field(foreign_key="invoices.invoice_id", unique=True, index=True)
    payment_method: str = Field(default="โอนเงินผ่านธนาคาร")
    amount_paid: Decimal = Field(
        default=Decimal("0.00"), sa_column=Column(Numeric(12, 2), nullable=False)
    )
    paid_date: datetime = Field(default_factory=datetime.now)
    pdf_url: str | None = Field(default=None)

    invoice: Optional[Invoice] = Relationship(back_populates="receipt")


# 10. ตาราง DELIVERY_ORDERS
class DeliveryOrder(SQLModel, table=True):
    __tablename__ = "delivery_orders"

    delivery_id: int | None = Field(default=None, primary_key=True)
    delivery_no: str = Field(index=True, unique=True)
    order_id: int = Field(foreign_key="orders.order_id", index=True)
    created_by: int = Field(foreign_key="users.user_id", index=True)
    driver_name: str = Field(default="-")
    vehicle_no: str = Field(default="-")
    delivery_address: str = Field(default="-")
    delivery_date: datetime = Field(default_factory=datetime.now)
    status: DeliveryStatus = Field(default=DeliveryStatus.Shipped, index=True)
    notes: str | None = Field(default=None)
    pdf_url: str | None = Field(default=None)

    order: Optional[Order] = Relationship(back_populates="delivery_orders")
    items: list["DeliveryItem"] = Relationship(back_populates="delivery_order")


# 11. ตาราง DELIVERY_ITEMS
class DeliveryItem(SQLModel, table=True):
    __tablename__ = "delivery_items"

    delivery_item_id: int | None = Field(default=None, primary_key=True)
    delivery_id: int = Field(foreign_key="delivery_orders.delivery_id", index=True)
    order_item_id: int = Field(foreign_key="order_items.order_item_id", index=True)
    quantity_sent: int
    quantity_accepted: int = Field(default=0)
    quantity_defected: int = Field(default=0)
    defect_resolution: DefectResolution = Field(default=DefectResolution.NONE)
    defect_reason: str | None = Field(default=None)

    delivery_order: Optional[DeliveryOrder] = Relationship(back_populates="items")


# 12. ตารางตั้งค่าข้อมูลร้านค้า (สำหรับหัวเอกสาร PDF ทั้ง 4 ประเภท)
class CompanySetting(SQLModel, table=True):
    __tablename__ = "company_settings"

    setting_id: int | None = Field(default=None, primary_key=True)
    company_name: str
    tax_id: str
    address: str
    phone: str
    email: str
    bank_name: str
    bank_account_no: str
    bank_account_name: str
