"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  formatTHB,
  formatNumber,
  formatDateTimeThai,
  formatDateThai,
} from "@/lib/format";
import { mockGetDashboardData } from "@/lib/mock-store";
import {
  Banknote,
  TrendingUp,
  Wallet,
  AlertTriangle,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  History,
  FileText,
  RefreshCw,
  Eye,
  X,
  Calendar,
  ShoppingBag,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [highlightMonthIdx, setHighlightMonthIdx] = useState<number>(
    new Date().getMonth() + 1
  );
  const [selectedMonth, setSelectedMonth] = useState<any | null>(null);
  const [selectedYearTab, setSelectedYearTab] = useState<"CURRENT" | "PREV">("CURRENT");

  const fetchDashboard = () => {
    setLoading(true);
    try {
      const json = mockGetDashboardData();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="p-12 text-center text-slate-500">
        กำลังโหลดรายงานสรุปผลและข้อมูลคลังสินค้า...
      </div>
    );
  }

  const {
    currentYear,
    prevYear,
    summary,
    monthlyComparison,
    categorySales,
    products,
    recentMovements,
  } = data;

  const maxMonthlyTHB = Math.max(
    10000,
    ...monthlyComparison.map((m: any) => Math.max(m.currentYearTHB, m.prevYearTHB))
  );

  const lowStockProducts = products.filter(
    (p: any) => p.stockOnHand - p.stockReserved <= p.minStockLevel
  );

  const selectedMonthlyCard =
    monthlyComparison.find((m: any) => m.monthIndex === highlightMonthIdx) ||
    monthlyComparison[new Date().getMonth()];

  const openMonthModal = (m: any, preferredTab?: "CURRENT" | "PREV") => {
    setSelectedMonth(m);
    if (preferredTab) {
      setSelectedYearTab(preferredTab);
    } else if (m.currentYearTHB > 0) {
      setSelectedYearTab("CURRENT");
    } else if (m.prevYearTHB > 0) {
      setSelectedYearTab("PREV");
    } else {
      setSelectedYearTab("CURRENT");
    }
  };

  return (
    <div className="space-y-6">
      {/* หัวข้อหน้า Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">
              แดชบอร์ดผู้บริหาร & รายงานสรุปผล (Executive Dashboard)
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              แสดงผลหน่วย: จำนวนเงิน (บาท) เท่านั้น
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            สรุปยอดขายต่อเดือน ยอดขายต่อปี รายรับจริง ยอดค้างชำระ และความเคลื่อนไหวสต็อก (หน่วย: แพ็ก)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDashboard}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            รีเฟรชข้อมูลล่าสุด
          </button>
          <Link
            href="/sales"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            ไปที่ระบบงานขาย
          </Link>
        </div>
      </div>

      {/* การ์ดสรุปหลักสำหรับเจ้าของร้าน: ยอดขายต่อเดือน & ยอดขายต่อปี (หน่วย: บาท) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* การ์ดที่ 1: ยอดขายต่อเดือน */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-6 rounded-2xl shadow-md flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-xs text-indigo-100 font-semibold">
                  ยอดขายต่อเดือน (ปี {currentYear})
                </div>
                <div className="text-sm font-bold">
                  ประจำเดือน{selectedMonthlyCard?.fullMonth || "-"} {currentYear}
                </div>
              </div>
            </div>

            <select
              value={highlightMonthIdx}
              onChange={(e) => setHighlightMonthIdx(Number(e.target.value))}
              className="rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-1.5 text-xs font-semibold focus:outline-none"
            >
              {monthlyComparison.map((m: any) => (
                <option
                  key={m.monthIndex}
                  value={m.monthIndex}
                  className="text-slate-900"
                >
                  เดือน{m.fullMonth}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-3xl font-extrabold tracking-tight">
              {formatTHB(selectedMonthlyCard?.currentYearTHB || 0)}{" "}
              <span className="text-base font-normal text-indigo-100">บาท</span>
            </div>
            <div className="text-xs text-indigo-100 mt-1">
              จำนวนบิลขายในเดือนนี้:{" "}
              <strong>
                {selectedMonthlyCard?.currentYearDetail?.orders?.length || 0} บิล
              </strong>{" "}
              • เทียบเดือนเดียวกันปี {prevYear}:{" "}
              <strong>{formatTHB(selectedMonthlyCard?.prevYearTHB || 0)} บาท</strong>
            </div>
          </div>

          <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
            <span className="text-indigo-100">
              กดดูว่าเดือน{selectedMonthlyCard?.fullMonth}ขายสินค้าอะไรไปบ้าง
            </span>
            <button
              type="button"
              onClick={() =>
                selectedMonthlyCard && openMonthModal(selectedMonthlyCard, "CURRENT")
              }
              className="px-3 py-1.5 rounded-xl bg-white text-indigo-800 hover:bg-indigo-50 font-bold inline-flex items-center gap-1 shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              ดูรายการขายเดือนนี้
            </button>
          </div>
        </div>

        {/* การ์ดที่ 2: ยอดขายต่อปี */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-semibold">
                  ยอดขายต่อปี (ยอดขายสุทธิรวมทั้งปี)
                </div>
                <div className="text-sm font-bold text-white">
                  ประจำปี {currentYear}
                </div>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-semibold">
              รวม {summary.currentYearOrdersCount || 0} บิลขาย
            </span>
          </div>

          <div>
            <div className="text-3xl font-extrabold tracking-tight text-emerald-400">
              {formatTHB(summary.totalSalesCurrentYearTHB)}{" "}
              <span className="text-base font-normal text-slate-300">บาท</span>
            </div>
            <div className="text-xs text-slate-300 mt-1">
              ยอดขายรวมทั้งปี {prevYear}:{" "}
              <strong>{formatTHB(summary.totalSalesPrevYearTHB)} บาท</strong>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">ส่วนต่างยอดขายเทียบกับปี {prevYear}:</span>
            <span
              className={`font-bold flex items-center gap-0.5 ${
                summary.yearlyDiffTHB >= 0 ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {summary.yearlyDiffTHB >= 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              {summary.yearlyDiffTHB >= 0 ? "+" : ""}
              {formatTHB(summary.yearlyDiffTHB)} บาท
            </span>
          </div>
        </div>
      </div>

      {/* การ์ดสรุปสถานะการเงินและคลังสินค้าเพิ่มเติม (หน่วย: บาท) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>ยอดรับชำระเงินจริงแล้ว (ปี {currentYear})</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">
            {formatTHB(summary.totalCollectedCurrentYearTHB)}{" "}
            <span className="text-sm font-normal text-slate-500">บาท</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">ยอดลูกหนี้รอเรียกเก็บ:</span>
            <span className="font-semibold text-amber-700">
              {formatTHB(summary.totalOutstandingReceivableTHB)} บาท
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>มูลค่าสต็อกของดีคงคลัง (ราคาขาย)</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {formatTHB(summary.totalInventorySalesValueTHB)}{" "}
            <span className="text-sm font-normal text-slate-500">บาท</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">มูลค่าทุนสต็อกของดี:</span>
            <span className="font-semibold text-slate-700">
              {formatTHB(summary.totalInventoryCostValueTHB)} บาท
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>มูลค่าหักลดหนี้ของชำรุดหน้างานสะสม</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2">
            {formatTHB(summary.totalDefectDeductionTHB)}{" "}
            <span className="text-sm font-normal text-slate-500">บาท</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">มูลค่าทุนของเสียในคลัง:</span>
            <span className="font-semibold text-rose-700">
              {formatTHB(summary.totalDamagedValueTHB)} บาท
            </span>
          </div>
        </div>
      </div>

      {/* ส่วนเปรียบเทียบยอดขายรายปี (Yearly Sales Comparison in THB) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                รายงานเปรียบเทียบยอดขายรายปี ({prevYear} เทียบกับ {currentYear})
              </h2>
              <p className="text-xs text-slate-500">
                แสดงยอดขายรายเดือนและส่วนต่างเป็น &ldquo;จำนวนเงิน (บาท)&rdquo; เท่านั้น
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-slate-300 inline-block" />
                ปี {prevYear}: <strong>{formatTHB(summary.totalSalesPrevYearTHB)} บาท</strong>
              </span>
              <span className="flex items-center gap-1.5 font-medium text-indigo-700">
                <span className="w-3 h-3 rounded-sm bg-indigo-600 inline-block" />
                ปี {currentYear}: <strong>{formatTHB(summary.totalSalesCurrentYearTHB)} บาท</strong>
              </span>
            </div>
          </div>

          <div className="pt-2 overflow-x-auto">
            <div className="min-w-[600px] grid grid-cols-12 gap-2 items-end h-52 pt-6 px-2 border-b border-slate-200">
              {monthlyComparison.map((m: any) => {
                const hPrevPx = Math.max(4, Math.round((m.prevYearTHB / maxMonthlyTHB) * 145));
                const hCurrPx = Math.max(4, Math.round((m.currentYearTHB / maxMonthlyTHB) * 145));
                const hasSales = m.currentYearTHB > 0 || m.prevYearTHB > 0;
                return (
                  <button
                    type="button"
                    key={m.month}
                    onClick={() => openMonthModal(m)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl p-1 transition-all ${
                      hasSales
                        ? "hover:bg-indigo-50/70 cursor-pointer"
                        : "opacity-75 hover:bg-slate-50"
                    }`}
                    title={`คลิกเพื่อดูรายการสินค้าที่ขายในเดือน${m.fullMonth || m.month}`}
                  >
                    <div className="flex items-end gap-1 h-40">
                      <div
                        title={`ปี ${prevYear} (${m.month}): ${formatTHB(m.prevYearTHB)} บาท`}
                        style={{ height: `${hPrevPx}px` }}
                        className="w-3.5 bg-slate-300 rounded-t transition-all hover:bg-slate-400"
                      />
                      <div
                        title={`ปี ${currentYear} (${m.month}): ${formatTHB(m.currentYearTHB)} บาท`}
                        style={{ height: `${hCurrPx}px` }}
                        className="w-3.5 bg-indigo-600 rounded-t transition-all hover:bg-indigo-700"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 pb-1">
                      {m.month}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <th className="py-2.5 px-3 font-semibold">เดือน</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    ยอดขายปี {prevYear} (บาท)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    ยอดขายปี {currentYear} (บาท)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    ส่วนต่างรายปี (บาท)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    รายละเอียดสินค้าที่ขาย
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyComparison
                  .filter((m: any) => m.currentYearTHB > 0 || m.prevYearTHB > 0)
                  .map((m: any) => (
                    <tr
                      key={m.month}
                      onClick={() => openMonthModal(m)}
                      className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3 font-bold text-slate-800">
                        {m.fullMonth || m.month}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {formatTHB(m.prevYearTHB)} บาท
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-indigo-700">
                        {formatTHB(m.currentYearTHB)} บาท
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-semibold ${
                          m.differenceTHB >= 0 ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {m.differenceTHB >= 0 ? "+" : ""}
                        {formatTHB(m.differenceTHB)} บาท
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openMonthModal(m);
                          }}
                          className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold inline-flex items-center gap-1 border border-indigo-200/80"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          ดูรายการขาย
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100/80 font-bold text-slate-900 border-t border-slate-200">
                  <td className="py-2.5 px-3">รวมทั้งปี</td>
                  <td className="py-2.5 px-3 text-right">
                    {formatTHB(summary.totalSalesPrevYearTHB)} บาท
                  </td>
                  <td className="py-2.5 px-3 text-right text-indigo-700">
                    {formatTHB(summary.totalSalesCurrentYearTHB)} บาท
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right ${
                      summary.yearlyDiffTHB >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {summary.yearlyDiffTHB >= 0 ? "+" : ""}
                    {formatTHB(summary.yearlyDiffTHB)} บาท
                  </td>
                  <td className="py-2.5 px-3"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* ยอดขายตามหมวดหมู่ & แจ้งเตือนสต็อกต่ำ */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                สรุปยอดขายตามหมวดหมู่สินค้า (ปี {currentYear})
              </h3>
              <p className="text-xs text-slate-500">
                คำนวณตามจำนวนแพ็กสุทธิและจำนวนเงิน (บาท)
              </p>
            </div>
            <div className="space-y-2.5">
              {categorySales.length === 0 ? (
                <p className="text-xs text-slate-400">ยังไม่มีรายการขายในปีนี้</p>
              ) : (
                categorySales.map((cat: any) => (
                  <div
                    key={cat.category}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800">{cat.category}</div>
                      <div className="text-[11px] text-slate-500">
                        ขายสุทธิ {formatNumber(cat.packsSold)} แพ็ก
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-indigo-700">
                        {formatTHB(cat.salesTHB)} บาท
                      </div>
                      <div className="text-[10px] text-slate-400">ก่อนภาษีมูลค่าเพิ่ม</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                สินค้าที่ควรเติมสต็อก (หน่วย: แพ็ก)
              </h3>
              <Link
                href="/inventory"
                className="text-xs text-indigo-600 font-semibold hover:underline"
              >
                จัดการคลัง →
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-emerald-600 bg-emerald-50 p-3 rounded-xl">
                สต็อกสินค้าทุกรายการอยู่ในเกณฑ์ปกติ
              </p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.map((p: any) => {
                  const avail = p.stockOnHand - p.stockReserved;
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          รหัส {p.sku} • เกณฑ์ขั้นต่ำ {p.minStockLevel} แพ็ก
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                          พร้อมส่ง {avail} แพ็ก
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* รายงานความเคลื่อนไหวสต็อกล่าสุด */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-600" />
              รายงานความเคลื่อนไหวสต็อกสินค้า (Stock Movement - หน่วย: แพ็ก)
            </h2>
            <p className="text-xs text-slate-500">
              บันทึกอัตโนมัติทุกครั้งที่มีการรับของเข้าคลัง ตัดสต็อกเมื่อส่งมอบสำเร็จ หรือรับคืนของชำรุดหน้างาน
            </p>
          </div>
          <Link
            href="/inventory"
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
          >
            ดูคลังสินค้าทั้งหมด
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <th className="py-2.5 px-3 font-semibold">วัน-เวลา</th>
                <th className="py-2.5 px-3 font-semibold">เลขที่อ้างอิง</th>
                <th className="py-2.5 px-3 font-semibold">สินค้า</th>
                <th className="py-2.5 px-3 font-semibold">ประเภทรายการ</th>
                <th className="py-2.5 px-3 font-semibold text-right">จำนวน (แพ็ก)</th>
                <th className="py-2.5 px-3 font-semibold text-right">คงเหลือของดี (แพ็ก)</th>
                <th className="py-2.5 px-3 font-semibold">หมายเหตุ / ผู้ทำรายการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentMovements.map((mv: any) => {
                const badgeMap: Record<string, { label: string; style: string }> = {
                  STOCK_IN: {
                    label: "รับเข้าคลัง",
                    style: "bg-emerald-50 text-emerald-700 border-emerald-200",
                  },
                  DELIVERY_OUT: {
                    label: "ตัดสต็อกส่งมอบ",
                    style: "bg-blue-50 text-blue-700 border-blue-200",
                  },
                  DEFECT_RETURN: {
                    label: "แยกของชำรุดหน้างาน",
                    style: "bg-rose-50 text-rose-700 border-rose-200",
                  },
                  ADJUSTMENT: {
                    label: "ปรับปรุงยอด",
                    style: "bg-amber-50 text-amber-700 border-amber-200",
                  },
                  DAMAGED_DISPOSE: {
                    label: "เคลียร์ของเสีย",
                    style: "bg-slate-100 text-slate-700 border-slate-300",
                  },
                };
                const b = badgeMap[mv.type] || {
                  label: mv.type,
                  style: "bg-slate-100 text-slate-700",
                };

                return (
                  <tr key={mv.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {formatDateTimeThai(mv.createdAt)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                      {mv.referenceNo || "-"}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{mv.product?.name}</div>
                      <div className="text-[11px] text-slate-400">{mv.product?.sku}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${b.style}`}
                      >
                        {b.label}
                      </span>
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold ${
                        mv.quantity > 0
                          ? "text-emerald-600"
                          : mv.quantity < 0
                          ? "text-rose-600"
                          : "text-slate-600"
                      }`}
                    >
                      {mv.quantity > 0 ? `+${mv.quantity}` : mv.quantity} แพ็ก
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-slate-800">
                      {formatNumber(mv.balanceAfter)} แพ็ก
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <div>{mv.note}</div>
                      <div className="text-[10px] text-slate-400">โดย: {mv.createdBy}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal แสดงรายละเอียดสินค้าและบิลขายในแต่ละเดือน */}
      {selectedMonth && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="p-5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    รายการขายประจำเดือน{selectedMonth.fullMonth || selectedMonth.month}
                  </h3>
                  <p className="text-xs text-slate-300">
                    สรุปรายการสินค้าที่ขายไป (หน่วย: แพ็ก) และรายละเอียดใบสั่งขายในเดือนนี้
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMonth(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedYearTab("CURRENT")}
                    className={`px-4 py-2 rounded-xl font-bold transition-all border ${
                      selectedYearTab === "CURRENT"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    ปี {currentYear} (ยอดขาย {formatTHB(selectedMonth.currentYearTHB)} บาท)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedYearTab("PREV")}
                    className={`px-4 py-2 rounded-xl font-bold transition-all border ${
                      selectedYearTab === "PREV"
                        ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    ปี {prevYear} (ยอดขาย {formatTHB(selectedMonth.prevYearTHB)} บาท)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-semibold">เปลี่ยนเดือน:</span>
                  <select
                    value={selectedMonth.monthIndex}
                    onChange={(e) => {
                      const nextM = monthlyComparison.find(
                        (item: any) => item.monthIndex === Number(e.target.value)
                      );
                      if (nextM) openMonthModal(nextM);
                    }}
                    className="rounded-xl border border-slate-300 px-3 py-1.5 font-semibold text-slate-800 bg-white"
                  >
                    {monthlyComparison.map((item: any) => (
                      <option key={item.monthIndex} value={item.monthIndex}>
                        {item.fullMonth || item.month} (ปี {currentYear}:{" "}
                        {formatTHB(item.currentYearTHB)} ฿ / ปี {prevYear}:{" "}
                        {formatTHB(item.prevYearTHB)} ฿)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(() => {
                const activeYear = selectedYearTab === "CURRENT" ? currentYear : prevYear;
                const activeTotalTHB =
                  selectedYearTab === "CURRENT"
                    ? selectedMonth.currentYearTHB
                    : selectedMonth.prevYearTHB;
                const detail =
                  selectedYearTab === "CURRENT"
                    ? selectedMonth.currentYearDetail
                    : selectedMonth.prevYearDetail;
                const productsSold: any[] = detail?.productsSold || [];
                const monthOrders: any[] = detail?.orders || [];

                if (monthOrders.length === 0) {
                  return (
                    <div className="p-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500">
                      ไม่มีรายการขายในเดือน{selectedMonth.fullMonth || selectedMonth.month} ปี{" "}
                      {activeYear}
                    </div>
                  );
                }

                const totalPacksInMonth = productsSold.reduce(
                  (s, p) => s + p.packsSold,
                  0
                );

                return (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
                        <div className="text-slate-500">
                          ยอดขายสุทธิ ({selectedMonth.fullMonth} {activeYear})
                        </div>
                        <div className="text-lg font-bold text-indigo-700 mt-0.5">
                          {formatTHB(activeTotalTHB)} บาท
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                        <div className="text-slate-500">จำนวนสินค้าที่ขายออกรวม</div>
                        <div className="text-lg font-bold text-emerald-700 mt-0.5">
                          {formatNumber(totalPacksInMonth)} แพ็ก ({productsSold.length} รายการสินค้า)
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-slate-500">จำนวนบิลขายในเดือนนี้</div>
                        <div className="text-lg font-bold text-slate-900 mt-0.5">
                          {monthOrders.length} บิล
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-indigo-600" />
                        1. สรุปรายการสินค้าที่ขายได้ในเดือน{selectedMonth.fullMonth} {activeYear}
                      </h4>
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                              <th className="py-2.5 px-3">รหัสสินค้า</th>
                              <th className="py-2.5 px-3">ชื่อสินค้า (หน่วย: แพ็ก)</th>
                              <th className="py-2.5 px-3">หมวดหมู่</th>
                              <th className="py-2.5 px-3 text-center">จำนวนที่ขายสุทธิ</th>
                              <th className="py-2.5 px-3 text-right">มูลค่าขาย (บาท)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {productsSold.map((prod) => (
                              <tr key={prod.productId} className="hover:bg-slate-50">
                                <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                                  {prod.sku}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-bold text-slate-900">{prod.name}</div>
                                  <div className="text-[11px] text-slate-400">
                                    {prod.packDescription}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600">{prod.category}</td>
                                <td className="py-2.5 px-3 text-center">
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                                    {formatNumber(prod.packsSold)} แพ็ก
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                  {formatTHB(prod.salesTHB)} บาท
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        2. รายละเอียดบิลขายในเดือน{selectedMonth.fullMonth} {activeYear} ({monthOrders.length} บิล)
                      </h4>
                      <div className="space-y-3">
                        {monthOrders.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-indigo-700 text-sm">
                                    {ord.orderNo}
                                  </span>
                                  <span className="text-slate-400">
                                    ({formatDateThai(ord.createdAt)})
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      ord.status === "COMPLETED"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {ord.status === "COMPLETED"
                                      ? "เสร็จสมบูรณ์"
                                      : "ยืนยันแล้ว / กำลังทยอยส่ง"}
                                  </span>
                                </div>
                                <div className="font-bold text-slate-900 mt-0.5">
                                  ลูกค้า: {ord.customerName}{" "}
                                  <span className="font-normal text-slate-500">
                                    ({ord.customerCode})
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-[11px] text-slate-500">ยอดสุทธิบิลนี้ (รวมภาษี)</div>
                                <div className="text-sm font-bold text-indigo-700">
                                  {formatTHB(ord.grandTotal)} บาท
                                </div>
                              </div>
                            </div>

                            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                              <table className="w-full text-left border-collapse text-[11px]">
                                <thead>
                                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                    <th className="py-1.5 px-2.5">สินค้า</th>
                                    <th className="py-1.5 px-2.5 text-right">ราคา/แพ็ก</th>
                                    <th className="py-1.5 px-2.5 text-center">จำนวนสุทธิ</th>
                                    <th className="py-1.5 px-2.5 text-right">รวมเป็นเงิน</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {ord.items.map((it: any) => (
                                    <tr key={it.id}>
                                      <td className="py-1.5 px-2.5 font-medium text-slate-800">
                                        {it.sku} - {it.name}
                                        {it.cancelledDefectQty > 0 && (
                                          <span className="ml-1.5 text-rose-600 font-semibold">
                                            (หักของชำรุด -{it.cancelledDefectQty} แพ็ก)
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-1.5 px-2.5 text-right text-slate-600">
                                        {formatTHB(it.unitPrice)}
                                      </td>
                                      <td className="py-1.5 px-2.5 text-center font-bold text-slate-900">
                                        {it.netPacks} แพ็ก
                                      </td>
                                      <td className="py-1.5 px-2.5 text-right font-semibold text-slate-900">
                                        {formatTHB(it.lineTotalTHB)} บาท
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMonth(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
