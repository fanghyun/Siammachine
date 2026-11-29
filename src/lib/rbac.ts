export type RoleType = "SUPER_ADMIN" | "SALES_ADMIN" | "STOCK_ADMIN" | "DELIVERY_ADMIN";

export interface RoleConfig {
  role: RoleType;
  label: string;
  thaiTitle: string;
  badgeColor: string;
  description: string;
  allowedPaths: string[];
  defaultRedirect: string;
}

export const ROLES: Record<RoleType, RoleConfig> = {
  SUPER_ADMIN: {
    role: "SUPER_ADMIN",
    label: "Super Admin",
    thaiTitle: "เจ้าของกิจการ (Super Admin)",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    description: "ดูรายงานสรุปผลและดูข้อมูลทุกแผนกได้อย่างเดียว พร้อมจัดการสิทธิ์พนักงานและตั้งค่าร้านค้า",
    allowedPaths: ["/", "/sales", "/delivery", "/inventory", "/customers", "/users", "/settings", "/documents"],
    defaultRedirect: "/",
  },
  SALES_ADMIN: {
    role: "SALES_ADMIN",
    label: "Sales Admin",
    thaiTitle: "ฝ่ายขาย (Sales Admin)",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    description: "เข้าถึงเฉพาะการทำเอกสารขาย ใบเสนอราคา ใบแจ้งหนี้ รับชำระเงิน และข้อมูลลูกค้า",
    allowedPaths: ["/sales", "/customers", "/documents"],
    defaultRedirect: "/sales",
  },
  STOCK_ADMIN: {
    role: "STOCK_ADMIN",
    label: "Stock Admin",
    thaiTitle: "ฝ่ายสต็อก (Stock Admin)",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "เข้าถึงเฉพาะการรับสินค้าเข้าคลัง เช็กยอดสต็อก (หน่วย: แพ็ก) และประวัติความเคลื่อนไหว",
    allowedPaths: ["/inventory"],
    defaultRedirect: "/inventory",
  },
  DELIVERY_ADMIN: {
    role: "DELIVERY_ADMIN",
    label: "Delivery Admin",
    thaiTitle: "ฝ่ายจัดส่ง (Delivery Admin)",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    description: "เข้าถึงเฉพาะการออกใบส่งของ ทยอยส่งของ และจัดการสินค้าชำรุด/ตีกลับหน้างาน",
    allowedPaths: ["/delivery", "/documents"],
    defaultRedirect: "/delivery",
  },
};

export function canAccessPath(role: RoleType, pathname: string): boolean {
  if (role === "SUPER_ADMIN") return true;
  const config = ROLES[role];
  if (!config) return false;
  return config.allowedPaths.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")
  );
}
