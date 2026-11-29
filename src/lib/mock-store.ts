import { calculateVatBreakdown, VatType } from "./format";
import { RoleType } from "./rbac";

export interface MockUser {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  role: RoleType;
  active: boolean;
  createdAt: string;
}

export interface MockCompanySetting {
  id: string;
  companyName: string;
  taxId: string;
  address: string;
  phone: string;
  email: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
}

export interface MockCustomer {
  id: string;
  code: string;
  name: string;
  taxId: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: string;
  vatType: VatType;
  createdAt: string;
}

export interface MockProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  packDescription: string;
  unit: string;
  costPerPack: number;
  pricePerPack: number;
  minStockLevel: number;
  stockOnHand: number;
  stockReserved: number;
  stockDamaged: number;
  createdAt: string;
}

export interface MockStockMovement {
  id: string;
  productId: string;
  type:
    | "STOCK_IN"
    | "DELIVERY_RESERVE"
    | "DELIVERY_OUT"
    | "DEFECT_RETURN"
    | "ADJUSTMENT"
    | "DAMAGED_DISPOSE";
  quantity: number;
  balanceAfter: number;
  referenceNo: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface MockSalesOrderItem {
  id: string;
  salesOrderId: string;
  productId: string;
  unitPrice: number;
  orderedQty: number;
  inTransitQty: number;
  deliveredQty: number;
  cancelledDefectQty: number;
}

export interface MockInvoice {
  id: string;
  invoiceNo: string;
  receiptNo?: string | null;
  salesOrderId: string;
  type: "FULL_100" | "DEPOSIT_50" | "FINAL_50";
  subTotal: number;
  vatAmount: number;
  defectDeductionAmount: number;
  grandTotal: number;
  status: "UNPAID" | "PAID" | "VOID";
  paymentMethod?: string | null;
  paymentReference?: string | null;
  paidAt?: string | null;
  paidBy?: string | null;
  dueDate?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface MockDeliveryOrderItem {
  id: string;
  deliveryOrderId: string;
  salesOrderItemId: string;
  productId: string;
  shippedQty: number;
  acceptedQty: number;
  defectQty: number;
  defectResolution: "NONE" | "REPLACE" | "DEDUCT_BILL";
  defectReason?: string | null;
}

export interface MockDeliveryOrder {
  id: string;
  deliveryNo: string;
  salesOrderId: string;
  status: "IN_TRANSIT" | "COMPLETED" | "CANCELLED";
  driverName: string;
  vehicleNo: string;
  deliveryAddress: string;
  notes: string;
  dispatchedBy: string;
  dispatchedAt: string;
  completedBy?: string | null;
  completedAt?: string | null;
  createdAt: string;
  items: MockDeliveryOrderItem[];
}

export interface MockSalesOrder {
  id: string;
  quotationNo: string;
  orderNo: string;
  customerId: string;
  status:
    | "QUOTATION"
    | "CONFIRMED"
    | "PARTIAL_DELIVERED"
    | "COMPLETED"
    | "CANCELLED";
  paymentTerm: "FULL_100" | "SPLIT_50_50";
  vatType: VatType;
  originalSubTotal: number;
  originalVatAmount: number;
  originalGrandTotal: number;
  defectDeductionTotal: number;
  subTotal: number;
  vatAmount: number;
  grandTotal: number;
  paidAmount: number;
  refundDueAmount: number;
  refundCompleted: boolean;
  deliveryStatus: "PENDING" | "PARTIAL" | "DELIVERED";
  notes: string;
  createdBy: string;
  createdAt: string;
  items: MockSalesOrderItem[];
  invoices: MockInvoice[];
}

interface MockDatabase {
  company: MockCompanySetting;
  users: MockUser[];
  customers: MockCustomer[];
  products: MockProduct[];
  stockMovements: MockStockMovement[];
  salesOrders: MockSalesOrder[];
  deliveryOrders: MockDeliveryOrder[];
}

const STORAGE_KEY = "stationery_frontend_mockup_db_v1";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function createInitialMockData(): MockDatabase {
  const company: MockCompanySetting = {
    id: "default",
    companyName: "บริษัท สยามเครื่องเขียน ซัพพลาย จำกัด (สำนักงานใหญ่)",
    taxId: "0105568012345",
    address: "88/9 ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310",
    phone: "02-123-4567, 089-999-8888",
    email: "sales@siamstationery.co.th",
    bankName: "ธนาคารกสิกรไทย (KBANK) สาขาพระราม 9",
    bankAccountNo: "012-3-45678-9",
    bankAccountName: "บจก. สยามเครื่องเขียน ซัพพลาย",
  };

  const users: MockUser[] = [
    {
      id: "usr-1",
      username: "owner",
      password: "password123",
      name: "คุณธนกฤต (เจ้าของกิจการ)",
      email: "owner@siamstationery.co.th",
      role: "SUPER_ADMIN",
      active: true,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "usr-2",
      username: "sales",
      password: "password123",
      name: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      email: "sales@siamstationery.co.th",
      role: "SALES_ADMIN",
      active: true,
      createdAt: "2026-01-02T09:00:00+07:00",
    },
    {
      id: "usr-3",
      username: "stock",
      password: "password123",
      name: "คุณอนุชา (ฝ่ายคลังสต็อก)",
      email: "stock@siamstationery.co.th",
      role: "STOCK_ADMIN",
      active: true,
      createdAt: "2026-01-03T09:00:00+07:00",
    },
    {
      id: "usr-4",
      username: "delivery",
      password: "password123",
      name: "คุณสมชาย (ฝ่ายจัดส่ง)",
      email: "delivery@siamstationery.co.th",
      role: "DELIVERY_ADMIN",
      active: true,
      createdAt: "2026-01-04T09:00:00+07:00",
    },
  ];

  const customers: MockCustomer[] = [
    {
      id: "cus-1",
      code: "CUS-0001",
      name: "โรงเรียนเซนต์โยเซฟศึกษา",
      taxId: "0994000158741",
      address: "125 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
      phone: "02-258-9900",
      email: "procurement@stjoseph.ac.th",
      contactPerson: "อาจารย์สุภาภรณ์ (ฝ่ายพัสดุ)",
      vatType: "EXCLUSIVE",
      createdAt: "2025-05-01T09:00:00+07:00",
    },
    {
      id: "cus-2",
      code: "CUS-0002",
      name: "บริษัท เอเปค โลจิสติกส์ แอนด์ กรุ๊ป จำกัด",
      taxId: "0105559098765",
      address: "55/12 อาคารเอเปคทาวเวอร์ ชั้น 14 ถนนสาทรใต้ เขตสาทร กรุงเทพฯ 10120",
      phone: "02-679-1122",
      email: "purchasing@apeclogistics.co.th",
      contactPerson: "คุณวิภาดา (จัดซื้อ)",
      vatType: "EXCLUSIVE",
      createdAt: "2025-06-01T09:00:00+07:00",
    },
    {
      id: "cus-3",
      code: "CUS-0003",
      name: "ร้านเครื่องเขียนปัญญาบุ๊คเซ็นเตอร์ (สาขาเชียงใหม่)",
      taxId: "0505561004422",
      address: "299 ถนนห้วยแก้ว ต.สุเทพ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
      phone: "053-211-889",
      email: "panyabook.cm@gmail.com",
      contactPerson: "เฮียหมง",
      vatType: "INCLUSIVE",
      createdAt: "2025-07-01T09:00:00+07:00",
    },
    {
      id: "cus-4",
      code: "CUS-0004",
      name: "มหาวิทยาลัยเทคโนโลยีบูรพา (กองคลังและพัสดุ)",
      taxId: "0994000881234",
      address: "169 ถนนลงหาดบางแสน ต.แสนสุข อ.เมือง จ.ชลบุรี 20131",
      phone: "038-102-222",
      email: "supply@buu-tech.ac.th",
      contactPerson: "คุณกิตติศักดิ์",
      vatType: "EXCLUSIVE",
      createdAt: "2025-08-01T09:00:00+07:00",
    },
  ];

  const products: MockProduct[] = [
    {
      id: "prd-1",
      sku: "ST-PEN-001",
      name: "ปากกาลูกลื่นเจล Quantum 0.5mm หมึกน้ำเงิน",
      category: "ปากกาและเครื่องเขียน",
      packDescription: "1 แพ็ก = 12 ด้าม (กล่อง)",
      unit: "แพ็ก",
      costPerPack: 95,
      pricePerPack: 145,
      minStockLevel: 30,
      stockOnHand: 180,
      stockReserved: 20,
      stockDamaged: 3,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-2",
      sku: "ST-PEN-002",
      name: "ปากกาไวท์บอร์ด Pilot หัวกลม (คละสี น้ำเงิน/ดำ/แดง)",
      category: "ปากกาและเครื่องเขียน",
      packDescription: "1 แพ็ก = 12 ด้าม",
      unit: "แพ็ก",
      costPerPack: 280,
      pricePerPack: 390,
      minStockLevel: 20,
      stockOnHand: 85,
      stockReserved: 0,
      stockDamaged: 2,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-3",
      sku: "ST-PAP-001",
      name: "กระดาษถ่ายเอกสาร Double A A4 80 แกรม",
      category: "กระดาษและสมุด",
      packDescription: "1 แพ็ก (ลัง) = 5 รีม (2,500 แผ่น)",
      unit: "แพ็ก",
      costPerPack: 520,
      pricePerPack: 650,
      minStockLevel: 25,
      stockOnHand: 45,
      stockReserved: 15,
      stockDamaged: 4,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-4",
      sku: "ST-PAP-002",
      name: "สมุดปกอ่อนเส้นบรรทัด 80 แกรม 60 แผ่น",
      category: "กระดาษและสมุด",
      packDescription: "1 แพ็ก = 24 เล่ม",
      unit: "แพ็ก",
      costPerPack: 310,
      pricePerPack: 450,
      minStockLevel: 20,
      stockOnHand: 12,
      stockReserved: 0,
      stockDamaged: 0,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-5",
      sku: "ST-FLD-001",
      name: "แฟ้มสันกว้าง 3 นิ้ว ตราช้าง (Elephant) ขนาด F4",
      category: "แฟ้มและอุปกรณ์จัดเก็บ",
      packDescription: "1 แพ็ก = 6 แฟ้ม",
      unit: "แพ็ก",
      costPerPack: 360,
      pricePerPack: 510,
      minStockLevel: 15,
      stockOnHand: 60,
      stockReserved: 0,
      stockDamaged: 1,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-6",
      sku: "ST-FLD-002",
      name: "ซองพลาสติกใสอเนกประสงค์ A4 หนาพิเศษ 11 รู",
      category: "แฟ้มและอุปกรณ์จัดเก็บ",
      packDescription: "1 แพ็ก = 100 ซอง (ห่อใหญ่)",
      unit: "แพ็ก",
      costPerPack: 85,
      pricePerPack: 135,
      minStockLevel: 30,
      stockOnHand: 110,
      stockReserved: 0,
      stockDamaged: 0,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-7",
      sku: "ST-OFF-001",
      name: "ลวดเย็บกระดาษ MAX No.10-1M แท้",
      category: "อุปกรณ์สำนักงาน",
      packDescription: "1 แพ็ก = 24 กล่องเล็ก",
      unit: "แพ็ก",
      costPerPack: 290,
      pricePerPack: 420,
      minStockLevel: 20,
      stockOnHand: 95,
      stockReserved: 0,
      stockDamaged: 0,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
    {
      id: "prd-8",
      sku: "ST-OFF-002",
      name: "เทปใสแกนใหญ่ 3M Scotch 1 นิ้ว x 72 หลา",
      category: "อุปกรณ์สำนักงาน",
      packDescription: "1 แพ็ก = 12 ม้วน",
      unit: "แพ็ก",
      costPerPack: 195,
      pricePerPack: 280,
      minStockLevel: 25,
      stockOnHand: 15,
      stockReserved: 0,
      stockDamaged: 2,
      createdAt: "2026-01-01T09:00:00+07:00",
    },
  ];

  const stockMovements: MockStockMovement[] = [
    {
      id: "mv-1",
      productId: "prd-3",
      type: "STOCK_IN",
      quantity: 95,
      balanceAfter: 95,
      referenceNo: "GR-202610-0001",
      note: "รับสินค้าล็อตตั้งต้นเข้าคลังสินค้า (หน่วย: แพ็ก)",
      createdBy: "คุณอนุชา (ฝ่ายคลังสต็อก)",
      createdAt: "2026-10-02T09:30:00+07:00",
    },
    {
      id: "mv-2",
      productId: "prd-3",
      type: "DELIVERY_OUT",
      quantity: -26,
      balanceAfter: 69,
      referenceNo: "DO-202610-0001",
      note: "ตัดสต็อกส่งมอบสำเร็จให้ โรงเรียนเซนต์โยเซฟศึกษา (26 แพ็ก)",
      createdBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      createdAt: "2026-10-15T15:40:00+07:00",
    },
    {
      id: "mv-3",
      productId: "prd-3",
      type: "DEFECT_RETURN",
      quantity: -4,
      balanceAfter: 65,
      referenceNo: "DO-202610-0001",
      note: "ย้ายเข้าสต็อกของชำรุด 4 แพ็ก (ลูกค้าปฏิเสธรับและหักลดหนี้)",
      createdBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      createdAt: "2026-10-15T15:41:00+07:00",
    },
    {
      id: "mv-4",
      productId: "prd-5",
      type: "DELIVERY_OUT",
      quantity: -20,
      balanceAfter: 60,
      referenceNo: "DO-202610-0001",
      note: "ตัดสต็อกส่งมอบสำเร็จให้ โรงเรียนเซนต์โยเซฟศึกษา (20 แพ็ก)",
      createdBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      createdAt: "2026-10-15T15:40:00+07:00",
    },
    {
      id: "mv-5",
      productId: "prd-1",
      type: "DELIVERY_OUT",
      quantity: -20,
      balanceAfter: 180,
      referenceNo: "DO-202611-0001",
      note: "ทยอยส่งมอบสินค้าล็อตที่ 1 ให้ บจก. เอเปค โลจิสติกส์ (20 แพ็ก)",
      createdBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      createdAt: "2026-11-07T14:30:00+07:00",
    },
  ];

  const grand3 = 10200;
  const sub3 = Math.round((grand3 / 1.07) * 100) / 100;
  const vat3 = Math.round((grand3 - sub3) * 100) / 100;

  const salesOrders: MockSalesOrder[] = [
    // ปี 2025 (สำหรับเปรียบเทียบยอดขายรายปี)
    {
      id: "so-2025-1",
      quotationNo: "QT-202506-0001",
      orderNo: "SO-202506-0001",
      customerId: "cus-1",
      status: "COMPLETED",
      paymentTerm: "FULL_100",
      vatType: "EXCLUSIVE",
      originalSubTotal: 45000,
      originalVatAmount: 3150,
      originalGrandTotal: 48150,
      defectDeductionTotal: 0,
      subTotal: 45000,
      vatAmount: 3150,
      grandTotal: 48150,
      paidAmount: 48150,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "DELIVERED",
      notes: "สั่งซื้ออุปกรณ์เปิดเทอม 1/2025",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2025-06-15T10:00:00+07:00",
      items: [
        {
          id: "soi-2025-1a",
          salesOrderId: "so-2025-1",
          productId: "prd-3",
          unitPrice: 650,
          orderedQty: 40,
          inTransitQty: 0,
          deliveredQty: 40,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2025-1b",
          salesOrderId: "so-2025-1",
          productId: "prd-1",
          unitPrice: 145,
          orderedQty: 100,
          inTransitQty: 0,
          deliveredQty: 100,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2025-1c",
          salesOrderId: "so-2025-1",
          productId: "prd-4",
          unitPrice: 450,
          orderedQty: 10,
          inTransitQty: 0,
          deliveredQty: 10,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [
        {
          id: "inv-2025-1",
          invoiceNo: "INV-202506-0001",
          receiptNo: "RC-202506-0001",
          salesOrderId: "so-2025-1",
          type: "FULL_100",
          subTotal: 45000,
          vatAmount: 3150,
          defectDeductionAmount: 0,
          grandTotal: 48150,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20250616-9981",
          paidAt: "2025-06-16T14:20:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          createdAt: "2025-06-15T10:30:00+07:00",
        },
      ],
    },
    {
      id: "so-2025-2",
      quotationNo: "QT-202511-0002",
      orderNo: "SO-202511-0002",
      customerId: "cus-2",
      status: "COMPLETED",
      paymentTerm: "SPLIT_50_50",
      vatType: "EXCLUSIVE",
      originalSubTotal: 32500,
      originalVatAmount: 2275,
      originalGrandTotal: 34775,
      defectDeductionTotal: 0,
      subTotal: 32500,
      vatAmount: 2275,
      grandTotal: 34775,
      paidAmount: 34775,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "DELIVERED",
      notes: "สั่งซื้อกระดาษและแฟ้มสำนักงานประจำไตรมาส 4/2025",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2025-11-10T11:00:00+07:00",
      items: [
        {
          id: "soi-2025-2a",
          salesOrderId: "so-2025-2",
          productId: "prd-3",
          unitPrice: 650,
          orderedQty: 50,
          inTransitQty: 0,
          deliveredQty: 50,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [
        {
          id: "inv-2025-2a",
          invoiceNo: "INV-202511-0001",
          receiptNo: "RC-202511-0001",
          salesOrderId: "so-2025-2",
          type: "DEPOSIT_50",
          subTotal: 16250,
          vatAmount: 1137.5,
          defectDeductionAmount: 0,
          grandTotal: 17387.5,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20251110-1120",
          paidAt: "2025-11-10T15:00:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          createdAt: "2025-11-10T11:15:00+07:00",
        },
        {
          id: "inv-2025-2b",
          invoiceNo: "INV-202511-0002",
          receiptNo: "RC-202511-0002",
          salesOrderId: "so-2025-2",
          type: "FINAL_50",
          subTotal: 16250,
          vatAmount: 1137.5,
          defectDeductionAmount: 0,
          grandTotal: 17387.5,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20251114-5521",
          paidAt: "2025-11-14T16:30:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          createdAt: "2025-11-13T17:00:00+07:00",
        },
      ],
    },
    // ปี 2026 เดือน ต.ค. (เสร็จสมบูรณ์ มีหักลดหนี้ของชำรุดหน้างาน)
    {
      id: "so-2026-1",
      quotationNo: "QT-202610-0001",
      orderNo: "SO-202610-0001",
      customerId: "cus-1",
      status: "COMPLETED",
      paymentTerm: "SPLIT_50_50",
      vatType: "EXCLUSIVE",
      originalSubTotal: 29700,
      originalVatAmount: 2079,
      originalGrandTotal: 31779,
      defectDeductionTotal: 2600,
      subTotal: 27100,
      vatAmount: 1897,
      grandTotal: 28997,
      paidAmount: 28997,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "DELIVERED",
      notes: "แบ่งชำระ 50/50 มีหักลดหนี้กระดาษชำรุดหน้างาน 4 แพ็กในงวดสุดท้าย",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2026-10-12T09:15:00+07:00",
      items: [
        {
          id: "soi-2026-1a",
          salesOrderId: "so-2026-1",
          productId: "prd-3",
          unitPrice: 650,
          orderedQty: 30,
          inTransitQty: 0,
          deliveredQty: 26,
          cancelledDefectQty: 4,
        },
        {
          id: "soi-2026-1b",
          salesOrderId: "so-2026-1",
          productId: "prd-5",
          unitPrice: 510,
          orderedQty: 20,
          inTransitQty: 0,
          deliveredQty: 20,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [
        {
          id: "inv-2026-1a",
          invoiceNo: "INV-202610-0001",
          receiptNo: "RC-202610-0001",
          salesOrderId: "so-2026-1",
          type: "DEPOSIT_50",
          subTotal: 14850,
          vatAmount: 1039.5,
          defectDeductionAmount: 0,
          grandTotal: 15889.5,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20261012-7741",
          paidAt: "2026-10-12T13:30:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          notes: "รับชำระเงินมัดจำงวดที่ 1 (50%)",
          createdAt: "2026-10-12T09:30:00+07:00",
        },
        {
          id: "inv-2026-1b",
          invoiceNo: "INV-202610-0002",
          receiptNo: "RC-202610-0002",
          salesOrderId: "so-2026-1",
          type: "FINAL_50",
          subTotal: 12250,
          vatAmount: 857.5,
          defectDeductionAmount: 2600,
          grandTotal: 13107.5,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20261018-3390",
          paidAt: "2026-10-18T11:20:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          notes: "วางบิลงวดสุดท้าย 50% (ปรับลดหนี้สินค้าชำรุดหน้างาน 4 แพ็ก มูลค่า 2,600 บาท ก่อน VAT)",
          createdAt: "2026-10-16T16:00:00+07:00",
        },
      ],
    },
    // ปี 2026 เดือน พ.ย. (กำลังทยอยส่ง Partial Delivery)
    {
      id: "so-2026-2",
      quotationNo: "QT-202611-0001",
      orderNo: "SO-202611-0001",
      customerId: "cus-2",
      status: "PARTIAL_DELIVERED",
      paymentTerm: "SPLIT_50_50",
      vatType: "EXCLUSIVE",
      originalSubTotal: 36550,
      originalVatAmount: 2558.5,
      originalGrandTotal: 39108.5,
      defectDeductionTotal: 0,
      subTotal: 36550,
      vatAmount: 2558.5,
      grandTotal: 39108.5,
      paidAmount: 19554.25,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "PARTIAL",
      notes: "ลูกค้าชำระมัดจำ 50% แล้ว ทยอยส่งของล็อตแรกสำเร็จ อยู่ระหว่างจัดส่งล็อต 2 และมีรายการสมุดปกอ่อนค้างส่ง",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2026-11-05T10:20:00+07:00",
      items: [
        {
          id: "soi-2026-2a",
          salesOrderId: "so-2026-2",
          productId: "prd-1",
          unitPrice: 145,
          orderedQty: 40,
          inTransitQty: 20,
          deliveredQty: 20,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2026-2b",
          salesOrderId: "so-2026-2",
          productId: "prd-3",
          unitPrice: 650,
          orderedQty: 30,
          inTransitQty: 15,
          deliveredQty: 15,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2026-2c",
          salesOrderId: "so-2026-2",
          productId: "prd-4",
          unitPrice: 450,
          orderedQty: 25,
          inTransitQty: 0,
          deliveredQty: 0,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [
        {
          id: "inv-2026-2a",
          invoiceNo: "INV-202611-0001",
          receiptNo: "RC-202611-0001",
          salesOrderId: "so-2026-2",
          type: "DEPOSIT_50",
          subTotal: 18275,
          vatAmount: 1279.25,
          defectDeductionAmount: 0,
          grandTotal: 19554.25,
          status: "PAID",
          paymentMethod: "TRANSFER",
          paymentReference: "KBANK-20261105-8821",
          paidAt: "2026-11-05T14:10:00+07:00",
          paidBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
          notes: "รับเงินมัดจำ 50% งวดที่ 1 เรียบร้อยแล้ว",
          createdAt: "2026-11-05T10:30:00+07:00",
        },
      ],
    },
    // ปี 2026 เดือน พ.ย. บิลรวม VAT รอชำระเงิน
    {
      id: "so-2026-3",
      quotationNo: "QT-202611-0002",
      orderNo: "SO-202611-0002",
      customerId: "cus-3",
      status: "CONFIRMED",
      paymentTerm: "FULL_100",
      vatType: "INCLUSIVE",
      originalSubTotal: sub3,
      originalVatAmount: vat3,
      originalGrandTotal: grand3,
      defectDeductionTotal: 0,
      subTotal: sub3,
      vatAmount: vat3,
      grandTotal: grand3,
      paidAmount: 0,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "PENDING",
      notes: "บิลแบบรวม VAT 7% ชำระเต็ม 100% รอรับชำระเงินจากลูกค้า",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2026-11-14T13:45:00+07:00",
      items: [
        {
          id: "soi-2026-3a",
          salesOrderId: "so-2026-3",
          productId: "prd-2",
          unitPrice: 390,
          orderedQty: 10,
          inTransitQty: 0,
          deliveredQty: 0,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2026-3b",
          salesOrderId: "so-2026-3",
          productId: "prd-7",
          unitPrice: 420,
          orderedQty: 15,
          inTransitQty: 0,
          deliveredQty: 0,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [
        {
          id: "inv-2026-3a",
          invoiceNo: "INV-202611-0002",
          salesOrderId: "so-2026-3",
          type: "FULL_100",
          subTotal: sub3,
          vatAmount: vat3,
          defectDeductionAmount: 0,
          grandTotal: grand3,
          status: "UNPAID",
          dueDate: "2026-11-25T00:00:00+07:00",
          notes: "ชำระเต็มจำนวน 100% (ราคาสินค้าคิดแบบรวม VAT 7% แล้ว)",
          createdAt: "2026-11-14T14:00:00+07:00",
        },
      ],
    },
    // ตัวอย่างใบเสนอราคา (รอยืนยัน / ทดสอบกดยืนยันหรือยกเลิกใบเสนอราคาได้)
    {
      id: "so-2026-4",
      quotationNo: "QT-202611-0003",
      orderNo: "SO-202611-0003",
      customerId: "cus-4",
      status: "QUOTATION",
      paymentTerm: "SPLIT_50_50",
      vatType: "EXCLUSIVE",
      originalSubTotal: 15750,
      originalVatAmount: 1102.5,
      originalGrandTotal: 16852.5,
      defectDeductionTotal: 0,
      subTotal: 15750,
      vatAmount: 1102.5,
      grandTotal: 16852.5,
      paidAmount: 0,
      refundDueAmount: 0,
      refundCompleted: false,
      deliveryStatus: "PENDING",
      notes: "ใบเสนอราคาอุปกรณ์สำนักงานประจำภาคเรียน รอลูกค้าพิจารณาอนุมัติ",
      createdBy: "คุณพิมพ์ชนก (ฝ่ายขาย)",
      createdAt: "2026-11-20T10:15:00+07:00",
      items: [
        {
          id: "soi-2026-4a",
          salesOrderId: "so-2026-4",
          productId: "prd-6",
          unitPrice: 135,
          orderedQty: 50,
          inTransitQty: 0,
          deliveredQty: 0,
          cancelledDefectQty: 0,
        },
        {
          id: "soi-2026-4b",
          salesOrderId: "so-2026-4",
          productId: "prd-4",
          unitPrice: 450,
          orderedQty: 20,
          inTransitQty: 0,
          deliveredQty: 0,
          cancelledDefectQty: 0,
        },
      ],
      invoices: [],
    },
  ];

  const deliveryOrders: MockDeliveryOrder[] = [
    {
      id: "do-1",
      deliveryNo: "DO-202610-0001",
      salesOrderId: "so-2026-1",
      status: "COMPLETED",
      driverName: "นายวีระพล ขับดี",
      vehicleNo: "1ฒข-4589 กทม.",
      deliveryAddress: customers[0].address,
      notes: "ส่งมอบเรียบร้อย พบกระดาษ A4 ลังบุบฉีกขาด 4 แพ็ก ลูกค้าขอหักลดหนี้งวดสุดท้าย",
      dispatchedBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      dispatchedAt: "2026-10-15T08:30:00+07:00",
      completedBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      completedAt: "2026-10-15T15:40:00+07:00",
      createdAt: "2026-10-15T08:30:00+07:00",
      items: [
        {
          id: "doi-1a",
          deliveryOrderId: "do-1",
          salesOrderItemId: "soi-2026-1a",
          productId: "prd-3",
          shippedQty: 30,
          acceptedQty: 26,
          defectQty: 4,
          defectResolution: "DEDUCT_BILL",
          defectReason: "มุมลังกระดาษเปียกชื้นและฉีกขาดระหว่างขนส่ง 4 แพ็ก",
        },
        {
          id: "doi-1b",
          deliveryOrderId: "do-1",
          salesOrderItemId: "soi-2026-1b",
          productId: "prd-5",
          shippedQty: 20,
          acceptedQty: 20,
          defectQty: 0,
          defectResolution: "NONE",
        },
      ],
    },
    {
      id: "do-2",
      deliveryNo: "DO-202611-0001",
      salesOrderId: "so-2026-2",
      status: "COMPLETED",
      driverName: "นายวีระพล ขับดี",
      vehicleNo: "1ฒข-4589 กทม.",
      deliveryAddress: customers[1].address,
      notes: "ทยอยส่งของรอบที่ 1 (บางส่วน)",
      dispatchedBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      dispatchedAt: "2026-11-07T09:00:00+07:00",
      completedBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      completedAt: "2026-11-07T14:30:00+07:00",
      createdAt: "2026-11-07T09:00:00+07:00",
      items: [
        {
          id: "doi-2a",
          deliveryOrderId: "do-2",
          salesOrderItemId: "soi-2026-2a",
          productId: "prd-1",
          shippedQty: 20,
          acceptedQty: 20,
          defectQty: 0,
          defectResolution: "NONE",
        },
        {
          id: "doi-2b",
          deliveryOrderId: "do-2",
          salesOrderItemId: "soi-2026-2b",
          productId: "prd-3",
          shippedQty: 15,
          acceptedQty: 15,
          defectQty: 0,
          defectResolution: "NONE",
        },
      ],
    },
    {
      id: "do-3",
      deliveryNo: "DO-202611-0002",
      salesOrderId: "so-2026-2",
      status: "IN_TRANSIT",
      driverName: "นายพงษ์ศักดิ์ รวดเร็ว",
      vehicleNo: "3กณ-9912 กทม.",
      deliveryAddress: customers[1].address,
      notes: "จัดส่งรอบที่ 2 (รอตรวจรับสินค้าหน้างาน)",
      dispatchedBy: "คุณสมชาย (ฝ่ายจัดส่ง)",
      dispatchedAt: "2026-11-15T09:30:00+07:00",
      createdAt: "2026-11-15T09:30:00+07:00",
      items: [
        {
          id: "doi-3a",
          deliveryOrderId: "do-3",
          salesOrderItemId: "soi-2026-2a",
          productId: "prd-1",
          shippedQty: 20,
          acceptedQty: 20,
          defectQty: 0,
          defectResolution: "NONE",
        },
        {
          id: "doi-3b",
          deliveryOrderId: "do-3",
          salesOrderItemId: "soi-2026-2b",
          productId: "prd-3",
          shippedQty: 15,
          acceptedQty: 15,
          defectQty: 0,
          defectResolution: "NONE",
        },
      ],
    },
  ];

  return {
    company,
    users,
    customers,
    products,
    stockMovements,
    salesOrders,
    deliveryOrders,
  };
}

function loadDB(): MockDatabase {
  if (typeof window === "undefined") {
    return createInitialMockData();
  }
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const init = createInitialMockData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
    return init;
  }
  try {
    return JSON.parse(raw) as MockDatabase;
  } catch {
    const init = createInitialMockData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
    return init;
  }
}

function saveDB(db: MockDatabase): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }
}

export function resetMockDatabase(): void {
  const init = createInitialMockData();
  saveDB(init);
}

function generateDocNumber(
  db: MockDatabase,
  prefix: "QT" | "SO" | "INV" | "RC" | "DO" | "GR"
): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const basePrefix = `${prefix}-${ym}-`;

  let count = 0;
  if (prefix === "QT") {
    count = db.salesOrders.filter((o) => o.quotationNo.startsWith(basePrefix)).length;
  } else if (prefix === "SO") {
    count = db.salesOrders.filter((o) => o.orderNo.startsWith(basePrefix)).length;
  } else if (prefix === "INV") {
    const allInvs = db.salesOrders.flatMap((o) => o.invoices);
    count = allInvs.filter((i) => i.invoiceNo.startsWith(basePrefix)).length;
  } else if (prefix === "RC") {
    const allInvs = db.salesOrders.flatMap((o) => o.invoices);
    count = allInvs.filter((i) => i.receiptNo?.startsWith(basePrefix)).length;
  } else if (prefix === "DO") {
    count = db.deliveryOrders.filter((d) => d.deliveryNo.startsWith(basePrefix)).length;
  } else if (prefix === "GR") {
    count = db.stockMovements.filter((m) => m.referenceNo?.startsWith(basePrefix)).length;
  }

  return `${basePrefix}${String(count + 1).padStart(4, "0")}`;
}

// Helper เพื่อจำลอง Join ตารางในฝั่งหน้าบ้าน
function hydrateSalesOrder(db: MockDatabase, so: MockSalesOrder) {
  const customer = db.customers.find((c) => c.id === so.customerId) || null;
  const items = so.items.map((it) => ({
    ...it,
    product: db.products.find((p) => p.id === it.productId) || null,
  }));
  const deliveryOrders = db.deliveryOrders
    .filter((d) => d.salesOrderId === so.id)
    .map((d) => ({
      ...d,
      items: d.items.map((dit) => ({
        ...dit,
        product: db.products.find((p) => p.id === dit.productId) || null,
      })),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    ...so,
    customer,
    items,
    invoices: [...so.invoices].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    deliveryOrders,
  };
}

// ==================== 1. AUTH ====================
export function mockAuthenticate(
  emailOrUsername: string,
  password: string,
  role?: RoleType
): { ok: true; user: Omit<MockUser, "password"> } | { ok: false; error: string } {
  const db = loadDB();
  const identifier = emailOrUsername.trim().toLowerCase();
  if (!identifier || !password) {
    return { ok: false, error: "กรุณากรอกอีเมลและรหัสผ่าน" };
  }

  const user = db.users.find(
    (u) =>
      u.email.trim().toLowerCase() === identifier ||
      u.username.trim().toLowerCase() === identifier
  );

  if (!user || user.password !== password) {
    return { ok: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }

  if (role && user.role !== role) {
    return {
      ok: false,
      error: "บัญชีอีเมลนี้ไม่ได้อยู่ในแผนกที่เลือก กรุณาเลือกแผนกให้ตรงกับสิทธิ์ของคุณ",
    };
  }

  if (!user.active) {
    return {
      ok: false,
      error: "บัญชีผู้ใช้งานนี้ถูกระงับการใช้งาน กรุณาติดต่อเจ้าของกิจการ",
    };
  }

  const { password: _, ...safeUser } = user;
  return { ok: true, user: safeUser };
}

// ==================== 2. USERS (RBAC) ====================
export function mockGetUsers(): MockUser[] {
  const db = loadDB();
  return [...db.users];
}

export function mockCreateUser(input: {
  username: string;
  password?: string;
  name: string;
  email: string;
  role: RoleType;
}): { ok: true; user: MockUser } | { ok: false; error: string } {
  const db = loadDB();
  const cleanUser = input.username.trim().toLowerCase();
  const cleanEmail = input.email.trim().toLowerCase();

  if (!cleanUser || !input.name.trim() || !cleanEmail) {
    return { ok: false, error: "กรุณากรอก Username, ชื่อ-นามสกุล และอีเมลให้ครบถ้วน" };
  }

  if (
    db.users.some(
      (u) =>
        u.username.toLowerCase() === cleanUser ||
        (cleanEmail && u.email.toLowerCase() === cleanEmail)
    )
  ) {
    return { ok: false, error: "Username หรืออีเมลนี้มีอยู่ในระบบแล้ว" };
  }

  const newUser: MockUser = {
    id: uid("usr"),
    username: cleanUser,
    password: input.password?.trim() || "password123",
    name: input.name.trim(),
    email: cleanEmail,
    role: input.role,
    active: true,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDB(db);
  return { ok: true, user: newUser };
}

export function mockUpdateUserRole(userId: string, role: RoleType): void {
  const db = loadDB();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    db.users[idx].role = role;
    saveDB(db);
  }
}

export function mockUpdateUser(input: {
  userId: string;
  username: string;
  name: string;
  email: string;
  role: RoleType;
  password?: string;
  active?: boolean;
}): { ok: true; user: MockUser } | { ok: false; error: string } {
  const db = loadDB();
  const idx = db.users.findIndex((u) => u.id === input.userId);
  if (idx === -1) return { ok: false, error: "ไม่พบบัญชีผู้ใช้งาน" };

  const cleanUser = input.username.trim().toLowerCase();
  const cleanEmail = input.email.trim().toLowerCase();

  const dup = db.users.find(
    (u) =>
      u.id !== input.userId &&
      (u.username.toLowerCase() === cleanUser ||
        (cleanEmail && u.email.toLowerCase() === cleanEmail))
  );
  if (dup) {
    return { ok: false, error: "Username หรืออีเมลนี้ซ้ำกับผู้ใช้งานอื่นในระบบ" };
  }

  db.users[idx] = {
    ...db.users[idx],
    username: cleanUser,
    name: input.name.trim(),
    email: cleanEmail,
    role: input.role,
    ...(input.password && input.password.trim()
      ? { password: input.password.trim() }
      : {}),
    ...(input.active !== undefined ? { active: input.active } : {}),
  };

  saveDB(db);
  return { ok: true, user: db.users[idx] };
}

// ==================== 3. COMPANY SETTINGS ====================
export function mockGetCompanySetting(): MockCompanySetting {
  return loadDB().company;
}

export function mockUpdateCompanySetting(
  data: Omit<MockCompanySetting, "id">
): MockCompanySetting {
  const db = loadDB();
  db.company = { id: "default", ...data };
  saveDB(db);
  return db.company;
}

// ==================== 4. CUSTOMERS ====================
export function mockGetCustomers() {
  const db = loadDB();
  return db.customers
    .map((c) => ({
      ...c,
      salesOrders: db.salesOrders
        .filter((o) => o.customerId === c.id)
        .map((o) => ({
          id: o.id,
          orderNo: o.orderNo,
          grandTotal: o.grandTotal,
          paidAmount: o.paidAmount,
          status: o.status,
        })),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function mockCreateCustomer(input: {
  name: string;
  taxId?: string;
  address: string;
  phone: string;
  email?: string;
  contactPerson?: string;
  vatType: VatType;
}): { ok: true; customer: MockCustomer } | { ok: false; error: string } {
  const db = loadDB();
  if (!input.name.trim() || !input.address.trim() || !input.phone.trim()) {
    return { ok: false, error: "กรุณากรอกชื่อลูกค้า ที่อยู่ และเบอร์โทรศัพท์" };
  }

  const code = `CUS-${String(db.customers.length + 1).padStart(4, "0")}`;
  const newCustomer: MockCustomer = {
    id: uid("cus"),
    code,
    name: input.name.trim(),
    taxId: input.taxId?.trim() || "",
    address: input.address.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || "",
    contactPerson: input.contactPerson?.trim() || "",
    vatType: input.vatType || "EXCLUSIVE",
    createdAt: new Date().toISOString(),
  };

  db.customers.push(newCustomer);
  saveDB(db);
  return { ok: true, customer: newCustomer };
}

export function mockUpdateCustomer(input: {
  id: string;
  name: string;
  taxId?: string;
  address: string;
  phone: string;
  email?: string;
  contactPerson?: string;
  vatType: VatType;
}): { ok: true; customer: MockCustomer } | { ok: false; error: string } {
  const db = loadDB();
  const idx = db.customers.findIndex((c) => c.id === input.id);
  if (idx === -1) return { ok: false, error: "ไม่พบข้อมูลลูกค้า" };
  if (!input.name.trim() || !input.address.trim() || !input.phone.trim()) {
    return { ok: false, error: "กรุณากรอกชื่อลูกค้า ที่อยู่ และเบอร์โทรศัพท์ให้ครบถ้วน" };
  }

  db.customers[idx] = {
    ...db.customers[idx],
    name: input.name.trim(),
    taxId: input.taxId?.trim() || "",
    address: input.address.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || "",
    contactPerson: input.contactPerson?.trim() || "",
    vatType: input.vatType || "EXCLUSIVE",
  };

  saveDB(db);
  return { ok: true, customer: db.customers[idx] };
}

// ==================== 5. INVENTORY (PRODUCTS & MOVEMENTS) ====================
export function mockGetInventory() {
  const db = loadDB();
  const products = [...db.products].sort((a, b) => a.sku.localeCompare(b.sku));
  const movements = [...db.stockMovements]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((m) => ({
      ...m,
      product: db.products.find((p) => p.id === m.productId) || null,
    }));

  return { products, movements };
}

export function mockCreateProduct(input: {
  sku: string;
  name: string;
  category: string;
  packDescription: string;
  costPerPack: number;
  pricePerPack: number;
  minStockLevel: number;
  initialStock: number;
  createdBy: string;
}): { ok: true; product: MockProduct } | { ok: false; error: string } {
  const db = loadDB();
  const cleanSku = input.sku.trim().toUpperCase();
  if (db.products.some((p) => p.sku.toUpperCase() === cleanSku)) {
    return { ok: false, error: `รหัสสินค้า ${cleanSku} มีอยู่ในคลังแล้ว` };
  }

  const initialQty = Math.max(0, Number(input.initialStock || 0));
  const newProd: MockProduct = {
    id: uid("prd"),
    sku: cleanSku,
    name: input.name.trim(),
    category: input.category.trim(),
    packDescription: input.packDescription.trim(),
    unit: "แพ็ก",
    costPerPack: Number(input.costPerPack),
    pricePerPack: Number(input.pricePerPack),
    minStockLevel: Number(input.minStockLevel || 10),
    stockOnHand: initialQty,
    stockReserved: 0,
    stockDamaged: 0,
    createdAt: new Date().toISOString(),
  };

  db.products.push(newProd);

  if (initialQty > 0) {
    const refNo = generateDocNumber(db, "GR");
    db.stockMovements.push({
      id: uid("mv"),
      productId: newProd.id,
      type: "STOCK_IN",
      quantity: initialQty,
      balanceAfter: initialQty,
      referenceNo: refNo,
      note: "รับสต็อกตั้งต้นเมื่อเพิ่มรายการสินค้าใหม่",
      createdBy: input.createdBy || "ฝ่ายคลังสต็อก",
      createdAt: new Date().toISOString(),
    });
  }

  saveDB(db);
  return { ok: true, product: newProd };
}

export function mockReceiveStock(input: {
  productId: string;
  quantity: number;
  referenceNo?: string;
  note?: string;
  createdBy: string;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const qty = Number(input.quantity);
  if (qty <= 0) return { ok: false, error: "กรุณาระบุจำนวนแพ็กให้มากกว่า 0" };

  const idx = db.products.findIndex((p) => p.id === input.productId);
  if (idx === -1) return { ok: false, error: "ไม่พบรายการสินค้า" };

  const newBalance = db.products[idx].stockOnHand + qty;
  db.products[idx].stockOnHand = newBalance;

  const ref = input.referenceNo?.trim() || generateDocNumber(db, "GR");
  db.stockMovements.push({
    id: uid("mv"),
    productId: input.productId,
    type: "STOCK_IN",
    quantity: qty,
    balanceAfter: newBalance,
    referenceNo: ref,
    note: input.note?.trim() || `รับสินค้าเข้าคลังเพิ่ม ${qty} แพ็ก`,
    createdBy: input.createdBy || "ฝ่ายคลังสต็อก",
    createdAt: new Date().toISOString(),
  });

  saveDB(db);
  return { ok: true };
}

export function mockAdjustStock(input: {
  productId: string;
  newStockOnHand: number;
  note: string;
  createdBy: string;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const idx = db.products.findIndex((p) => p.id === input.productId);
  if (idx === -1) return { ok: false, error: "ไม่พบรายการสินค้า" };

  const prod = db.products[idx];
  const target = Number(input.newStockOnHand);
  if (target < prod.stockReserved) {
    return {
      ok: false,
      error: `ไม่สามารถปรับลดสต็อกให้ต่ำกว่ายอดที่จองรอจัดส่ง (${prod.stockReserved} แพ็ก) ได้`,
    };
  }

  const diff = target - prod.stockOnHand;
  prod.stockOnHand = target;

  db.stockMovements.push({
    id: uid("mv"),
    productId: prod.id,
    type: "ADJUSTMENT",
    quantity: diff,
    balanceAfter: target,
    referenceNo: "ADJ-" + Date.now().toString().slice(-6),
    note: input.note.trim() || "ตรวจนับและปรับปรุงยอดสต็อกคงคลัง",
    createdBy: input.createdBy || "ฝ่ายคลังสต็อก",
    createdAt: new Date().toISOString(),
  });

  saveDB(db);
  return { ok: true };
}

export function mockClearDamaged(input: {
  productId: string;
  createdBy: string;
}): void {
  const db = loadDB();
  const idx = db.products.findIndex((p) => p.id === input.productId);
  if (idx === -1) return;
  const prod = db.products[idx];
  if (prod.stockDamaged <= 0) return;

  const cleared = prod.stockDamaged;
  prod.stockDamaged = 0;

  db.stockMovements.push({
    id: uid("mv"),
    productId: prod.id,
    type: "DAMAGED_DISPOSE",
    quantity: 0,
    balanceAfter: prod.stockOnHand,
    referenceNo: "DMG-" + Date.now().toString().slice(-6),
    note: `ส่งคืน/เคลียร์สินค้าชำรุด ${cleared} แพ็ก ออกจากคลังของเสีย`,
    createdBy: input.createdBy || "ฝ่ายคลังสต็อก",
    createdAt: new Date().toISOString(),
  });

  saveDB(db);
}

// ==================== 6. SALES & INVOICES ====================
export function mockGetSalesData() {
  const db = loadDB();
  const orders = [...db.salesOrders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((o) => hydrateSalesOrder(db, o));
  const customers = [...db.customers].sort((a, b) => a.code.localeCompare(b.code));
  const products = [...db.products].sort((a, b) => a.sku.localeCompare(b.sku));

  return { orders, customers, products, company: db.company };
}

export function mockCreateSalesOrder(input: {
  customerId: string;
  paymentTerm: "FULL_100" | "SPLIT_50_50";
  vatType?: VatType;
  items: Array<{ productId: string; orderedQty: number; unitPrice: number }>;
  confirmImmediately: boolean;
  notes: string;
  createdBy: string;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const customer = db.customers.find((c) => c.id === input.customerId);
  if (!customer || !input.items.length) {
    return {
      ok: false,
      error: "กรุณาเลือกลูกค้าและเพิ่มรายการสินค้าอย่างน้อย 1 รายการ",
    };
  }

  const effectiveVatType: VatType = customer.vatType || input.vatType || "EXCLUSIVE";
  const rawLineTotal = input.items.reduce(
    (s, it) => s + Number(it.orderedQty) * Number(it.unitPrice),
    0
  );
  const { subTotal, vatAmount, grandTotal } = calculateVatBreakdown(
    rawLineTotal,
    effectiveVatType
  );

  const quotationNo = generateDocNumber(db, "QT");
  const orderNo = generateDocNumber(db, "SO");
  const orderId = uid("so");
  const nowIso = new Date().toISOString();

  const invoices: MockInvoice[] = [];
  if (input.confirmImmediately) {
    const invNo = generateDocNumber(db, "INV");
    if (input.paymentTerm === "SPLIT_50_50") {
      invoices.push({
        id: uid("inv"),
        invoiceNo: invNo,
        salesOrderId: orderId,
        type: "DEPOSIT_50",
        subTotal: Math.round(subTotal * 0.5 * 100) / 100,
        vatAmount: Math.round(vatAmount * 0.5 * 100) / 100,
        defectDeductionAmount: 0,
        grandTotal: Math.round(grandTotal * 0.5 * 100) / 100,
        status: "UNPAID",
        notes: "ใบแจ้งหนี้เงินมัดจำงวดที่ 1 (50% ของยอดสั่งซื้อ)",
        createdAt: nowIso,
      });
    } else {
      invoices.push({
        id: uid("inv"),
        invoiceNo: invNo,
        salesOrderId: orderId,
        type: "FULL_100",
        subTotal,
        vatAmount,
        defectDeductionAmount: 0,
        grandTotal,
        status: "UNPAID",
        notes: "ใบแจ้งหนี้ชำระเต็มจำนวน 100%",
        createdAt: nowIso,
      });
    }
  }

  const newOrder: MockSalesOrder = {
    id: orderId,
    quotationNo,
    orderNo,
    customerId: customer.id,
    status: input.confirmImmediately ? "CONFIRMED" : "QUOTATION",
    paymentTerm: input.paymentTerm,
    vatType: effectiveVatType,
    originalSubTotal: subTotal,
    originalVatAmount: vatAmount,
    originalGrandTotal: grandTotal,
    defectDeductionTotal: 0,
    subTotal,
    vatAmount,
    grandTotal,
    paidAmount: 0,
    refundDueAmount: 0,
    refundCompleted: false,
    deliveryStatus: "PENDING",
    notes: input.notes || "",
    createdBy: input.createdBy || "ฝ่ายขาย",
    createdAt: nowIso,
    items: input.items.map((it) => ({
      id: uid("soi"),
      salesOrderId: orderId,
      productId: it.productId,
      orderedQty: Number(it.orderedQty),
      unitPrice: Number(it.unitPrice),
      inTransitQty: 0,
      deliveredQty: 0,
      cancelledDefectQty: 0,
    })),
    invoices,
  };

  db.salesOrders.push(newOrder);
  saveDB(db);
  return { ok: true };
}

export function mockConfirmQuotation(
  orderId: string
): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const order = db.salesOrders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "ไม่พบรายการใบเสนอราคา" };
  if (order.status !== "QUOTATION") {
    return { ok: false, error: "รายการนี้ถูกดำเนินการไปแล้ว" };
  }

  order.status = "CONFIRMED";
  const invNo = generateDocNumber(db, "INV");
  const nowIso = new Date().toISOString();

  if (order.paymentTerm === "SPLIT_50_50") {
    order.invoices.push({
      id: uid("inv"),
      invoiceNo: invNo,
      salesOrderId: order.id,
      type: "DEPOSIT_50",
      subTotal: Math.round(order.subTotal * 0.5 * 100) / 100,
      vatAmount: Math.round(order.vatAmount * 0.5 * 100) / 100,
      defectDeductionAmount: 0,
      grandTotal: Math.round(order.grandTotal * 0.5 * 100) / 100,
      status: "UNPAID",
      notes: "ใบแจ้งหนี้เงินมัดจำงวดที่ 1 (50% ของยอดสั่งซื้อ)",
      createdAt: nowIso,
    });
  } else {
    order.invoices.push({
      id: uid("inv"),
      invoiceNo: invNo,
      salesOrderId: order.id,
      type: "FULL_100",
      subTotal: order.subTotal,
      vatAmount: order.vatAmount,
      defectDeductionAmount: 0,
      grandTotal: order.grandTotal,
      status: "UNPAID",
      notes: "ใบแจ้งหนี้ชำระเต็มจำนวน 100%",
      createdAt: nowIso,
    });
  }

  saveDB(db);
  return { ok: true };
}

export function mockCancelQuotation(
  orderId: string,
  reason = "ลูกค้าไม่สนใจ"
): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const order = db.salesOrders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "ไม่พบใบเสนอราคา" };
  if (order.status !== "QUOTATION") {
    return {
      ok: false,
      error: "สามารถยกเลิกได้เฉพาะรายการที่ยังเป็นใบเสนอราคาเท่านั้น",
    };
  }

  order.status = "CANCELLED";
  order.notes = order.notes
    ? `${order.notes} (ยกเลิกใบเสนอราคา: ${reason})`
    : `ยกเลิกใบเสนอราคา: ${reason}`;

  saveDB(db);
  return { ok: true };
}

export function mockPayInvoice(input: {
  orderId: string;
  invoiceId: string;
  paymentMethod: string;
  paymentReference: string;
  paidBy: string;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const order = db.salesOrders.find((o) => o.id === input.orderId);
  if (!order) return { ok: false, error: "ไม่พบคำสั่งขาย" };

  const inv = order.invoices.find((i) => i.id === input.invoiceId);
  if (!inv) return { ok: false, error: "ไม่พบใบแจ้งหนี้" };
  if (inv.status === "PAID") return { ok: false, error: "ใบแจ้งหนี้นี้ชำระเงินแล้ว" };

  inv.status = "PAID";
  inv.receiptNo = generateDocNumber(db, "RC");
  inv.paymentMethod = input.paymentMethod || "TRANSFER";
  inv.paymentReference = input.paymentReference || "";
  inv.paidAt = new Date().toISOString();
  inv.paidBy = input.paidBy || "ฝ่ายขาย";

  const newPaidAmount =
    Math.round(
      order.invoices
        .filter((i) => i.status === "PAID")
        .reduce((s, i) => s + i.grandTotal, 0) * 100
    ) / 100;

  order.paidAmount = newPaidAmount;
  const isFullyDelivered = order.deliveryStatus === "DELIVERED";
  const isFullyPaid = newPaidAmount >= order.grandTotal - 0.05;

  if (isFullyDelivered && isFullyPaid) {
    order.status = "COMPLETED";
  } else if (order.status === "QUOTATION") {
    order.status = "CONFIRMED";
  }

  saveDB(db);
  return { ok: true };
}

export function mockCompleteRefund(orderId: string): void {
  const db = loadDB();
  const order = db.salesOrders.find((o) => o.id === orderId);
  if (order) {
    order.refundCompleted = true;
    saveDB(db);
  }
}

// ==================== 7. DELIVERY & DEFECT HANDLING ====================
export function mockGetDeliveryData() {
  const db = loadDB();
  const deliveryOrders = [...db.deliveryOrders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((d) => {
      const so = db.salesOrders.find((o) => o.id === d.salesOrderId);
      const customer = so
        ? db.customers.find((c) => c.id === so.customerId) || null
        : null;
      return {
        ...d,
        salesOrder: so ? { ...so, customer } : null,
        items: d.items.map((dit) => ({
          ...dit,
          product: db.products.find((p) => p.id === dit.productId) || null,
          salesOrderItem:
            so?.items.find((si) => si.id === dit.salesOrderItemId) || null,
        })),
      };
    });

  const salesOrders = db.salesOrders
    .filter((o) =>
      ["CONFIRMED", "PARTIAL_DELIVERED", "COMPLETED"].includes(o.status)
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((o) => hydrateSalesOrder(db, o));

  return { deliveryOrders, salesOrders };
}

export function mockCreateDeliveryOrder(input: {
  salesOrderId: string;
  driverName: string;
  vehicleNo: string;
  deliveryAddress: string;
  notes: string;
  dispatchedBy: string;
  items: Array<{ salesOrderItemId: string; productId: string; shipQty: number }>;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const validItems = input.items.filter((it) => Number(it.shipQty) > 0);
  if (!validItems.length) {
    return {
      ok: false,
      error: "กรุณาระบุจำนวนแพ็กที่ต้องการจัดส่งอย่างน้อย 1 รายการ",
    };
  }

  const so = db.salesOrders.find((o) => o.id === input.salesOrderId);
  if (!so) return { ok: false, error: "ไม่พบใบสั่งขาย" };
  const customer = db.customers.find((c) => c.id === so.customerId);

  for (const reqItem of validItems) {
    const soItem = so.items.find((i) => i.id === reqItem.salesOrderItemId);
    const prod = db.products.find((p) => p.id === reqItem.productId);
    if (!soItem || !prod) {
      return { ok: false, error: "ไม่พบรายการสินค้าในคำสั่งขาย" };
    }
    const remaining =
      soItem.orderedQty -
      soItem.deliveredQty -
      soItem.cancelledDefectQty -
      soItem.inTransitQty;
    const shipQty = Number(reqItem.shipQty);
    if (shipQty > remaining) {
      return {
        ok: false,
        error: `สินค้า "${prod.name}" มียอดค้างส่งสูงสุด ${remaining} แพ็ก`,
      };
    }
    const avail = prod.stockOnHand - prod.stockReserved;
    if (shipQty > avail) {
      return {
        ok: false,
        error: `สต็อกพร้อมส่งของ "${prod.name}" มีเพียง ${avail} แพ็ก`,
      };
    }
  }

  const doId = uid("do");
  const deliveryNo = generateDocNumber(db, "DO");
  const nowIso = new Date().toISOString();

  const newDO: MockDeliveryOrder = {
    id: doId,
    deliveryNo,
    salesOrderId: so.id,
    status: "IN_TRANSIT",
    driverName: input.driverName || "พนักงานจัดส่งประจำร้าน",
    vehicleNo: input.vehicleNo || "",
    deliveryAddress: input.deliveryAddress || customer?.address || "",
    notes: input.notes || "",
    dispatchedBy: input.dispatchedBy || "ฝ่ายจัดส่ง",
    dispatchedAt: nowIso,
    createdAt: nowIso,
    items: validItems.map((it) => ({
      id: uid("doi"),
      deliveryOrderId: doId,
      salesOrderItemId: it.salesOrderItemId,
      productId: it.productId,
      shippedQty: Number(it.shipQty),
      acceptedQty: Number(it.shipQty),
      defectQty: 0,
      defectResolution: "NONE",
    })),
  };

  for (const reqItem of validItems) {
    const shipQty = Number(reqItem.shipQty);
    const prod = db.products.find((p) => p.id === reqItem.productId)!;
    const soItem = so.items.find((i) => i.id === reqItem.salesOrderItemId)!;
    prod.stockReserved += shipQty;
    soItem.inTransitQty += shipQty;
  }

  if (so.status === "CONFIRMED") {
    so.status = "PARTIAL_DELIVERED";
    so.deliveryStatus = "PARTIAL";
  }

  db.deliveryOrders.push(newDO);
  saveDB(db);
  return { ok: true };
}

export function mockConfirmDelivery(input: {
  deliveryOrderId: string;
  completedBy: string;
  notes: string;
  items: Array<{
    deliveryOrderItemId: string;
    acceptedQty: number;
    defectQty: number;
    defectResolution: "NONE" | "REPLACE" | "DEDUCT_BILL";
    defectReason: string;
  }>;
}): { ok: true } | { ok: false; error: string } {
  const db = loadDB();
  const doDoc = db.deliveryOrders.find((d) => d.id === input.deliveryOrderId);
  if (!doDoc) return { ok: false, error: "ไม่พบใบส่งของ" };
  if (doDoc.status !== "IN_TRANSIT") {
    return { ok: false, error: "ใบส่งของนี้ถูกยืนยันไปแล้ว" };
  }

  const so = db.salesOrders.find((o) => o.id === doDoc.salesOrderId);
  if (!so) return { ok: false, error: "ไม่พบคำสั่งขายอ้างอิง" };
  const customer = db.customers.find((c) => c.id === so.customerId);

  for (const doItem of doDoc.items) {
    const inp = input.items.find((i) => i.deliveryOrderItemId === doItem.id);
    const acc = inp ? Number(inp.acceptedQty) : doItem.shippedQty;
    const def = inp ? Number(inp.defectQty) : 0;
    const prod = db.products.find((p) => p.id === doItem.productId);
    if (acc < 0 || def < 0 || acc + def !== doItem.shippedQty) {
      return {
        ok: false,
        error: `จำนวนรับจริง + ของชำรุด ของ "${prod?.name || ""}" ต้องเท่ากับ ${doItem.shippedQty} แพ็ก`,
      };
    }
  }

  const nowIso = new Date().toISOString();

  for (const doItem of doDoc.items) {
    const inp = input.items.find((i) => i.deliveryOrderItemId === doItem.id);
    const acceptedQty = inp ? Number(inp.acceptedQty) : doItem.shippedQty;
    const defectQty = inp ? Number(inp.defectQty) : 0;
    const defectResolution =
      defectQty > 0 ? inp?.defectResolution || "REPLACE" : "NONE";
    const defectReason = inp?.defectReason || "";

    doItem.acceptedQty = acceptedQty;
    doItem.defectQty = defectQty;
    doItem.defectResolution = defectResolution;
    doItem.defectReason = defectReason;

    const prod = db.products.find((p) => p.id === doItem.productId);
    if (prod) {
      const newOnHand = Math.max(0, prod.stockOnHand - doItem.shippedQty);
      const newReserved = Math.max(0, prod.stockReserved - doItem.shippedQty);
      const newDamaged = prod.stockDamaged + defectQty;

      prod.stockOnHand = newOnHand;
      prod.stockReserved = newReserved;
      prod.stockDamaged = newDamaged;

      if (acceptedQty > 0) {
        db.stockMovements.push({
          id: uid("mv"),
          productId: prod.id,
          type: "DELIVERY_OUT",
          quantity: -acceptedQty,
          balanceAfter: newOnHand + defectQty,
          referenceNo: doDoc.deliveryNo,
          note: `ส่งมอบสินค้าสำเร็จให้ ${customer?.name || "-"} (${acceptedQty} แพ็ก)`,
          createdBy: input.completedBy || "ฝ่ายจัดส่ง",
          createdAt: nowIso,
        });
      }

      if (defectQty > 0) {
        const resText =
          defectResolution === "DEDUCT_BILL"
            ? "ลูกค้าปฏิเสธรับและขอหักลดหนี้งวดสุดท้าย"
            : "ลูกค้าขอรับสินค้าใหม่ทดแทน (ตั้งค้างส่ง)";
        db.stockMovements.push({
          id: uid("mv"),
          productId: prod.id,
          type: "DEFECT_RETURN",
          quantity: -defectQty,
          balanceAfter: newOnHand,
          referenceNo: doDoc.deliveryNo,
          note: `รับคืนของชำรุดหน้างาน ${defectQty} แพ็ก ย้ายเข้าสต็อกของเสีย (${resText}${
            defectReason ? ` - ${defectReason}` : ""
          })`,
          createdBy: input.completedBy || "ฝ่ายจัดส่ง",
          createdAt: nowIso,
        });
      }
    }

    const soItem = so.items.find((si) => si.id === doItem.salesOrderItemId);
    if (soItem) {
      soItem.inTransitQty = Math.max(0, soItem.inTransitQty - doItem.shippedQty);
      soItem.deliveredQty += acceptedQty;
      if (defectResolution === "DEDUCT_BILL") {
        soItem.cancelledDefectQty += defectQty;
      }
    }
  }

  doDoc.status = "COMPLETED";
  doDoc.completedBy = input.completedBy || "ฝ่ายจัดส่ง";
  doDoc.completedAt = nowIso;
  if (input.notes !== undefined) doDoc.notes = input.notes;

  const netRawLineTotal = so.items.reduce(
    (s, it) => s + (it.orderedQty - it.cancelledDefectQty) * it.unitPrice,
    0
  );
  const defectRawTotal = so.items.reduce(
    (s, it) => s + it.cancelledDefectQty * it.unitPrice,
    0
  );

  const { subTotal, vatAmount, grandTotal } = calculateVatBreakdown(
    netRawLineTotal,
    so.vatType
  );

  const allItemsFulfilled = so.items.every(
    (it) =>
      it.orderedQty - it.deliveredQty - it.cancelledDefectQty === 0 &&
      it.inTransitQty === 0
  );

  so.defectDeductionTotal = defectRawTotal;
  so.subTotal = subTotal;
  so.vatAmount = vatAmount;
  so.grandTotal = grandTotal;
  so.deliveryStatus = allItemsFulfilled ? "DELIVERED" : "PARTIAL";
  so.refundDueAmount =
    so.paidAmount > grandTotal
      ? Math.round((so.paidAmount - grandTotal) * 100) / 100
      : 0;

  if (so.paymentTerm === "FULL_100") {
    const unpaidFull = so.invoices.find(
      (i) => i.type === "FULL_100" && i.status === "UNPAID"
    );
    if (unpaidFull) {
      unpaidFull.subTotal = subTotal;
      unpaidFull.vatAmount = vatAmount;
      unpaidFull.defectDeductionAmount = defectRawTotal;
      unpaidFull.grandTotal = grandTotal;
      if (defectRawTotal > 0) {
        unpaidFull.notes = `ปรับลดราคาเนื่องจากหักสินค้าชำรุดหน้างาน ${defectRawTotal.toLocaleString()} บาท`;
      }
    }
  }

  if (so.paymentTerm === "SPLIT_50_50" && allItemsFulfilled) {
    const depInv = so.invoices.find((i) => i.type === "DEPOSIT_50");
    const depSub = depInv
      ? depInv.subTotal
      : Math.round(so.originalSubTotal * 0.5 * 100) / 100;
    const depVat = depInv
      ? depInv.vatAmount
      : Math.round(so.originalVatAmount * 0.5 * 100) / 100;
    const depGrand = depInv
      ? depInv.grandTotal
      : Math.round(so.originalGrandTotal * 0.5 * 100) / 100;

    const finalSub = Math.max(0, Math.round((subTotal - depSub) * 100) / 100);
    const finalVat = Math.max(0, Math.round((vatAmount - depVat) * 100) / 100);
    const finalGrand = Math.max(0, Math.round((grandTotal - depGrand) * 100) / 100);

    const existingFinal = so.invoices.find((i) => i.type === "FINAL_50");
    if (!existingFinal) {
      const finalInvNo = generateDocNumber(db, "INV");
      so.invoices.push({
        id: uid("inv"),
        invoiceNo: finalInvNo,
        salesOrderId: so.id,
        type: "FINAL_50",
        subTotal: finalSub,
        vatAmount: finalVat,
        defectDeductionAmount: defectRawTotal,
        grandTotal: finalGrand,
        status: finalGrand === 0 ? "PAID" : "UNPAID",
        notes:
          defectRawTotal > 0
            ? `ใบวางบิลงวดสุดท้าย 50% (ส่งของครบแล้ว และหักลดหนี้สินค้าชำรุดหน้างานมูลค่า ${defectRawTotal.toLocaleString()} บาท)`
            : "ใบวางบิลงวดสุดท้าย 50% (ส่งมอบสินค้าครบทุกรายการแล้ว)",
        createdAt: nowIso,
      });
    } else if (existingFinal.status === "UNPAID") {
      existingFinal.subTotal = finalSub;
      existingFinal.vatAmount = finalVat;
      existingFinal.defectDeductionAmount = defectRawTotal;
      existingFinal.grandTotal = finalGrand;
    }
  }

  const isFullyPaid = so.paidAmount >= grandTotal - 0.05;
  so.status = allItemsFulfilled && isFullyPaid ? "COMPLETED" : "PARTIAL_DELIVERED";

  saveDB(db);
  return { ok: true };
}

// ==================== 8. DOCUMENTS (PDF VIEWER) ====================
export function mockGetDocumentData(type: string, id: string) {
  const db = loadDB();
  const company = db.company;

  if (type === "QUOTATION") {
    const so = db.salesOrders.find((o) => o.id === id);
    if (!so) return { error: "ไม่พบใบเสนอราคา" };
    return {
      company,
      documentType: "QUOTATION",
      order: hydrateSalesOrder(db, so),
    };
  }

  if (type === "INVOICE" || type === "RECEIPT") {
    for (const so of db.salesOrders) {
      const inv = so.invoices.find((i) => i.id === id);
      if (inv) {
        return {
          company,
          documentType: type,
          invoice: {
            ...inv,
            salesOrder: hydrateSalesOrder(db, so),
          },
        };
      }
    }
    return { error: "ไม่พบเอกสารใบแจ้งหนี้หรือใบเสร็จรับเงิน" };
  }

  if (type === "DELIVERY") {
    const doDoc = db.deliveryOrders.find((d) => d.id === id);
    if (!doDoc) return { error: "ไม่พบใบส่งของ" };
    const so = db.salesOrders.find((o) => o.id === doDoc.salesOrderId);
    const customer = so
      ? db.customers.find((c) => c.id === so.customerId) || null
      : null;
    return {
      company,
      documentType: "DELIVERY",
      deliveryOrder: {
        ...doDoc,
        salesOrder: so ? { ...so, customer } : null,
        items: doDoc.items.map((dit) => ({
          ...dit,
          product: db.products.find((p) => p.id === dit.productId) || null,
          salesOrderItem:
            so?.items.find((si) => si.id === dit.salesOrderItemId) || null,
        })),
      },
    };
  }

  return { error: "ไม่รองรับประเภทเอกสารนี้" };
}

// ==================== 9. EXECUTIVE DASHBOARD ====================
export function mockGetDashboardData() {
  const db = loadDB();
  const now = new Date();
  const currentYear = now.getFullYear(); // 2026
  const currentMonthIdx = now.getMonth(); // เช่น พ.ย. = 10
  const prevYear = currentYear - 1; // 2025

  const validOrders = db.salesOrders
    .filter((o) => o.status !== "CANCELLED" && o.status !== "QUOTATION")
    .map((o) => hydrateSalesOrder(db, o));

  const currentYearOrders = validOrders.filter(
    (o) => new Date(o.createdAt).getFullYear() === currentYear
  );
  const prevYearOrders = validOrders.filter(
    (o) => new Date(o.createdAt).getFullYear() === prevYear
  );

  // ยอดขายต่อเดือน (เดือนปัจจุบัน)
  const currentMonthOrders = currentYearOrders.filter(
    (o) => new Date(o.createdAt).getMonth() === currentMonthIdx
  );
  const totalSalesCurrentMonthTHB =
    Math.round(
      currentMonthOrders.reduce((sum, o) => sum + o.grandTotal, 0) * 100
    ) / 100;

  // ยอดขายต่อปี (ปีปัจจุบัน & ปีก่อนหน้า)
  const totalSalesCurrentYearTHB =
    Math.round(
      currentYearOrders.reduce((sum, o) => sum + o.grandTotal, 0) * 100
    ) / 100;
  const totalSalesPrevYearTHB =
    Math.round(
      prevYearOrders.reduce((sum, o) => sum + o.grandTotal, 0) * 100
    ) / 100;
  const yearlyDiffTHB =
    Math.round((totalSalesCurrentYearTHB - totalSalesPrevYearTHB) * 100) / 100;

  const totalCollectedCurrentYearTHB =
    Math.round(
      currentYearOrders.reduce(
        (sum, o) => sum + o.paidAmount - (o.refundCompleted ? o.refundDueAmount : 0),
        0
      ) * 100
    ) / 100;

  const totalOutstandingReceivableTHB =
    Math.round(
      validOrders.reduce(
        (sum, o) => sum + Math.max(0, o.grandTotal - o.paidAmount),
        0
      ) * 100
    ) / 100;

  const totalDefectDeductionTHB =
    Math.round(
      validOrders.reduce((sum, o) => sum + o.defectDeductionTotal, 0) * 100
    ) / 100;

  const totalInventoryCostValueTHB = db.products.reduce(
    (sum, p) => sum + p.stockOnHand * p.costPerPack,
    0
  );
  const totalInventorySalesValueTHB = db.products.reduce(
    (sum, p) => sum + p.stockOnHand * p.pricePerPack,
    0
  );
  const totalDamagedValueTHB = db.products.reduce(
    (sum, p) => sum + p.stockDamaged * p.costPerPack,
    0
  );

  const thaiMonths = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ย.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค.",
  ];
  const thaiFullMonths = [
    "มกราคม",
    "กุมภาพันธ์",
    "มีนาคม",
    "เมษายน",
    "พฤษภาคม",
    "มิถุนายน",
    "กรกฎาคม",
    "สิงหาคม",
    "กันยายน",
    "ตุลาคม",
    "พฤศจิกายน",
    "ธันวาคม",
  ];

  const buildMonthDetail = (monthOrders: typeof currentYearOrders) => {
    const prodMap: Record<
      string,
      {
        productId: string;
        sku: string;
        name: string;
        category: string;
        packDescription: string;
        packsSold: number;
        salesTHB: number;
      }
    > = {};

    const orderList = monthOrders.map((o) => {
      const items = o.items.map((it: any) => {
        const netPacks = it.orderedQty - (it.cancelledDefectQty || 0);
        const lineTotalTHB = Math.round(netPacks * it.unitPrice * 100) / 100;
        const pInfo = it.product;

        if (pInfo) {
          if (!prodMap[it.productId]) {
            prodMap[it.productId] = {
              productId: it.productId,
              sku: pInfo.sku,
              name: pInfo.name,
              category: pInfo.category,
              packDescription: pInfo.packDescription,
              packsSold: 0,
              salesTHB: 0,
            };
          }
          prodMap[it.productId].packsSold += netPacks;
          prodMap[it.productId].salesTHB =
            Math.round((prodMap[it.productId].salesTHB + lineTotalTHB) * 100) / 100;
        }

        return {
          id: it.id,
          sku: pInfo?.sku || "-",
          name: pInfo?.name || "-",
          packDescription: pInfo?.packDescription || "",
          unitPrice: it.unitPrice,
          orderedQty: it.orderedQty,
          cancelledDefectQty: it.cancelledDefectQty || 0,
          netPacks,
          lineTotalTHB,
        };
      });

      return {
        id: o.id,
        orderNo: o.orderNo,
        quotationNo: o.quotationNo,
        customerName: o.customer?.name || "-",
        customerCode: o.customer?.code || "-",
        status: o.status,
        vatType: o.vatType,
        subTotal: o.subTotal,
        vatAmount: o.vatAmount,
        grandTotal: o.grandTotal,
        paidAmount: o.paidAmount,
        createdAt: o.createdAt,
        items,
      };
    });

    return {
      orders: orderList,
      productsSold: Object.values(prodMap).sort((a, b) => b.salesTHB - a.salesTHB),
    };
  };

  const monthlyComparison = thaiMonths.map((monthName, idx) => {
    const mOrdersCurr = currentYearOrders.filter(
      (o) => new Date(o.createdAt).getMonth() === idx
    );
    const mOrdersPrev = prevYearOrders.filter(
      (o) => new Date(o.createdAt).getMonth() === idx
    );

    const salesCurrentYear = mOrdersCurr.reduce((s, o) => s + o.grandTotal, 0);
    const salesPrevYear = mOrdersPrev.reduce((s, o) => s + o.grandTotal, 0);

    return {
      monthIndex: idx + 1,
      month: monthName,
      fullMonth: thaiFullMonths[idx],
      currentYearTHB: Math.round(salesCurrentYear * 100) / 100,
      prevYearTHB: Math.round(salesPrevYear * 100) / 100,
      differenceTHB: Math.round((salesCurrentYear - salesPrevYear) * 100) / 100,
      currentYearDetail: buildMonthDetail(mOrdersCurr),
      prevYearDetail: buildMonthDetail(mOrdersPrev),
    };
  });

  const categoryMap: Record<
    string,
    { category: string; salesTHB: number; packsSold: number }
  > = {};
  for (const order of currentYearOrders) {
    for (const item of order.items) {
      const cat = item.product?.category || "อื่นๆ";
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, salesTHB: 0, packsSold: 0 };
      }
      const netPacks = item.orderedQty - item.cancelledDefectQty;
      categoryMap[cat].packsSold += netPacks;
      categoryMap[cat].salesTHB =
        Math.round((categoryMap[cat].salesTHB + netPacks * item.unitPrice) * 100) /
        100;
    }
  }

  const recentMovements = [...db.stockMovements]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30)
    .map((m) => ({
      ...m,
      product: db.products.find((p) => p.id === m.productId) || null,
    }));

  return {
    currentYear,
    prevYear,
    currentMonthIdx,
    currentMonthName: thaiFullMonths[currentMonthIdx],
    summary: {
      totalSalesCurrentMonthTHB,
      currentMonthOrdersCount: currentMonthOrders.length,
      totalSalesCurrentYearTHB,
      currentYearOrdersCount: currentYearOrders.length,
      totalSalesPrevYearTHB,
      yearlyDiffTHB,
      totalCollectedCurrentYearTHB,
      totalOutstandingReceivableTHB,
      totalDefectDeductionTHB,
      totalInventoryCostValueTHB,
      totalInventorySalesValueTHB,
      totalDamagedValueTHB,
    },
    monthlyComparison,
    categorySales: Object.values(categoryMap),
    products: [...db.products].sort((a, b) => a.sku.localeCompare(b.sku)),
    recentMovements,
  };
}
