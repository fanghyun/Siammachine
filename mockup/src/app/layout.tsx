import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "ระบบหลังบ้านร้านเครื่องเขียน | Stationery Back-Office ERP",
  description:
    "ระบบบริหารจัดการหลังบ้านร้านขายส่งเครื่องเขียน ครบวงจร (RBAC, งานขายและเอกสาร PDF, จัดส่งและเคลมของชำรุด, คลังสินค้าหน่วยแพ็ก)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
