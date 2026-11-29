import hashlib
from decimal import Decimal

from sqlmodel import Session, select

from database import engine
from models import (
    CompanySetting,
    Customer,
    Product,
    User,
    UserRole,
    VatType,
)


def hash_password(raw_password: str) -> str:
    return hashlib.sha256(raw_password.encode("utf-8")).hexdigest()


def verify_password(raw_password: str, password_hash: str) -> bool:
    return hash_password(raw_password) == password_hash


def seed_initial_data() -> None:
    """สร้างข้อมูลเริ่มต้นอัตโนมัติเมื่อฐานข้อมูลยังว่างอยู่ (ตรงกับบัญชีทดสอบใน Mockup)"""
    with Session(engine) as session:
        existing_user = session.exec(select(User)).first()
        if existing_user:
            return

        # 1. ข้อมูลหัวเอกสารร้านค้า
        company = CompanySetting(
            company_name="บริษัท สยามเครื่องเขียน ซัพพลาย จำกัด (สำนักงานใหญ่)",
            tax_id="0105568012345",
            address="88/9 ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310",
            phone="02-123-4567, 089-999-8888",
            email="sales@siamstationery.co.th",
            bank_name="ธนาคารกสิกรไทย (KBANK) สาขาพระราม 9",
            bank_account_no="012-3-45678-9",
            bank_account_name="บจก. สยามเครื่องเขียน ซัพพลาย",
        )
        session.add(company)

        # 2. บัญชีพนักงานทั้ง 4 ฝ่าย (รหัสผ่านเริ่มต้น: password123)
        default_pw = hash_password("password123")
        users = [
            User(
                username="owner",
                email="owner@siamstationery.co.th",
                password_hash=default_pw,
                full_name="คุณธนกฤต (เจ้าของกิจการ)",
                role=UserRole.owner,
                is_active=True,
            ),
            User(
                username="sales",
                email="sales@siamstationery.co.th",
                password_hash=default_pw,
                full_name="คุณพิมพ์ชนก (ฝ่ายขาย)",
                role=UserRole.sales,
                is_active=True,
            ),
            User(
                username="stock",
                email="stock@siamstationery.co.th",
                password_hash=default_pw,
                full_name="คุณณัฐพงศ์ (ฝ่ายคลังสต็อก)",
                role=UserRole.stock,
                is_active=True,
            ),
            User(
                username="delivery",
                email="delivery@siamstationery.co.th",
                password_hash=default_pw,
                full_name="คุณวีรศักดิ์ (ฝ่ายจัดส่ง)",
                role=UserRole.delivery,
                is_active=True,
            ),
        ]
        session.add_all(users)

        # 3. ลูกค้าตัวอย่างพร้อมรูปแบบ VAT ทั้ง 3 แบบ
        customers = [
            Customer(
                customer_code="CUS-001",
                company_name="โรงเรียนสาธิตวิทยาคาร",
                contact_person="อ.สุภาพร ฝ่ายพัสดุ",
                phone_number="02-555-1234",
                email="procurement@satitschool.ac.th",
                address="120 ถนนพหลโยธิน เขตจตุจักร กรุงเทพฯ 10900",
                tax_id="0994000159876",
                default_vat_type=VatType.EXCLUSIVE,
            ),
            Customer(
                customer_code="CUS-002",
                company_name="บริษัท เอเพ็กซ์ ออฟฟิศ โซลูชั่น จำกัด",
                contact_person="คุณกานดา จัดซื้อ",
                phone_number="02-777-8899",
                email="purchase@apexoffice.co.th",
                address="55 อาคารสาทรธานี ถนนสาทรเหนือ เขตบางรัก กรุงเทพฯ 10500",
                tax_id="0105559098765",
                default_vat_type=VatType.INCLUSIVE,
            ),
            Customer(
                customer_code="CUS-003",
                company_name="ร้านสมใจเครื่องเขียน (ขายปลีกหน้าโรงเรียน)",
                contact_person="เฮียสมใจ",
                phone_number="081-234-5678",
                email="somjai.shop@gmail.com",
                address="42/8 ตลาดปากน้ำ อ.เมือง จ.สมุทรปราการ 10270",
                tax_id="-",
                default_vat_type=VatType.NONE,
            ),
        ]
        session.add_all(customers)

        # 4. สินค้าหน่วยแพ็กตัวอย่าง
        products = [
            Product(
                product_code="PEN-BL-05",
                product_name="ปากกาลูกลื่นหมึกน้ำเงิน 0.5 มม.",
                category="ปากกาและดินสอ",
                pack_description="1 แพ็ก บรรจุ 50 ด้าม",
                cost_per_pack=Decimal("160.00"),
                price_per_pack=Decimal("250.00"),
                min_stock_level=20,
                stock_quantity=120,
                stock_reserved=0,
            ),
            Product(
                product_code="PAP-A4-80",
                product_name="กระดาษถ่ายเอกสาร A4 80 แกรม",
                category="กระดาษและสมุด",
                pack_description="1 แพ็ก บรรจุ 5 รีม",
                cost_per_pack=Decimal("480.00"),
                price_per_pack=Decimal("625.00"),
                min_stock_level=15,
                stock_quantity=45,
                stock_reserved=0,
            ),
            Product(
                product_code="FLD-PP-A4",
                product_name="แฟ้มสอดพลาสติกใส A4",
                category="แฟ้มและอุปกรณ์จัดเก็บ",
                pack_description="1 แพ็ก บรรจุ 12 ซอง",
                cost_per_pack=Decimal("42.00"),
                price_per_pack=Decimal("75.00"),
                min_stock_level=30,
                stock_quantity=18,
                stock_reserved=0,
            ),
        ]
        session.add_all(products)

        session.commit()
