"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAppAuth } from "@/components/AppShell";
import {
  formatTHB,
  formatNumber,
  formatDateThai,
  calculateVatBreakdown,
  VatType,
} from "@/lib/format";
import {
  mockGetSalesData,
  mockCreateSalesOrder,
  mockConfirmQuotation,
  mockCancelQuotation,
  mockPayInvoice,
  mockCompleteRefund,
} from "@/lib/mock-store";
import {
  Plus,
  Printer,
  CheckCircle2,
  CreditCard,
  Truck,
  AlertCircle,
  Trash2,
  X,
  XCircle,
  Receipt,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";

export default function SalesPage() {
  const { currentUser } = useAppAuth();
  const isReadOnly = currentUser.role === "SUPER_ADMIN";
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Modal สร้างใบเสนอราคา / ใบสั่งขาย
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [paymentTerm, setPaymentTerm] = useState<"FULL_100" | "SPLIT_50_50">("SPLIT_50_50");
  const [vatType, setVatType] = useState<VatType>("EXCLUSIVE");
  const [confirmImmediately, setConfirmImmediately] = useState(true);
  const [notes, setNotes] = useState("");
  const [orderItems, setOrderItems] = useState<
    Array<{ productId: string; orderedQty: number; unitPrice: number }>
  >([]);
  const [openRowPickerIdx, setOpenRowPickerIdx] = useState<number | null>(null);
  const [rowPickerSearch, setRowPickerSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Modal รับชำระเงินตามใบแจ้งหนี้
  const [payingInvoice, setPayingInvoice] = useState<{
    order: any;
    invoice: any;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [paymentReference, setPaymentReference] = useState("");

  const fetchSalesData = () => {
    setLoading(true);
    try {
      const json = mockGetSalesData();
      setOrders(json.orders || []);
      setCustomers(json.customers || []);
      setProducts(json.products || []);
      if (json.customers?.length > 0 && !customerId) {
        setCustomerId(json.customers[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesData();
  }, []);

  const openCreateOrderModal = () => {
    if (customers.length > 0) {
      setCustomerId(customers[0].id);
      setVatType((customers[0].vatType as VatType) || "EXCLUSIVE");
    } else {
      setVatType("EXCLUSIVE");
    }
    if (products.length > 0) {
      setOrderItems([
        {
          productId: products[0].id,
          orderedQty: 10,
          unitPrice: products[0].pricePerPack,
        },
      ]);
    }
    setPaymentTerm("SPLIT_50_50");
    setConfirmImmediately(true);
    setNotes("");
    setOpenRowPickerIdx(null);
    setRowPickerSearch("");
    setShowCreateModal(true);
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    const defaultProd =
      products.find((p) => !orderItems.some((oi) => oi.productId === p.id)) || products[0];
    const newIndex = orderItems.length;
    setOrderItems([
      ...orderItems,
      {
        productId: defaultProd.id,
        orderedQty: 5,
        unitPrice: defaultProd.pricePerPack,
      },
    ]);
    setOpenRowPickerIdx(newIndex);
    setRowPickerSearch("");
  };

  const handleRemoveItemRow = (idx: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, val: any) => {
    const next = [...orderItems];
    if (field === "productId") {
      const prod = products.find((p) => p.id === val);
      next[idx] = {
        ...next[idx],
        productId: val,
        unitPrice: prod ? prod.pricePerPack : next[idx].unitPrice,
      };
    } else {
      next[idx] = { ...next[idx], [field]: Number(val) };
    }
    setOrderItems(next);
  };

  const rawTotal = orderItems.reduce(
    (sum, item) => sum + (item.orderedQty || 0) * (item.unitPrice || 0),
    0
  );
  const previewCalc = calculateVatBreakdown(rawTotal, vatType);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || orderItems.length === 0) return;
    setSubmitting(true);
    try {
      const res = mockCreateSalesOrder({
        customerId,
        paymentTerm,
        vatType,
        items: orderItems,
        confirmImmediately,
        notes,
        createdBy: currentUser.name,
      });
      if (!res.ok) {
        alert(res.error || "เกิดข้อผิดพลาด");
      } else {
        setShowCreateModal(false);
        fetchSalesData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmQuotation = (orderId: string) => {
    const res = mockConfirmQuotation(orderId);
    if (res.ok) {
      fetchSalesData();
    } else {
      alert(res.error || "ไม่สามารถยืนยันได้");
    }
  };

  const handleCancelQuotation = (order: any) => {
    const confirmed = window.confirm(
      `ต้องการยกเลิกใบเสนอราคา ${order.quotationNo} ของ "${order.customer?.name || ""}" (กรณีลูกค้าไม่สนใจ) ใช่หรือไม่?`
    );
    if (!confirmed) return;

    const res = mockCancelQuotation(order.id, "ลูกค้าไม่สนใจ");
    if (res.ok) {
      fetchSalesData();
    } else {
      alert(res.error || "ไม่สามารถยกเลิกใบเสนอราคาได้");
    }
  };

  const handlePayInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;
    setSubmitting(true);
    try {
      const res = mockPayInvoice({
        orderId: payingInvoice.order.id,
        invoiceId: payingInvoice.invoice.id,
        paymentMethod,
        paymentReference:
          paymentReference || `REF-${Date.now().toString().slice(-6)}`,
        paidBy: currentUser.name,
      });
      if (res.ok) {
        setPayingInvoice(null);
        setPaymentReference("");
        fetchSalesData();
      } else {
        alert(res.error || "เกิดข้อผิดพลาด");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteRefund = (orderId: string) => {
    mockCompleteRefund(orderId);
    fetchSalesData();
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = filterStatus === "ALL" ? true : o.status === filterStatus;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.orderNo?.toLowerCase().includes(q) ||
      o.quotationNo?.toLowerCase().includes(q) ||
      o.customer?.name?.toLowerCase().includes(q) ||
      o.customer?.code?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* ส่วนหัวหน้างานขาย */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ระบบงานขาย & เอกสาร
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            จัดการใบเสนอราคา คำสั่งขาย รับชำระเงิน และพิมพ์เอกสาร PDF
          </p>
        </div>

        {isReadOnly ? (
          <span className="px-3.5 py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold">
            โหมดดูข้อมูลอย่างเดียว (เจ้าของกิจการ)
          </span>
        ) : (
          <button
            onClick={openCreateOrderModal}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            สร้างใบเสนอราคา
          </button>
        )}
      </div>

      {/* แถบค้นหา + กรองสถานะ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "ALL", label: "ทั้งหมด" },
            { key: "QUOTATION", label: "ใบเสนอราคา" },
            { key: "CONFIRMED", label: "ยืนยันแล้ว" },
            { key: "PARTIAL_DELIVERED", label: "กำลังทยอยส่ง" },
            { key: "COMPLETED", label: "เสร็จสมบูรณ์" },
            { key: "CANCELLED", label: "ยกเลิกแล้ว" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                filterStatus === tab.key
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาเลขที่บิล หรือชื่อลูกค้า..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* รายการคำสั่งขายแบบคลีน: ด้านหน้าแสดงเฉพาะข้อมูลสำคัญ กดกางดูรายละเอียดเพิ่มเติมได้ */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border">
          กำลังโหลดรายการเอกสารขาย...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border">
          ไม่พบรายการคำสั่งขายในหมวดหมู่นี้
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            const statusBadge: Record<string, { text: string; cls: string }> = {
              QUOTATION: {
                text: "รอยืนยันใบเสนอราคา",
                cls: "bg-slate-100 text-slate-700 border-slate-300",
              },
              CONFIRMED: {
                text: "ยืนยันแล้ว",
                cls: "bg-blue-50 text-blue-700 border-blue-200",
              },
              PARTIAL_DELIVERED: {
                text: "กำลังทยอยส่ง",
                cls: "bg-amber-50 text-amber-800 border-amber-200",
              },
              COMPLETED: {
                text: "เสร็จสมบูรณ์",
                cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
              },
              CANCELLED: {
                text: "ยกเลิกแล้ว",
                cls: "bg-rose-50 text-rose-700 border-rose-200",
              },
            };
            const st = statusBadge[order.status] || {
              text: order.status,
              cls: "bg-slate-100 text-slate-700",
            };

            const vatLabel =
              order.vatType === "EXCLUSIVE"
                ? "แยก VAT 7%"
                : order.vatType === "INCLUSIVE"
                ? "รวม VAT 7%"
                : "ไม่มี VAT";

            const totalPacks = (order.items || []).reduce(
              (s: number, it: any) => s + (it.orderedQty - (it.cancelledDefectQty || 0)),
              0
            );
            const unpaidInv = (order.invoices || []).find(
              (i: any) => i.status === "UNPAID"
            );

            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                  isExpanded
                    ? "border-indigo-300 shadow-md"
                    : "border-slate-200 shadow-sm hover:border-slate-300"
                }`}
              >
                {/* ส่วนด้านหน้า (Front Summary): แสดงเฉพาะรายละเอียดสำคัญแบบคลีน */}
                <div
                  onClick={() =>
                    setExpandedOrderId(isExpanded ? null : order.id)
                  }
                  className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer"
                >
                  {/* ข้อมูลหลักฝั่งซ้าย: เลขที่บิล + สถานะ + ลูกค้า */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-sm text-indigo-700">
                        {order.status === "QUOTATION" || order.status === "CANCELLED"
                          ? order.quotationNo
                          : order.orderNo}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${st.cls}`}
                      >
                        {st.text}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDateThai(order.createdAt)}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-slate-900 truncate">
                      {order.customer?.name}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>
                        {order.items?.length || 0} รายการ ({formatNumber(totalPacks)} แพ็ก)
                      </span>
                      <span>•</span>
                      <span>
                        {order.paymentTerm === "SPLIT_50_50"
                          ? "แบ่งชำระ 50/50"
                          : "ชำระเต็ม 100%"}
                      </span>
                      <span>•</span>
                      <span>{vatLabel}</span>
                    </div>
                  </div>

                  {/* ข้อมูลสำคัญฝั่งขวา: ยอดเงินสุทธิ + ปุ่มดำเนินการด่วน */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex flex-wrap items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100"
                  >
                    <div className="text-left lg:text-right">
                      <div className="text-base font-bold text-slate-900">
                        {formatTHB(order.grandTotal)}{" "}
                        <span className="text-xs font-normal text-slate-500">บาท</span>
                      </div>
                      {order.status !== "QUOTATION" && order.status !== "CANCELLED" && (
                        <div
                          className={`text-[11px] font-semibold ${
                            order.paidAmount >= order.grandTotal - 0.05
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          {order.paidAmount >= order.grandTotal - 0.05
                            ? "รับชำระครบแล้ว"
                            : `รับแล้ว ${formatTHB(order.paidAmount)} บาท`}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isReadOnly && order.status === "QUOTATION" && (
                        <>
                          <button
                            onClick={() => handleConfirmQuotation(order.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            ยืนยันเปิดบิล
                          </button>
                          <button
                            onClick={() => handleCancelQuotation(order)}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            ยกเลิก
                          </button>
                        </>
                      )}

                      {!isReadOnly && unpaidInv && order.status !== "CANCELLED" && (
                        <button
                          onClick={() => {
                            setPayingInvoice({ order, invoice: unpaidInv });
                            setPaymentMethod("TRANSFER");
                            setPaymentReference("");
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          รับชำระเงิน
                        </button>
                      )}

                      <button
                        onClick={() =>
                          setExpandedOrderId(isExpanded ? null : order.id)
                        }
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-colors ${
                          isExpanded
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        <span>รายละเอียด & เอกสาร</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* ส่วนรายละเอียดด้านใน (แสดงเฉพาะเมื่อคลิกเปิดดู) */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* ฝั่งซ้าย: ตารางสินค้าแบบคลีน */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">
                          รายการสินค้า ({order.items?.length || 0} รายการ)
                        </span>
                        <span className="text-slate-400">
                          ใบเสนอราคา: {order.quotationNo} • ผู้เปิดบิล: {order.createdBy}
                        </span>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                              <th className="py-2 px-3">สินค้า</th>
                              <th className="py-2 px-2.5 text-right">ราคา/แพ็ก</th>
                              <th className="py-2 px-2.5 text-center">สั่งซื้อ</th>
                              <th className="py-2 px-2.5 text-center">ส่งแล้ว</th>
                              <th className="py-2 px-2.5 text-center">ค้างส่ง</th>
                              <th className="py-2 px-3 text-right">รวม (บาท)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {order.items.map((it: any) => {
                              const backorder =
                                it.orderedQty -
                                it.deliveredQty -
                                it.cancelledDefectQty -
                                it.inTransitQty;
                              const netQty = it.orderedQty - it.cancelledDefectQty;
                              return (
                                <tr key={it.id}>
                                  <td className="py-2 px-3">
                                    <div className="font-semibold text-slate-900">
                                      {it.product?.name}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      {it.product?.sku}
                                      {it.cancelledDefectQty > 0 && (
                                        <span className="text-rose-600 ml-1.5 font-semibold">
                                          (หักของเสีย -{it.cancelledDefectQty} แพ็ก)
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-2 px-2.5 text-right text-slate-600">
                                    {formatTHB(it.unitPrice)}
                                  </td>
                                  <td className="py-2 px-2.5 text-center font-medium">
                                    {it.orderedQty}
                                  </td>
                                  <td className="py-2 px-2.5 text-center text-emerald-700 font-semibold">
                                    {it.deliveredQty}
                                    {it.inTransitQty > 0 && (
                                      <span className="text-[10px] text-amber-600 block">
                                        กำลังส่ง {it.inTransitQty}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 px-2.5 text-center">
                                    {backorder > 0 ? (
                                      <span className="text-amber-700 font-bold">
                                        {backorder}
                                      </span>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </td>
                                  <td className="py-2 px-3 text-right font-semibold text-slate-900">
                                    {formatTHB(netQty * it.unitPrice)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* แถบสรุปภาษีและยอดรวมแบบคลีน */}
                      <div className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-slate-500">
                          ก่อนภาษี: <strong className="text-slate-800">{formatTHB(order.subTotal)}</strong>
                          {" • "}VAT: <strong className="text-slate-800">{formatTHB(order.vatAmount)}</strong>
                          {order.defectDeductionTotal > 0 && (
                            <span className="text-rose-600 ml-2 font-semibold">
                              (หักของเสีย -{formatTHB(order.defectDeductionTotal)})
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-indigo-700">
                          สุทธิ {formatTHB(order.grandTotal)} บาท
                        </div>
                      </div>

                      {order.notes && (
                        <div className="text-xs text-slate-500 px-1">
                          หมายเหตุ: {order.notes}
                        </div>
                      )}

                      {order.refundDueAmount > 0 && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-xs">
                          <span className="text-rose-800 flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            ยอดโอนคืนลูกค้าจากของเสีย: <strong>{formatTHB(order.refundDueAmount)} บาท</strong>
                          </span>
                          {order.refundCompleted ? (
                            <span className="text-emerald-700 font-bold">คืนเงินแล้ว</span>
                          ) : isReadOnly ? (
                            <span className="text-rose-700 font-semibold">รอฝ่ายขายคืนเงิน</span>
                          ) : (
                            <button
                              onClick={() => handleCompleteRefund(order.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold"
                            >
                              บันทึกคืนเงิน
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* ฝั่งขวา: เอกสาร PDF ทั้งหมดของบิลนี้ */}
                    <div className="lg:col-span-5 space-y-3">
                      <div className="text-xs font-bold text-slate-700">
                        เอกสาร PDF & การชำระเงิน
                      </div>

                      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                        {/* 1. ใบเสนอราคา */}
                        <div className="p-3 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-slate-800">ใบเสนอราคา</div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {order.quotationNo}
                            </div>
                          </div>
                          <Link
                            href={`/documents?type=QUOTATION&id=${order.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5 text-indigo-600" />
                            พิมพ์ PDF
                          </Link>
                        </div>

                        {/* 2. ใบแจ้งหนี้ & ใบเสร็จรับเงิน */}
                        {order.invoices.map((inv: any) => {
                          const invTitle =
                            inv.type === "DEPOSIT_50"
                              ? "ใบแจ้งหนี้ มัดจำ 50%"
                              : inv.type === "FINAL_50"
                              ? "ใบแจ้งหนี้ งวดสุดท้าย 50%"
                              : "ใบแจ้งหนี้ 100%";

                          return (
                            <div key={inv.id} className="p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <div className="font-semibold text-slate-800">{invTitle}</div>
                                  <div className="text-[11px] font-mono text-slate-400">
                                    {inv.invoiceNo} • {formatTHB(inv.grandTotal)} บาท
                                  </div>
                                </div>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    inv.status === "PAID"
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-50 text-amber-700"
                                  }`}
                                >
                                  {inv.status === "PAID" ? "ชำระแล้ว" : "รอชำระ"}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <Link
                                  href={`/documents?type=INVOICE&id=${inv.id}`}
                                  className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1"
                                >
                                  <Printer className="w-3 h-3 text-indigo-600" />
                                  ใบแจ้งหนี้
                                </Link>

                                {inv.status === "PAID" ? (
                                  <Link
                                    href={`/documents?type=RECEIPT&id=${inv.id}`}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold flex items-center gap-1"
                                  >
                                    <Receipt className="w-3 h-3 text-emerald-600" />
                                    ใบเสร็จ ({inv.receiptNo})
                                  </Link>
                                ) : !isReadOnly ? (
                                  <button
                                    onClick={() => {
                                      setPayingInvoice({ order, invoice: inv });
                                      setPaymentMethod("TRANSFER");
                                      setPaymentReference("");
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1"
                                  >
                                    <CreditCard className="w-3 h-3" />
                                    รับชำระเงิน
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}

                        {/* 3. ใบส่งของ */}
                        {order.deliveryOrders?.length > 0 && (
                          <div className="p-3 space-y-2">
                            <div className="font-semibold text-slate-800">ใบส่งของ</div>
                            <div className="flex flex-wrap gap-1.5">
                              {order.deliveryOrders.map((doDoc: any) => (
                                <Link
                                  key={doDoc.id}
                                  href={`/documents?type=DELIVERY&id=${doDoc.id}`}
                                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-semibold flex items-center gap-1"
                                >
                                  <Truck className="w-3 h-3 text-amber-700" />
                                  {doDoc.deliveryNo}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal สร้างใบเสนอราคา */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-xl overflow-hidden my-8">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <h2 className="text-lg font-bold">สร้างใบเสนอราคา</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    เลือกลูกค้า / หน่วยงาน *
                  </label>
                  <select
                    value={customerId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setCustomerId(nextId);
                      const foundCustomer = customers.find((c) => c.id === nextId);
                      if (foundCustomer?.vatType) {
                        setVatType(foundCustomer.vatType as VatType);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    required
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    เงื่อนไขการชำระเงิน *
                  </label>
                  <select
                    value={paymentTerm}
                    onChange={(e) =>
                      setPaymentTerm(e.target.value as "FULL_100" | "SPLIT_50_50")
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-indigo-900 bg-indigo-50/40"
                  >
                    <option value="SPLIT_50_50">
                      แบ่งชำระ 2 งวด (มัดจำ 50% / ส่งของครบ 50%)
                    </option>
                    <option value="FULL_100">ชำระเต็มจำนวน 100%</option>
                  </select>
                </div>
              </div>

              {/* รายการสินค้า (ค้นหาสินค้าในแถวได้โดยตรง + สต็อกพร้อมส่งไม่มีสี) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700">
                    รายการสินค้าที่สั่งซื้อ (หน่วยนับ: แพ็ก)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    เพิ่มรายการสินค้า
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3">สินค้า (คลิกเพื่อค้นหา/เปลี่ยนสินค้า)</th>
                        <th className="py-2.5 px-3 text-center">สต็อกพร้อมส่ง</th>
                        <th className="py-2.5 px-3 text-right w-32">ราคา/แพ็ก (บาท)</th>
                        <th className="py-2.5 px-3 text-center w-28">จำนวน (แพ็ก)</th>
                        <th className="py-2.5 px-3 text-right w-32">รวม (บาท)</th>
                        <th className="py-2.5 px-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orderItems.map((row, idx) => {
                        const prod = products.find((p) => p.id === row.productId);
                        const avail = prod ? prod.stockOnHand - prod.stockReserved : 0;
                        const isPickerOpen = openRowPickerIdx === idx;
                        const rowFilteredProducts = products.filter((p) => {
                          const q = rowPickerSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            p.sku?.toLowerCase().includes(q) ||
                            p.name?.toLowerCase().includes(q) ||
                            p.category?.toLowerCase().includes(q)
                          );
                        });

                        return (
                          <tr key={idx}>
                            <td className="py-2 px-3 relative">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isPickerOpen) {
                                    setOpenRowPickerIdx(null);
                                  } else {
                                    setOpenRowPickerIdx(idx);
                                    setRowPickerSearch("");
                                  }
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-left flex items-center justify-between gap-2 hover:border-indigo-400"
                              >
                                <span className="truncate">
                                  {prod
                                    ? `${prod.sku} - ${prod.name} (${prod.packDescription})`
                                    : "เลือกสินค้า..."}
                                </span>
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              </button>

                              {isPickerOpen && (
                                <div className="absolute left-3 right-3 z-30 mt-1 bg-white rounded-xl border border-slate-200 shadow-xl p-2 space-y-1.5">
                                  <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                    <input
                                      type="text"
                                      autoFocus
                                      value={rowPickerSearch}
                                      onChange={(e) => setRowPickerSearch(e.target.value)}
                                      placeholder="ค้นหารหัส หรือชื่อสินค้า..."
                                      className="w-full rounded-lg border border-slate-300 pl-8 pr-7 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setOpenRowPickerIdx(null)}
                                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <div className="max-h-44 overflow-y-auto divide-y divide-slate-100">
                                    {rowFilteredProducts.length === 0 ? (
                                      <div className="py-2.5 text-center text-slate-400">
                                        ไม่พบสินค้า
                                      </div>
                                    ) : (
                                      rowFilteredProducts.map((p) => (
                                        <button
                                          key={p.id}
                                          type="button"
                                          onClick={() => {
                                            handleItemChange(idx, "productId", p.id);
                                            setOpenRowPickerIdx(null);
                                            setRowPickerSearch("");
                                          }}
                                          className={`w-full px-2.5 py-2 text-left rounded-lg hover:bg-indigo-50 flex items-center justify-between gap-2 ${
                                            p.id === row.productId ? "bg-indigo-50/70 font-semibold" : ""
                                          }`}
                                        >
                                          <span className="truncate">
                                            <span className="font-mono text-indigo-600 mr-1">
                                              {p.sku}
                                            </span>
                                            {p.name}
                                          </span>
                                          <span className="text-slate-500 shrink-0">
                                            {formatTHB(p.pricePerPack)} ฿
                                          </span>
                                        </button>
                                      ))
                                    )}
                                  </div>
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3 text-center text-slate-700 font-medium">
                              {avail} แพ็ก
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                min={1}
                                step="0.01"
                                value={row.unitPrice}
                                onChange={(e) =>
                                  handleItemChange(idx, "unitPrice", e.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-right text-xs"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                min={1}
                                value={row.orderedQty}
                                onChange={(e) =>
                                  handleItemChange(idx, "orderedQty", e.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-center font-bold text-xs"
                              />
                            </td>
                            <td className="py-2 px-3 text-right font-semibold">
                              {formatTHB(row.orderedQty * row.unitPrice)}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {orderItems.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemRow(idx)}
                                  className="text-rose-500 hover:text-rose-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* หมายเหตุและตัวเลือกยืนยันเปิดบิลทันที */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      หมายเหตุเอกสารขาย
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="เช่น ส่งของที่อาคารพัสดุในเวลาราชการ..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmImmediately}
                      onChange={(e) => setConfirmImmediately(e.target.checked)}
                      className="rounded text-indigo-600"
                    />
                    ยืนยันคำสั่งซื้อและออกใบแจ้งหนี้งวดแรกทันที (หากไม่ติ๊ก จะบันทึกเป็นใบเสนอราคาก่อน)
                  </label>
                </div>

                {/* สรุปการคำนวณภาษีและงวดการชำระ */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>มูลค่าสินค้าก่อนภาษี (Sub-total):</span>
                    <span className="font-semibold">{formatTHB(previewCalc.subTotal)} บาท</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
                    <span className="font-semibold">{formatTHB(previewCalc.vatAmount)} บาท</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-indigo-700 pt-1.5 border-t border-slate-200">
                    <span>ยอดสุทธิรวมทั้งสิ้น (Grand Total):</span>
                    <span>{formatTHB(previewCalc.grandTotal)} บาท</span>
                  </div>

                  {paymentTerm === "SPLIT_50_50" && (
                    <div className="pt-2 mt-2 border-t border-indigo-200 text-indigo-900 space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>• งวดที่ 1 (ใบแจ้งหนี้มัดจำ 50%):</span>
                        <span>{formatTHB(previewCalc.grandTotal * 0.5)} บาท</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>• งวดที่ 2 (วางบิลเมื่อส่งของครบ 50%):</span>
                        <span>{formatTHB(previewCalc.grandTotal * 0.5)} บาท</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
                >
                  {submitting
                    ? "กำลังบันทึก..."
                    : confirmImmediately
                    ? "บันทึกใบสั่งขาย & ออกใบแจ้งหนี้"
                    : "บันทึกเป็นใบเสนอราคา (Quotation)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal รับชำระเงินตามใบแจ้งหนี้และออกใบเสร็จรับเงิน */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                บันทึกการรับชำระเงิน & ออกใบเสร็จรับเงิน
              </h3>
              <button onClick={() => setPayingInvoice(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePayInvoice} className="p-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-slate-500">
                  เลขที่ใบแจ้งหนี้:{" "}
                  <strong className="text-slate-900">{payingInvoice.invoice.invoiceNo}</strong>
                </div>
                <div className="text-slate-500">
                  ลูกค้า:{" "}
                  <strong className="text-slate-900">
                    {payingInvoice.order.customer?.name}
                  </strong>
                </div>
                <div className="text-base font-bold text-emerald-700 pt-1">
                  ยอดรับชำระ: {formatTHB(payingInvoice.invoice.grandTotal)} บาท
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ช่องทางการชำระเงิน
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="TRANSFER">โอนเงินผ่านบัญชีธนาคาร (Bank Transfer)</option>
                  <option value="CHEQUE">เช็คธนาคาร (Cheque)</option>
                  <option value="CASH">เงินสด (Cash)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  เลขที่อ้างอิงสลิปโอนเงิน / เลขที่เช็ค
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="เช่น KBANK-20261115-8812"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingInvoice(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  {submitting ? "กำลังบันทึก..." : "ยืนยันรับเงิน & ออกใบเสร็จ PDF"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
