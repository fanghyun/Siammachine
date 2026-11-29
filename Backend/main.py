from contextlib import asynccontextmanager
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, col, select

from database import SessionDep, create_db_and_tables
from models import (
    CompanySetting,
    Customer,
    DefectResolution,
    DeliveryItem,
    DeliveryOrder,
    DeliveryStatus,
    Invoice,
    InvoiceStatus,
    InvoiceType,
    MovementType,
    Order,
    OrderItem,
    OrderStatus,
    PaymentCondition,
    Product,
    Quotation,
    Receipt,
    StockMovement,
    User,
    UserRole,
    VatType,
)
from seed import hash_password, seed_initial_data, verify_password


# ==================== HELPER FUNCTIONS ====================

TWO_PLACES = Decimal("0.01")


def round_money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def calculate_vat(raw_subtotal: Decimal, vat_type: VatType) -> tuple[Decimal, Decimal, Decimal]:
    """คำนวณยอดก่อนภาษี, ภาษี VAT 7% และยอดสุทธิ ตามรูปแบบ VAT ของลูกค้า"""
    raw_subtotal = round_money(raw_subtotal)
    if vat_type == VatType.EXCLUSIVE:
        vat_amt = round_money(raw_subtotal * Decimal("0.07"))
        return raw_subtotal, vat_amt, round_money(raw_subtotal + vat_amt)
    if vat_type == VatType.INCLUSIVE:
        base_amt = round_money(raw_subtotal / Decimal("1.07"))
        vat_amt = round_money(raw_subtotal - base_amt)
        return base_amt, vat_amt, raw_subtotal
    return raw_subtotal, Decimal("0.00"), raw_subtotal


def generate_doc_no(prefix: str, seq_num: int) -> str:
    ym = datetime.now().strftime("%Y%m")
    return f"{prefix}-{ym}-{seq_num:04d}"


# ==================== REQUEST / RESPONSE SCHEMAS (SQLModel Style) ====================

class LoginRequest(SQLModel):
    email: str
    password: str
    role: UserRole


class UserCreate(SQLModel):
    username: str
    email: str
    password: str
    full_name: str
    role: UserRole
    is_active: bool = True


class UserPublic(SQLModel):
    user_id: int
    username: str
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    is_read_only_other_depts: bool = False


class CustomerCreate(SQLModel):
    customer_code: str
    company_name: str
    contact_person: str
    phone_number: str
    email: str | None = None
    address: str
    tax_id: str
    default_vat_type: VatType = VatType.EXCLUSIVE


class ProductCreate(SQLModel):
    product_code: str
    product_name: str
    category: str = "ทั่วไป"
    pack_description: str = "1 แพ็ก"
    cost_per_pack: Decimal
    price_per_pack: Decimal
    min_stock_level: int = 10
    stock_quantity: int = 0


class StockActionRequest(SQLModel):
    product_id: int
    user_id: int
    movement_type: MovementType
    quantity: int
    cost_per_pack: Decimal | None = None
    reference_doc: str = "-"
    note: str | None = None


class OrderItemInput(SQLModel):
    product_id: int
    quantity_ordered: int
    unit_price: Decimal | None = None


class QuotationCreateRequest(SQLModel):
    customer_id: int
    created_by: int
    vat_type: VatType | None = None
    notes: str | None = None
    items: list[OrderItemInput]


class OrderConfirmRequest(SQLModel):
    payment_condition: PaymentCondition


class InvoicePayRequest(SQLModel):
    payment_method: str = "โอนเงินผ่านธนาคาร"


class DeliveryItemCreateInput(SQLModel):
    order_item_id: int
    quantity_sent: int


class DeliveryCreateRequest(SQLModel):
    order_id: int
    created_by: int
    driver_name: str
    vehicle_no: str = "-"
    delivery_address: str | None = None
    notes: str | None = None
    items: list[DeliveryItemCreateInput]


class DeliveryCompleteItemInput(SQLModel):
    delivery_item_id: int
    quantity_accepted: int
    quantity_defected: int = 0
    defect_resolution: DefectResolution = DefectResolution.NONE
    defect_reason: str | None = None


class DeliveryCompleteRequest(SQLModel):
    user_id: int
    items: list[DeliveryCompleteItemInput]


# ==================== FASTAPI APP & LIFESPAN ====================

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    seed_initial_data()
    yield


app = FastAPI(
    title="Stationery Back-Office ERP API (FastAPI + SQLModel + PostgreSQL)",
    version="1.0.0",
    description="REST API หลังบ้านร้านขายส่งเครื่องเขียน (หน่วยแพ็ก) ออกแบบตาม ER-Diagram และเชื่อมโยงกับระบบ Mockup",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================== 1. AUTH & USERS (RBAC 4 ฝ่าย) ====================

@app.post("/auth/login", response_model=UserPublic, tags=["1. Auth & Users"])
def login(payload: LoginRequest, session: SessionDep):
    user = session.exec(select(User).where(User.email == payload.email)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="อีเมลหรือรหัสผ่านไม่ถูกต้อง")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="บัญชีนี้ถูกระงับการใช้งาน")
    if user.role != payload.role:
        raise HTTPException(status_code=403, detail="เลือกแผนกไม่ตรงกับสิทธิ์ของบัญชีผู้ใช้งาน")

    return UserPublic(
        user_id=user.user_id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        is_read_only_other_depts=(user.role == UserRole.owner),
    )


@app.get("/users", response_model=list[UserPublic], tags=["1. Auth & Users"])
def read_users(session: SessionDep):
    users = session.exec(select(User)).all()
    return [
        UserPublic(
            user_id=u.user_id,
            username=u.username,
            email=u.email,
            full_name=u.full_name,
            role=u.role,
            is_active=u.is_active,
            is_read_only_other_depts=(u.role == UserRole.owner),
        )
        for u in users
    ]


@app.post("/users", response_model=UserPublic, tags=["1. Auth & Users"])
def create_user(payload: UserCreate, session: SessionDep):
    db_user = User(
        username=payload.username,
        email=payload.email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
        is_active=payload.is_active,
    )
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return UserPublic(
        user_id=db_user.user_id,
        username=db_user.username,
        email=db_user.email,
        full_name=db_user.full_name,
        role=db_user.role,
        is_active=db_user.is_active,
        is_read_only_other_depts=(db_user.role == UserRole.owner),
    )


# ==================== 2. COMPANY SETTINGS ====================

@app.get("/settings/company", response_model=CompanySetting, tags=["2. Company Settings"])
def get_company_setting(session: SessionDep):
    setting = session.exec(select(CompanySetting)).first()
    if not setting:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลตั้งค่าร้านค้า")
    return setting


@app.put("/settings/company", response_model=CompanySetting, tags=["2. Company Settings"])
def update_company_setting(payload: CompanySetting, session: SessionDep):
    setting = session.exec(select(CompanySetting)).first()
    if not setting:
        setting = payload
        session.add(setting)
    else:
        for key, value in payload.model_dump(exclude={"setting_id"}).items():
            setattr(setting, key, value)
        session.add(setting)
    session.commit()
    session.refresh(setting)
    return setting


# ==================== 3. CUSTOMERS (พร้อม Default VAT รายลูกค้า) ====================

@app.get("/customers", response_model=list[Customer], tags=["3. Customers"])
def read_customers(
    session: SessionDep,
    offset: int = 0,
    limit: int = Query(default=100, le=200),
):
    return session.exec(select(Customer).offset(offset).limit(limit)).all()


@app.post("/customers", response_model=Customer, tags=["3. Customers"])
def create_customer(payload: CustomerCreate, session: SessionDep):
    customer = Customer.model_validate(payload)
    session.add(customer)
    session.commit()
    session.refresh(customer)
    return customer


@app.put("/customers/{customer_id}", response_model=Customer, tags=["3. Customers"])
def update_customer(customer_id: int, payload: CustomerCreate, session: SessionDep):
    customer = session.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")
    for key, value in payload.model_dump().items():
        setattr(customer, key, value)
    session.add(customer)
    session.commit()
    session.refresh(customer)
    return customer


# ==================== 4. PRODUCTS & INVENTORY (หน่วยแพ็ก) ====================

@app.get("/products", response_model=list[Product], tags=["4. Products & Inventory"])
def read_products(
    session: SessionDep,
    search: str | None = None,
    category: str | None = None,
    low_stock_only: bool = False,
):
    statement = select(Product)
    if category:
        statement = statement.where(Product.category == category)
    products = session.exec(statement).all()

    if search:
        q = search.lower()
        products = [
            p for p in products
            if q in p.product_code.lower() or q in p.product_name.lower()
        ]
    if low_stock_only:
        products = [
            p for p in products
            if (p.stock_quantity - p.stock_reserved) <= p.min_stock_level
        ]
    return products


@app.post("/products", response_model=Product, tags=["4. Products & Inventory"])
def create_product(payload: ProductCreate, session: SessionDep):
    product = Product.model_validate(payload)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@app.post("/inventory/movements", response_model=StockMovement, tags=["4. Products & Inventory"])
def record_stock_movement(payload: StockActionRequest, session: SessionDep):
    product = session.get(Product, payload.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="ไม่พบสินค้า")

    if payload.movement_type == MovementType.IN:
        product.stock_quantity += payload.quantity
        if payload.cost_per_pack is not None:
            product.cost_per_pack = payload.cost_per_pack
    elif payload.movement_type == MovementType.ADJUST:
        if product.stock_quantity + payload.quantity < 0:
            raise HTTPException(status_code=400, detail="ยอดสต็อกคงเหลือไม่สามารถติดลบได้")
        product.stock_quantity += payload.quantity
    elif payload.movement_type in (MovementType.OUT, MovementType.DEFECT, MovementType.DISPOSE):
        if product.stock_quantity - payload.quantity < 0:
            raise HTTPException(status_code=400, detail="สต็อกคงเหลือไม่เพียงพอ")
        product.stock_quantity -= payload.quantity

    movement = StockMovement(
        product_id=product.product_id,
        user_id=payload.user_id,
        movement_type=payload.movement_type,
        quantity=payload.quantity,
        balance_after=product.stock_quantity,
        reference_doc=payload.reference_doc,
        note=payload.note,
    )
    session.add(product)
    session.add(movement)
    session.commit()
    session.refresh(movement)
    return movement


@app.get("/inventory/movements", response_model=list[StockMovement], tags=["4. Products & Inventory"])
def read_stock_movements(session: SessionDep):
    statement = select(StockMovement).order_by(col(StockMovement.movement_id).desc())
    return session.exec(statement).all()


# ==================== 5. ORDERS & QUOTATIONS (ใบเสนอราคา & เปิดบิลขาย) ====================

@app.get("/orders", response_model=list[Order], tags=["5. Quotations & Orders"])
def read_orders(session: SessionDep):
    statement = select(Order).order_by(col(Order.order_id).desc())
    return session.exec(statement).all()


@app.post("/orders/quotations", tags=["5. Quotations & Orders"])
def create_quotation(payload: QuotationCreateRequest, session: SessionDep):
    customer = session.get(Customer, payload.customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบลูกค้า")
    if not payload.items:
        raise HTTPException(status_code=400, detail="กรุณาเลือกสินค้าอย่างน้อย 1 รายการ")

    vat_type = payload.vat_type or customer.default_vat_type
    raw_subtotal = Decimal("0.00")
    order_items_to_create: list[OrderItem] = []

    for item_in in payload.items:
        product = session.get(Product, item_in.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"ไม่พบสินค้า ID {item_in.product_id}")
        unit_price = item_in.unit_price if item_in.unit_price is not None else product.price_per_pack
        line_total = round_money(unit_price * item_in.quantity_ordered)
        raw_subtotal += line_total
        order_items_to_create.append(
            OrderItem(
                order_id=0,  # จะผูกหลังจาก flush Order
                product_id=product.product_id,
                quantity_ordered=item_in.quantity_ordered,
                unit_price=unit_price,
                total_price=line_total,
            )
        )

    sub_total, vat_amount, total_amount = calculate_vat(raw_subtotal, vat_type)

    order = Order(
        customer_id=customer.customer_id,
        created_by=payload.created_by,
        vat_type=vat_type,
        sub_total=sub_total,
        vat_amount=vat_amount,
        total_amount=total_amount,
        status=OrderStatus.Quoted,
        notes=payload.notes,
    )
    session.add(order)
    session.flush()

    qt_count = len(session.exec(select(Quotation)).all()) + 1
    quotation = Quotation(
        quotation_no=generate_doc_no("QT", qt_count),
        order_id=order.order_id,
    )
    session.add(quotation)

    for oi in order_items_to_create:
        oi.order_id = order.order_id
        session.add(oi)

    session.commit()
    session.refresh(order)
    session.refresh(quotation)
    return {
        "order": order,
        "quotation": quotation,
    }


@app.post("/orders/{order_id}/confirm", tags=["5. Quotations & Orders"])
def confirm_quotation_to_order(
    order_id: int,
    payload: OrderConfirmRequest,
    session: SessionDep,
):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="ไม่พบใบเสนอราคา")
    if order.status != OrderStatus.Quoted:
        raise HTTPException(status_code=400, detail="ยืนยันได้เฉพาะรายการที่มีสถานะใบเสนอราคาเท่านั้น")

    so_count = len([o for o in session.exec(select(Order)).all() if o.order_no]) + 1
    order.order_no = generate_doc_no("SO", so_count)
    order.payment_condition = payload.payment_condition
    order.status = OrderStatus.Invoiced

    # ออกใบแจ้งหนี้งวดแรกอัตโนมัติ (100% หรือ มัดจำ 50%)
    inv_count = len(session.exec(select(Invoice)).all()) + 1
    if payload.payment_condition == PaymentCondition.FULL_100:
        inv_type = InvoiceType.FULL
        inv_amount = order.total_amount
    else:
        inv_type = InvoiceType.DEPOSIT_50
        inv_amount = round_money(order.total_amount * Decimal("0.50"))

    first_invoice = Invoice(
        invoice_no=generate_doc_no("INV", inv_count),
        order_id=order.order_id,
        invoice_type=inv_type,
        amount=inv_amount,
        status=InvoiceStatus.Unpaid,
    )
    session.add(order)
    session.add(first_invoice)
    session.commit()
    session.refresh(order)
    session.refresh(first_invoice)
    return {"order": order, "first_invoice": first_invoice}


@app.patch("/orders/{order_id}/cancel", response_model=Order, tags=["5. Quotations & Orders"])
def cancel_quotation(order_id: int, session: SessionDep):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="ไม่พบใบเสนอราคา")
    if order.status != OrderStatus.Quoted:
        raise HTTPException(status_code=400, detail="ยกเลิกได้เฉพาะใบเสนอราคาที่ยังไม่ยืนยันเปิดบิลเท่านั้น")

    order.status = OrderStatus.Cancelled
    session.add(order)
    session.commit()
    session.refresh(order)
    return order


# ==================== 6. INVOICES & RECEIPTS (รับชำระเงิน & ออกใบเสร็จ) ====================

@app.get("/invoices", response_model=list[Invoice], tags=["6. Invoices & Receipts"])
def read_invoices(session: SessionDep):
    return session.exec(select(Invoice).order_by(col(Invoice.invoice_id).desc())).all()


@app.post("/invoices/{invoice_id}/pay", tags=["6. Invoices & Receipts"])
def pay_invoice(invoice_id: int, payload: InvoicePayRequest, session: SessionDep):
    invoice = session.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="ไม่พบใบแจ้งหนี้")
    if invoice.status == InvoiceStatus.Paid:
        raise HTTPException(status_code=400, detail="ใบแจ้งหนี้นี้ชำระเงินเรียบร้อยแล้ว")

    invoice.status = InvoiceStatus.Paid
    rc_count = len(session.exec(select(Receipt)).all()) + 1
    receipt = Receipt(
        receipt_no=generate_doc_no("RC", rc_count),
        invoice_id=invoice.invoice_id,
        payment_method=payload.payment_method,
        amount_paid=invoice.amount,
    )
    session.add(invoice)
    session.add(receipt)
    session.flush()

    # ตรวจสอบว่าส่งสินค้าครบและชำระครบทุกใบแจ้งหนี้แล้วหรือยัง เพื่อปิดสถานะ Order = Completed
    order = session.get(Order, invoice.order_id)
    order_items = session.exec(select(OrderItem).where(OrderItem.order_id == order.order_id)).all()
    all_invoices = session.exec(select(Invoice).where(Invoice.order_id == order.order_id)).all()

    all_delivered = all(
        (oi.quantity_delivered + oi.quantity_defected) >= oi.quantity_ordered
        for oi in order_items
    )
    all_paid = all(inv.status == InvoiceStatus.Paid for inv in all_invoices)
    if all_delivered and all_paid:
        order.status = OrderStatus.Completed
        session.add(order)

    session.commit()
    session.refresh(invoice)
    session.refresh(receipt)
    return {"invoice": invoice, "receipt": receipt}


# ==================== 7. DELIVERY & DEFECT HANDLING (ทยอยส่ง & จัดการของเสียหน้างาน) ====================

@app.get("/deliveries", response_model=list[DeliveryOrder], tags=["7. Delivery & Defects"])
def read_deliveries(session: SessionDep):
    return session.exec(select(DeliveryOrder).order_by(col(DeliveryOrder.delivery_id).desc())).all()


@app.post("/deliveries", tags=["7. Delivery & Defects"])
def create_delivery_order(payload: DeliveryCreateRequest, session: SessionDep):
    order = session.get(Order, payload.order_id)
    if not order:
        raise HTTPException(status_code=404, detail="ไม่พบคำสั่งซื้อ")
    customer = session.get(Customer, order.customer_id)

    do_count = len(session.exec(select(DeliveryOrder)).all()) + 1
    delivery_order = DeliveryOrder(
        delivery_no=generate_doc_no("DO", do_count),
        order_id=order.order_id,
        created_by=payload.created_by,
        driver_name=payload.driver_name,
        vehicle_no=payload.vehicle_no,
        delivery_address=payload.delivery_address or (customer.address if customer else "-"),
        status=DeliveryStatus.Shipped,
        notes=payload.notes,
    )
    session.add(delivery_order)
    session.flush()

    for item_in in payload.items:
        if item_in.quantity_sent <= 0:
            continue
        order_item = session.get(OrderItem, item_in.order_item_id)
        if not order_item or order_item.order_id != order.order_id:
            raise HTTPException(status_code=400, detail="รายการสินค้าไม่ตรงกับคำสั่งซื้อ")

        product = session.get(Product, order_item.product_id)
        available_packs = product.stock_quantity - product.stock_reserved
        if item_in.quantity_sent > available_packs:
            raise HTTPException(
                status_code=400,
                detail=f"สินค้า {product.product_name} มียอดพร้อมส่งเพียง {available_packs} แพ็ก",
            )

        # จองสต็อก (Reserve) ระหว่างกำลังนำส่ง
        product.stock_reserved += item_in.quantity_sent
        session.add(product)

        session.add(
            DeliveryItem(
                delivery_id=delivery_order.delivery_id,
                order_item_id=order_item.order_item_id,
                quantity_sent=item_in.quantity_sent,
            )
        )

    order.status = OrderStatus.Partial_Delivered
    session.add(order)
    session.commit()
    session.refresh(delivery_order)
    return delivery_order


@app.post("/deliveries/{delivery_id}/complete", tags=["7. Delivery & Defects"])
def complete_delivery_order(
    delivery_id: int,
    payload: DeliveryCompleteRequest,
    session: SessionDep,
):
    delivery_order = session.get(DeliveryOrder, delivery_id)
    if not delivery_order:
        raise HTTPException(status_code=404, detail="ไม่พบใบส่งของ")
    if delivery_order.status != DeliveryStatus.Shipped:
        raise HTTPException(status_code=400, detail="ใบส่งของนี้บันทึกผลการส่งมอบไปแล้ว")

    order = session.get(Order, delivery_order.order_id)
    has_any_defect = False
    deduct_raw_amount = Decimal("0.00")

    for res_in in payload.items:
        d_item = session.get(DeliveryItem, res_in.delivery_item_id)
        if not d_item or d_item.delivery_id != delivery_order.delivery_id:
            raise HTTPException(status_code=400, detail="ไม่พบรายการในใบส่งของ")
        if res_in.quantity_accepted + res_in.quantity_defected != d_item.quantity_sent:
            raise HTTPException(
                status_code=400,
                detail="จำนวนรับจริง + จำนวนชำรุด ต้องเท่ากับจำนวนที่จัดส่งในรอบนี้",
            )

        order_item = session.get(OrderItem, d_item.order_item_id)
        product = session.get(Product, order_item.product_id)

        # คืนยอดจองและตัดสต็อกจริงออกจากคลัง
        product.stock_reserved = max(0, product.stock_reserved - d_item.quantity_sent)
        product.stock_quantity = max(0, product.stock_quantity - d_item.quantity_sent)
        session.add(product)

        # บันทึกความเคลื่อนไหวสต็อกขาออก
        session.add(
            StockMovement(
                product_id=product.product_id,
                user_id=payload.user_id,
                movement_type=MovementType.OUT,
                quantity=d_item.quantity_sent,
                balance_after=product.stock_quantity,
                reference_doc=delivery_order.delivery_no,
                note="จัดส่งสินค้าให้ลูกค้าตามใบส่งของ",
            )
        )

        d_item.quantity_accepted = res_in.quantity_accepted
        d_item.quantity_defected = res_in.quantity_defected
        d_item.defect_resolution = res_in.defect_resolution
        d_item.defect_reason = res_in.defect_reason
        session.add(d_item)

        order_item.quantity_delivered += res_in.quantity_accepted

        if res_in.quantity_defected > 0:
            has_any_defect = True
            session.add(
                StockMovement(
                    product_id=product.product_id,
                    user_id=payload.user_id,
                    movement_type=MovementType.DEFECT,
                    quantity=res_in.quantity_defected,
                    balance_after=product.stock_quantity,
                    reference_doc=delivery_order.delivery_no,
                    note=res_in.defect_reason or "สินค้าชำรุดหน้างาน",
                )
            )
            # กรณีหักลดหนี้ออกจากบิล (DEDUCT_BILL) -> นับเป็นยอดตัดของเสียไม่ส่งซ้ำ
            # กรณีเคลมส่งใหม่ (REPLACE) -> ไม่บวกเข้า quantity_defected เพื่อให้ยอดคงเหลือค้างส่ง (Backorder) รอส่งซ่อมอัตโนมัติ
            if res_in.defect_resolution == DefectResolution.DEDUCT_BILL:
                order_item.quantity_defected += res_in.quantity_defected
                deduct_raw_amount += round_money(order_item.unit_price * res_in.quantity_defected)

        session.add(order_item)

    delivery_order.status = DeliveryStatus.Has_Defect if has_any_defect else DeliveryStatus.Completed
    session.add(delivery_order)

    # คำนวณส่วนลดจากของชำรุด (รวมสัดส่วน VAT ตามประเภท VAT ของออเดอร์)
    if deduct_raw_amount > Decimal("0.00"):
        _, _, deduct_gross = calculate_vat(deduct_raw_amount, order.vat_type)
        order.defect_deduction_amount = round_money(order.defect_deduction_amount + deduct_gross)
        order.total_amount = max(Decimal("0.00"), round_money(order.total_amount - deduct_gross))

    # ตรวจสอบว่าส่งสินค้าครบทุกรายการแล้วหรือยัง (ไม่มี Backorder เหลือ)
    all_order_items = session.exec(select(OrderItem).where(OrderItem.order_id == order.order_id)).all()
    all_fulfilled = all(
        (oi.quantity_delivered + oi.quantity_defected) >= oi.quantity_ordered
        for oi in all_order_items
    )

    if all_fulfilled:
        existing_invoices = session.exec(select(Invoice).where(Invoice.order_id == order.order_id)).all()
        if order.payment_condition == PaymentCondition.SPLIT_50_50:
            has_final = any(inv.invoice_type == InvoiceType.FINAL_50 for inv in existing_invoices)
            if not has_final:
                deposit_amt = sum((inv.amount for inv in existing_invoices), Decimal("0.00"))
                final_amt = round_money(order.total_amount - deposit_amt)
                if final_amt > Decimal("0.00"):
                    inv_count = len(session.exec(select(Invoice)).all()) + 1
                    session.add(
                        Invoice(
                            invoice_no=generate_doc_no("INV", inv_count),
                            order_id=order.order_id,
                            invoice_type=InvoiceType.FINAL_50,
                            amount=final_amt,
                            defect_deduction_amount=order.defect_deduction_amount,
                            status=InvoiceStatus.Unpaid,
                        )
                    )
                elif final_amt < Decimal("0.00"):
                    order.refund_due_amount = abs(final_amt)
        else:
            # กรณีจ่ายเต็ม 100% ไปแล้ว แต่มีหักลดหนี้ของชำรุด -> ตั้งยอดเงินรอคืนลูกค้า
            paid_total = sum(
                (inv.amount for inv in existing_invoices if inv.status == InvoiceStatus.Paid),
                Decimal("0.00"),
            )
            if paid_total > order.total_amount:
                order.refund_due_amount = round_money(paid_total - order.total_amount)

        # ปิดบิลหากใบแจ้งหนี้ทุกใบชำระครบแล้ว
        refreshed_invoices = session.exec(select(Invoice).where(Invoice.order_id == order.order_id)).all()
        if all(inv.status == InvoiceStatus.Paid for inv in refreshed_invoices):
            order.status = OrderStatus.Completed

    session.add(order)
    session.commit()
    session.refresh(delivery_order)
    return {"delivery_order": delivery_order, "order": order}


# ==================== 8. EXECUTIVE DASHBOARD (ยอดขายรายเดือน & รายปี) ====================

@app.get("/dashboard/summary", tags=["8. Executive Dashboard"])
def get_dashboard_summary(
    session: SessionDep,
    year: int | None = None,
    month: int | None = Query(default=None, ge=1, le=12),
):
    now = datetime.now()
    target_year = year if year is not None else now.year
    target_month = month if month is not None else now.month

    orders = session.exec(
        select(Order).where(
            col(Order.status).notin_([OrderStatus.Quoted, OrderStatus.Cancelled, OrderStatus.Pending])
        )
    ).all()

    yearly_sales = sum(
        (o.total_amount for o in orders if o.order_date.year == target_year),
        Decimal("0.00"),
    )
    monthly_orders = [
        o for o in orders
        if o.order_date.year == target_year and o.order_date.month == target_month
    ]
    monthly_sales = sum((o.total_amount for o in monthly_orders), Decimal("0.00"))

    products = session.exec(select(Product)).all()
    low_stock_products = [
        p for p in products if (p.stock_quantity - p.stock_reserved) <= p.min_stock_level
    ]

    return {
        "year": target_year,
        "month": target_month,
        "monthly_sales_thb": monthly_sales,
        "yearly_sales_thb": yearly_sales,
        "monthly_order_count": len(monthly_orders),
        "low_stock_count": len(low_stock_products),
        "low_stock_products": low_stock_products,
    }
