"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ROLES, RoleType, canAccessPath } from "@/lib/rbac";
import { resetMockDatabase } from "@/lib/mock-store";
import {
  LayoutDashboard,
  FileText,
  Truck,
  Package,
  Users,
  ShieldCheck,
  Settings,
  LogOut,
  Lock,
  Building2,
  UserCheck,
  RotateCcw,
} from "lucide-react";

interface UserProfile {
  username: string;
  name: string;
  email?: string;
  role: RoleType;
}

const DEFAULT_USERS: Record<RoleType, UserProfile> = {
  SUPER_ADMIN: {
    username: "owner",
    name: "คุณธนกฤต (เจ้าของกิจการ)",
    email: "owner@siamstationery.co.th",
    role: "SUPER_ADMIN",
  },
  SALES_ADMIN: {
    username: "sales",
    name: "คุณพิมพ์ชนก (ฝ่ายขาย)",
    email: "sales@siamstationery.co.th",
    role: "SALES_ADMIN",
  },
  STOCK_ADMIN: {
    username: "stock",
    name: "คุณอนุชา (ฝ่ายคลังสต็อก)",
    email: "stock@siamstationery.co.th",
    role: "STOCK_ADMIN",
  },
  DELIVERY_ADMIN: {
    username: "delivery",
    name: "คุณสมชาย (ฝ่ายจัดส่ง)",
    email: "delivery@siamstationery.co.th",
    role: "DELIVERY_ADMIN",
  },
};

interface AppContextType {
  currentUser: UserProfile;
  isAuthenticated: boolean;
  switchRole: (role: RoleType) => void;
  setCustomUser: (user: UserProfile) => void;
  login: (user: UserProfile) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType>({
  currentUser: DEFAULT_USERS.SUPER_ADMIN,
  isAuthenticated: false,
  switchRole: () => {},
  setCustomUser: () => {},
  login: () => {},
  logout: () => {},
});

export const useAppAuth = () => useContext(AppContext);

const NAV_ITEMS = [
  {
    href: "/",
    label: "แดชบอร์ด & รายงานสรุป",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN"] as RoleType[],
    subText: "ยอดขาย (บาท) & เทียบรายปี",
  },
  {
    href: "/sales",
    label: "ระบบงานขาย & เอกสาร",
    icon: FileText,
    roles: ["SUPER_ADMIN", "SALES_ADMIN"] as RoleType[],
    subText: "เปิดบิล, มัดจำ 50/50, VAT, PDF",
  },
  {
    href: "/delivery",
    label: "ระบบจัดส่ง & ของชำรุด",
    icon: Truck,
    roles: ["SUPER_ADMIN", "DELIVERY_ADMIN"] as RoleType[],
    subText: "ทยอยส่ง, ค้างส่ง, ลดหนี้หน้างาน",
  },
  {
    href: "/inventory",
    label: "คลังสินค้า (หน่วย: แพ็ก)",
    icon: Package,
    roles: ["SUPER_ADMIN", "STOCK_ADMIN"] as RoleType[],
    subText: "รับของเข้าคลัง & เช็กยอดแพ็ก",
  },
  {
    href: "/customers",
    label: "ทะเบียนลูกค้า",
    icon: Users,
    roles: ["SUPER_ADMIN", "SALES_ADMIN"] as RoleType[],
    subText: "ข้อมูลร้านค้า/โรงเรียน/บริษัท",
  },
  {
    href: "/users",
    label: "จัดการสิทธิ์พนักงาน (RBAC)",
    icon: ShieldCheck,
    roles: ["SUPER_ADMIN"] as RoleType[],
    subText: "กำหนดสิทธิ์ 4 บทบาท",
  },
  {
    href: "/settings",
    label: "ตั้งค่าข้อมูลร้านค้า",
    icon: Settings,
    roles: ["SUPER_ADMIN"] as RoleType[],
    subText: "หัวเอกสาร PDF & บัญชีธนาคาร",
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEFAULT_USERS.SUPER_ADMIN);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const savedAuth = localStorage.getItem("stationery_auth_user");
    if (savedAuth) {
      try {
        const parsed = JSON.parse(savedAuth) as UserProfile;
        if (parsed && parsed.username && parsed.role && ROLES[parsed.role]) {
          setCurrentUser(parsed);
          setIsAuthenticated(true);
        }
      } catch {
        localStorage.removeItem("stationery_auth_user");
      }
    }
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    if (!isAuthenticated && pathname !== "/login") {
      router.replace("/login");
    }
  }, [authChecked, isAuthenticated, pathname, router]);

  const login = (u: UserProfile) => {
    setCurrentUser(u);
    setIsAuthenticated(true);
    localStorage.setItem("stationery_auth_user", JSON.stringify(u));
    localStorage.setItem("stationery_active_role", u.role);
    const targetPath = ROLES[u.role]?.defaultRedirect || "/";
    router.push(targetPath);
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("stationery_auth_user");
    localStorage.removeItem("stationery_active_role");
    router.push("/login");
  };

  const switchRole = (role: RoleType) => {
    const targetUser = DEFAULT_USERS[role];
    setCurrentUser(targetUser);
    setIsAuthenticated(true);
    localStorage.setItem("stationery_auth_user", JSON.stringify(targetUser));
    localStorage.setItem("stationery_active_role", role);
    if (!canAccessPath(role, pathname)) {
      router.push(ROLES[role].defaultRedirect);
    }
  };

  const setCustomUser = (u: UserProfile) => {
    setCurrentUser(u);
    setIsAuthenticated(true);
    localStorage.setItem("stationery_auth_user", JSON.stringify(u));
    localStorage.setItem("stationery_active_role", u.role);
  };

  const roleConfig = ROLES[currentUser.role] || ROLES.SUPER_ADMIN;
  const hasAccess = canAccessPath(currentUser.role, pathname);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 text-sm">
        กำลังตรวจสอบสถานะการเข้าสู่ระบบ...
      </div>
    );
  }

  if (pathname === "/login" || !isAuthenticated) {
    return (
      <AppContext.Provider
        value={{
          currentUser,
          isAuthenticated,
          switchRole,
          setCustomUser,
          login,
          logout,
        }}
      >
        {pathname === "/login" ? (
          children
        ) : (
          <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 text-sm">
            กำลังนำทางไปยังหน้าเข้าสู่ระบบ...
          </div>
        )}
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        switchRole,
        setCustomUser,
        login,
        logout,
      }}
    >
      <div className="min-h-screen flex flex-col bg-slate-50">
        {/* แถบด้านบน */}
        <header className="no-print bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
          <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 px-1.5 rounded-xl bg-white flex items-center justify-center shadow-sm overflow-hidden">
                <img
                  src="/logo.jpg"
                  alt="สยามเครื่องเขียน ซัพพลาย"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base tracking-tight">
                    สยามเครื่องเขียน ซัพพลาย
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    Back-Office ERP
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  ระบบบริหารหลังบ้านร้านขายส่งเครื่องเขียน (หน่วยนับมาตรฐาน: แพ็ก)
                </p>
              </div>
            </div>

            {/* แสดงแผนกที่เข้าใช้งานและปุ่มออกจากระบบ */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl text-xs">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-300">{currentUser.name}</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-600/90 text-white font-semibold text-[11px]">
                  {roleConfig.thaiTitle.split(" (")[0]}
                </span>
              </div>

              <button
                onClick={logout}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white border border-rose-500 flex items-center gap-1.5 shadow-sm transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>เปลี่ยนแผนก / ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
          {/* เมนูด้านซ้าย (แสดงเฉพาะรายการที่แผนกนี้มีสิทธิ์เท่านั้น) */}
          <aside className="no-print w-68 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between p-4 hidden md:flex">
            <div className="space-y-4">
              {/* ข้อมูลผู้ใช้งานปัจจุบัน */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-500">แผนกที่ใช้งานอยู่</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${roleConfig.badgeColor}`}
                    >
                      {roleConfig.label}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 text-sm">{currentUser.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {currentUser.email || `@${currentUser.username}`}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {roleConfig.description}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="w-full py-1.5 px-3 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  ออกจากระบบ (Logout)
                </button>
              </div>

              {/* รายการเมนูที่เข้าถึงได้ (แสดงเฉพาะเมนูที่มีสิทธิ์เท่านั้น) */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-2">
                  เมนูการทำงานของแผนกคุณ
                </div>
                <nav className="space-y-1">
                  {NAV_ITEMS.filter((item) =>
                    item.roles.includes(currentUser.role)
                  ).map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname.startsWith(item.href + "/");

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-white" : "text-indigo-600"
                          }`}
                        />
                        <div>
                          <div className="text-sm font-semibold leading-tight">{item.label}</div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              isActive ? "text-indigo-100" : "text-slate-400"
                            }`}
                          >
                            {item.subText}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* ขอบเขตของระบบ Mockup หน้าบ้าน */}
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-2">
              <div>
                <div className="font-bold flex items-center gap-1.5 text-amber-800">
                  <Building2 className="w-3.5 h-3.5" />
                  โหมด Mockup เฉพาะหน้าบ้าน
                </div>
                <p className="text-[11px] text-amber-700 leading-relaxed mt-1">
                  • ข้อมูลจำลองเก็บในเบราว์เซอร์ (LocalStorage)
                  <br />• จัดการสินค้าหน่วย <strong>&ldquo;แพ็ก&rdquo;</strong> เท่านั้น
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "ต้องการรีเซ็ตข้อมูลจำลองทั้งหมดกลับเป็นค่าเริ่มต้นใช่หรือไม่?"
                    )
                  ) {
                    resetMockDatabase();
                    window.location.reload();
                  }
                }}
                className="w-full py-1.5 px-2.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-3 h-3" />
                รีเซ็ตข้อมูลจำลองเริ่มต้น
              </button>
            </div>
          </aside>

          {/* พื้นที่แสดงผลหลัก */}
          <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
            {/* เมนูบนมือถือ */}
            <div className="no-print flex md:hidden gap-2 overflow-x-auto pb-3 mb-4 border-b border-slate-200">
              {NAV_ITEMS.filter((i) => i.roles.includes(currentUser.role)).map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      isActive ? "bg-indigo-600 text-white" : "bg-white text-slate-700 border"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {!hasAccess ? (
              <div className="max-w-lg mx-auto my-16 bg-white p-8 rounded-2xl border border-red-200 shadow-sm text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  จำกัดสิทธิ์การเข้าถึง (RBAC Protected)
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  คุณกำลังใช้งานในสิทธิ์{" "}
                  <strong className="text-slate-900">{roleConfig.thaiTitle}</strong>{" "}
                  ซึ่งไม่มีสิทธิ์เข้าถึงหน้านี้ เพื่อความปลอดภัยและลดความสับสนในการทำงานตามโครงสร้าง RBAC
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => router.push(roleConfig.defaultRedirect)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                  >
                    ไปยังเมนูหลักของฝ่ายคุณ
                  </button>
                  <button
                    onClick={logout}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200"
                  >
                    ออกจากระบบเพื่อเข้าแผนกอื่น
                  </button>
                </div>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
}
