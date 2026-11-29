"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAppAuth } from "@/components/AppShell";
import { formatTHB, formatDateThai, formatDateTimeThai } from "@/lib/format";
import {
  mockGetDeliveryData,
  mockCreateDeliveryOrder,
  mockConfirmDelivery,
} from "@/lib/mock-store";
import {
  Truck,
  PackageCheck,
  AlertTriangle,
  Printer,
  Plus,
  CheckCircle2,
  Clock,
  X,
  ArrowRight,
  RotateCcw,
  FileMinus,
} from "lucide-react";

export default function DeliveryPage() {
  const { currentUser } = useAppAuth();
  const isReadOnly = currentUser.role === "SUPER_ADMIN";
  const [deliveryOrders, setDeliveryOrders] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal ออกใบส่งของใหม่ (Partial Delivery)
  const [creatingFromSO, setCreatingFromSO] = useState<any | null>(null);
  const [driverName, setDriverName] = useState("นายวีระพล ขับดี");
  const [vehicleNo, setVehicleNo] = useState("1ฒข-4589 กทม.");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [dispatchNotes, setDispatchNotes] = useState("");
  const [shipQuantities, setShipQuantities] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  // Modal ยืนยันส่งมอบ & บันทึกของชำรุดหน้างาน
  const [confirmingDO, setConfirmingDO] = useState<any | null>(null);
  const [completionNotes, setCompletionNotes] = useState("");
  const [defectInputs, setDefectInputs] = useState<
    Record<
      string,
      {
        acceptedQty: number;
        defectQty: number;
        defectResolution: "NONE" | "REPLACE" | "DEDUCT_BILL";
        defectReason: string;
      }
    >
  >({});

  const fetchDeliveryData = () => {
    setLoading(true);
    try {
      const json = mockGetDeliveryData();
      setDeliveryOrders(json.deliveryOrders || []);
      setSalesOrders(json.salesOrders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryData();
  }, []);

  // เปิด Modal ออกใบส่งของ (คำนวณยอดที่ส่งได้ตามสต็อกที่มีจริง - Partial Delivery)
  const openCreateDOModal = (so: any) => {
    const initialQtyMap: Record<string, number> = {};
    for (const item of so.items) {
      const remaining =
        item.orderedQty - item.deliveredQty - item.cancelledDefectQty - item.inTransitQty;
      const availableStock = Math.max(
        0,
        item.product.stockOnHand - item.product.stockReserved
      );
      initialQtyMap[item.id] = Math.min(remaining, availableStock);
    }
    setShipQuantities(initialQtyMap);
    setDeliveryAddress(so.customer?.address || "");
    setDispatchNotes("");
    setCreatingFromSO(so);
  };

  const handleCreateDeliveryOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatingFromSO) return;
    setSubmitting(true);
    try {
      const payloadItems = creatingFromSO.items.map((it: any) => ({
        salesOrderItemId: it.id,
        productId: it.productId,
        shipQty: Number(shipQuantities[it.id] || 0),
      }));

      const res = mockCreateDeliveryOrder({
        salesOrderId: creatingFromSO.id,
        driverName,
        vehicleNo,
        deliveryAddress,
        notes: dispatchNotes,
        dispatchedBy: currentUser.name,
        items: payloadItems,
      });
      if (!res.ok) {
        alert(res.error || "ไม่สามารถออกใบส่งของได้");
      } else {
        setCreatingFromSO(null);
        fetchDeliveryData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // เปิด Modal ยืนยันส่งมอบ & จัดการของชำรุดหน้างาน
  const openConfirmModal = (doDoc: any) => {
    const map: Record<string, any> = {};
    for (const item of doDoc.items) {
      map[item.id] = {
        acceptedQty: item.shippedQty,
        defectQty: 0,
        defectResolution: "DEDUCT_BILL",
        defectReason: "",
      };
    }
    setDefectInputs(map);
    setCompletionNotes(doDoc.notes || "");
    setConfirmingDO(doDoc);
  };

  const handleDefectQtyChange = (doItem: any, newDefectQty: number) => {
    const clampedDefect = Math.max(0, Math.min(doItem.shippedQty, newDefectQty));
    const accepted = doItem.shippedQty - clampedDefect;
    setDefectInputs((prev) => ({
      ...prev,
      [doItem.id]: {
        ...prev[doItem.id],
        acceptedQty: accepted,
        defectQty: clampedDefect,
        defectResolution:
          clampedDefect > 0
            ? prev[doItem.id]?.defectResolution === "NONE"
              ? "DEDUCT_BILL"
              : prev[doItem.id]?.defectResolution || "DEDUCT_BILL"
            : "NONE",
      },
    }));
  };

  const handleConfirmDeliverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingDO) return;
    setSubmitting(true);
    try {
      const itemsPayload = confirmingDO.items.map((it: any) => ({
        deliveryOrderItemId: it.id,
        acceptedQty: defectInputs[it.id]?.acceptedQty ?? it.shippedQty,
        defectQty: defectInputs[it.id]?.defectQty ?? 0,
        defectResolution: defectInputs[it.id]?.defectResolution ?? "NONE",
        defectReason: defectInputs[it.id]?.defectReason ?? "",
      }));

      const res = mockConfirmDelivery({
        deliveryOrderId: confirmingDO.id,
        completedBy: currentUser.name,
        notes: completionNotes,
        items: itemsPayload,
      });
      if (!res.ok) {
        alert(res.error || "เกิดข้อผิดพลาด");
      } else {
        setConfirmingDO(null);
        fetchDeliveryData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // คัดกรองคำสั่งขายที่ยังมียอดค้างส่ง (Backorder > 0)
  const ordersWithBackorder = salesOrders.filter((so) =>
    so.items.some(
      (it: any) =>
        it.orderedQty - it.deliveredQty - it.cancelledDefectQty - it.inTransitQty > 0
    )
  );

  return (
    <div className="space-y-6">
      {/* หัวข้อหน้าระบบจัดส่ง */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ระบบการจัดส่งที่ยืดหยุ่น & จัดการของชำรุดหน้างาน (Smart Delivery & Defect Handling)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            รองรับการทยอยส่งของตามสต็อกที่มี (Partial Delivery) บันทึกยอด &ldquo;ค้างส่ง&rdquo; อัตโนมัติ และบันทึกของชำรุดหน้างานเพื่อส่งเคลมหรือหักลดหนี้งวดสุดท้าย
          </p>
        </div>
        {isReadOnly && (
          <span className="px-3.5 py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold">
            โหมดดูข้อมูลอย่างเดียว (เจ้าของกิจการ)
          </span>
        )}
      </div>

      {/* ส่วนที่ 1: รายการคำสั่งขายที่รอจัดส่ง / มีสินค้าค้างส่ง (Backorder Queue) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              1. รายการคำสั่งขายที่รอจัดส่ง / มียอดค้างส่ง (Backorder & Partial Delivery)
            </h2>
            <p className="text-xs text-slate-500">
              หากสต็อกมีไม่พอ สามารถกดออกใบส่งของเพื่อส่งเท่าที่มีไปก่อนได้ ระบบจะเก็บยอดที่เหลือเป็นสถานะ &ldquo;ค้างส่ง&rdquo; เพื่อรอของล็อตใหม่
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
            ค้างจัดส่ง {ordersWithBackorder.length} ออเดอร์
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">กำลังโหลดข้อมูล...</div>
        ) : ordersWithBackorder.length === 0 ? (
          <div className="p-6 text-center text-xs text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
            ไม่มีรายการค้างส่งในขณะนี้ (จัดส่งครบทุกออเดอร์แล้ว)
          </div>
        ) : (
          <div className="space-y-4">
            {ordersWithBackorder.map((so) => {
              const depositPaid = so.invoices?.some(
                (i: any) => i.status === "PAID"
              );

              return (
                <div
                  key={so.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-indigo-700">
                          {so.orderNo}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {so.customer?.name}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            depositPaid
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {depositPaid
                            ? "รับชำระเงิน/มัดจำแล้ว (พร้อมจัดส่ง)"
                            : "รอรับชำระเงินงวดแรก"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        สถานที่จัดส่ง: {so.customer?.address}
                      </div>
                    </div>

                    {!isReadOnly && (
                      <button
                        onClick={() => openCreateDOModal(so)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        ออกใบส่งของ (ทยอยส่งตามสต็อกได้)
                      </button>
                    )}
                  </div>

                  {/* ตารางตรวจสอบยอดค้างส่ง vs สต็อกพร้อมส่ง */}
                  <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                          <th className="py-2 px-3">สินค้า (หน่วย: แพ็ก)</th>
                          <th className="py-2 px-3 text-center">สั่งซื้อทั้งหมด</th>
                          <th className="py-2 px-3 text-center">ส่งสำเร็จแล้ว</th>
                          <th className="py-2 px-3 text-center">กำลังวิ่งส่ง</th>
                          <th className="py-2 px-3 text-center">หักของเสีย</th>
                          <th className="py-2 px-3 text-center">ยอดค้างส่ง (รอออกใบส่งของ)</th>
                          <th className="py-2 px-3 text-center">สต็อกพร้อมส่งในคลัง</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {so.items.map((it: any) => {
                          const remaining =
                            it.orderedQty -
                            it.deliveredQty -
                            it.cancelledDefectQty -
                            it.inTransitQty;
                          const availStock = Math.max(
                            0,
                            it.product.stockOnHand - it.product.stockReserved
                          );
                          const isShortStock = remaining > availStock;

                          return (
                            <tr key={it.id}>
                              <td className="py-2 px-3 font-semibold text-slate-900">
                                {it.product.sku} - {it.product.name}
                              </td>
                              <td className="py-2 px-3 text-center">{it.orderedQty} แพ็ก</td>
                              <td className="py-2 px-3 text-center text-emerald-700 font-semibold">
                                {it.deliveredQty} แพ็ก
                              </td>
                              <td className="py-2 px-3 text-center text-blue-700 font-semibold">
                                {it.inTransitQty > 0 ? `${it.inTransitQty} แพ็ก` : "-"}
                              </td>
                              <td className="py-2 px-3 text-center text-rose-600">
                                {it.cancelledDefectQty > 0
                                  ? `${it.cancelledDefectQty} แพ็ก`
                                  : "-"}
                              </td>
                              <td className="py-2 px-3 text-center">
                                {remaining > 0 ? (
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                                    ค้างส่ง {remaining} แพ็ก
                                  </span>
                                ) : (
                                  <span className="text-emerald-600 font-semibold">ครบแล้ว</span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-lg font-bold ${
                                    isShortStock && remaining > 0
                                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                                      : "bg-emerald-50 text-emerald-700"
                                  }`}
                                >
                                  มี {availStock} แพ็ก
                                </span>
                                {isShortStock && remaining > 0 && (
                                  <span className="ml-1.5 text-[11px] text-amber-700 font-medium">
                                    (ส่งก่อน {availStock} แพ็ก ค้างส่ง {remaining - availStock} แพ็ก)
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ส่วนที่ 2: รายการใบส่งของทั้งหมด & การยืนยันส่งมอบ / จัดการของชำรุดหน้างาน */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Truck className="w-4 h-4 text-indigo-600" />
            2. รายการใบส่งของ (Delivery Notes) & บันทึกผลส่งมอบ / ของชำรุดหน้างาน
          </h2>
          <p className="text-xs text-slate-500">
            เมื่อกดยืนยันส่งมอบสำเร็จ ระบบจะตัดสต็อกอัตโนมัติทันที หากมีของชำรุดหน้างาน สามารถเลือกตั้งเป็นค้างส่งหรือหักลดราคาในใบวางบิลงวดสุดท้ายได้ทันที
          </p>
        </div>

        <div className="space-y-4">
          {deliveryOrders.map((doDoc) => {
            const isTransit = doDoc.status === "IN_TRANSIT";
            return (
              <div
                key={doDoc.id}
                className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                  isTransit
                    ? "border-amber-300 bg-amber-50/30"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {doDoc.deliveryNo}
                      </span>
                      <span className="text-xs text-slate-500">
                        (อ้างอิงใบสั่งขาย: {doDoc.salesOrder?.orderNo})
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          isTransit
                            ? "bg-amber-100 text-amber-900 border-amber-300"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {isTransit
                          ? "กำลังจัดส่ง (จองสต็อกไว้แล้ว - รอยืนยันหน้างาน)"
                          : "ส่งมอบสำเร็จ (ตัดสต็อกอัตโนมัติแล้ว)"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      ลูกค้า: <strong>{doDoc.salesOrder?.customer?.name}</strong> • พนักงานขับรถ:{" "}
                      {doDoc.driverName} ({doDoc.vehicleNo}) • ออกเอกสารเมื่อ:{" "}
                      {formatDateTimeThai(doDoc.dispatchedAt)}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/documents?type=DELIVERY&id=${doDoc.id}`}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5 text-indigo-600" />
                      พิมพ์ PDF ใบส่งของ
                    </Link>

                    {isTransit && !isReadOnly && (
                      <button
                        onClick={() => openConfirmModal(doDoc)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <PackageCheck className="w-4 h-4" />
                        ยืนยันส่งมอบ / บันทึกของชำรุดหน้างาน
                      </button>
                    )}
                  </div>
                </div>

                {/* ตารางรายการสินค้าในใบส่งของ */}
                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3">รายการสินค้า</th>
                        <th className="py-2 px-3 text-center">จำนวนที่นำส่ง (แพ็ก)</th>
                        <th className="py-2 px-3 text-center">ลูกค้ารับของดี (แพ็ก)</th>
                        <th className="py-2 px-3 text-center">ชำรุด/ปฏิเสธรับ (แพ็ก)</th>
                        <th className="py-2 px-3">การจัดการของชำรุดหน้างาน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {doDoc.items.map((it: any) => (
                        <tr key={it.id}>
                          <td className="py-2 px-3 font-semibold text-slate-900">
                            {it.product?.sku} - {it.product?.name}
                          </td>
                          <td className="py-2 px-3 text-center font-bold">
                            {it.shippedQty} แพ็ก
                          </td>
                          <td className="py-2 px-3 text-center text-emerald-700 font-bold">
                            {isTransit ? "-" : `${it.acceptedQty} แพ็ก`}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {it.defectQty > 0 ? (
                              <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                                ชำรุด {it.defectQty} แพ็ก
                              </span>
                            ) : (
                              <span className="text-slate-400">0 แพ็ก</span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-slate-600">
                            {it.defectQty > 0 ? (
                              <div>
                                <span
                                  className={`font-semibold ${
                                    it.defectResolution === "DEDUCT_BILL"
                                      ? "text-rose-700"
                                      : "text-amber-700"
                                  }`}
                                >
                                  {it.defectResolution === "DEDUCT_BILL"
                                    ? "• หักลดราคาในใบวางบิลงวดสุดท้ายทันที"
                                    : "• ตั้งเป็นยอดค้างส่งเพื่อส่งของใหม่ทดแทน"}
                                </span>
                                {it.defectReason && (
                                  <span className="text-slate-500 ml-1">
                                    ({it.defectReason})
                                  </span>
                                )}
                              </div>
                            ) : isTransit ? (
                              <span className="text-amber-700">รอตรวจรับหน้างาน</span>
                            ) : (
                              <span className="text-emerald-700">ส่งมอบครบสมบูรณ์</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal 1: ออกใบส่งของใหม่ (Partial Delivery) */}
      {creatingFromSO && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-xl overflow-hidden my-8">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  ออกใบส่งของ (Delivery Note) - อ้างอิง {creatingFromSO.orderNo}
                </h3>
                <p className="text-xs text-slate-300">
                  ทยอยส่งของเท่าที่มีในคลังได้ ยอดที่เหลือระบบจะบันทึกเป็น &ldquo;ค้างส่ง (Backorder)&rdquo; อัตโนมัติ
                </p>
              </div>
              <button onClick={() => setCreatingFromSO(null)}>
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreateDeliveryOrder} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ชื่อพนักงานขับรถ / ผู้ส่งของ
                  </label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ทะเบียนรถขนส่ง
                  </label>
                  <input
                    type="text"
                    value={vehicleNo}
                    onChange={(e) => setVehicleNo(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  สถานที่จัดส่งลูกค้า
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">สินค้า</th>
                      <th className="py-2.5 px-3 text-center">ยอดค้างส่ง</th>
                      <th className="py-2.5 px-3 text-center">สต็อกพร้อมส่ง</th>
                      <th className="py-2.5 px-3 text-center w-36">จำนวนที่ส่งรอบนี้ (แพ็ก)</th>
                      <th className="py-2.5 px-3 text-center">คงเหลือค้างส่งหลังรอบนี้</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {creatingFromSO.items.map((it: any) => {
                      const remaining =
                        it.orderedQty -
                        it.deliveredQty -
                        it.cancelledDefectQty -
                        it.inTransitQty;
                      const avail = Math.max(
                        0,
                        it.product.stockOnHand - it.product.stockReserved
                      );
                      const maxCanShip = Math.min(remaining, avail);
                      const currentShip = Number(shipQuantities[it.id] || 0);
                      const leftOver = Math.max(0, remaining - currentShip);

                      return (
                        <tr key={it.id}>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                            {it.product.name}
                            <div className="text-[10px] text-slate-400">{it.product.sku}</div>
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-amber-800">
                            {remaining} แพ็ก
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-emerald-700">
                            {avail} แพ็ก
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              min={0}
                              max={maxCanShip}
                              disabled={maxCanShip === 0}
                              value={currentShip}
                              onChange={(e) =>
                                setShipQuantities({
                                  ...shipQuantities,
                                  [it.id]: Math.min(
                                    maxCanShip,
                                    Math.max(0, Number(e.target.value))
                                  ),
                                })
                              }
                              className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-center font-bold"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {leftOver > 0 ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                                ค้างส่ง {leftOver} แพ็ก
                              </span>
                            ) : (
                              <span className="text-emerald-600 font-semibold">ส่งครบ</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  หมายเหตุใบส่งของ
                </label>
                <input
                  type="text"
                  value={dispatchNotes}
                  onChange={(e) => setDispatchNotes(e.target.value)}
                  placeholder="เช่น ทยอยส่งของล็อตที่ 1 ตามสต็อกที่มี..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCreatingFromSO(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm"
                >
                  {submitting ? "กำลังสร้างใบส่งของ..." : "ยืนยันออกใบส่งของ & จองสต็อก"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: ยืนยันส่งมอบ & จัดการของชำรุดหน้างาน (Smart Defect Handling) */}
      {confirmingDO && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-xl overflow-hidden my-8">
            <div className="p-5 bg-emerald-700 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  ยืนยันการส่งมอบสินค้า & จัดการของชำรุดหน้างาน ({confirmingDO.deliveryNo})
                </h3>
                <p className="text-xs text-emerald-100">
                  ระบบจะตัดสต็อกอัตโนมัติทันที หากมีสินค้าเสียหายหน้างาน สามารถเลือกตั้งค้างส่งเพื่อส่งใหม่ หรือหักลดราคาในใบวางบิลงวดสุดท้ายได้ทันที
                </p>
              </div>
              <button onClick={() => setConfirmingDO(null)}>
                <X className="w-5 h-5 text-emerald-200 hover:text-white" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmDeliverySubmit}
              className="p-6 space-y-5 text-xs max-h-[82vh] overflow-y-auto"
            >
              <div className="space-y-4">
                {confirmingDO.items.map((doItem: any) => {
                  const state = defectInputs[doItem.id] || {
                    acceptedQty: doItem.shippedQty,
                    defectQty: 0,
                    defectResolution: "DEDUCT_BILL",
                    defectReason: "",
                  };
                  const unitPrice = doItem.salesOrderItem?.unitPrice || 0;
                  const deductionTHB = state.defectQty * unitPrice;

                  return (
                    <div
                      key={doItem.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {doItem.product?.sku} - {doItem.product?.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            ราคาต่อแพ็ก: {formatTHB(unitPrice)} บาท • จำนวนที่นำส่งรอบนี้:{" "}
                            <strong className="text-slate-900">
                              {doItem.shippedQty} แพ็ก
                            </strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                              รับของดีจริง (แพ็ก)
                            </label>
                            <input
                              type="number"
                              readOnly
                              value={state.acceptedQty}
                              className="w-24 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-center font-bold text-emerald-900"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-rose-700 mb-1">
                              ชำรุด/ปฏิเสธรับ (แพ็ก)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={doItem.shippedQty}
                              value={state.defectQty}
                              onChange={(e) =>
                                handleDefectQtyChange(doItem, Number(e.target.value))
                              }
                              className="w-24 rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 text-center font-bold text-rose-700"
                            />
                          </div>
                        </div>
                      </div>

                      {/* ตัวเลือกการจัดการของชำรุดหน้างาน แสดงเมื่อ defectQty > 0 */}
                      {state.defectQty > 0 && (
                        <div className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200 space-y-3">
                          <div className="font-bold text-rose-900 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                            พบสินค้าชำรุด/ลูกค้าปฏิเสธรับจำนวน {state.defectQty} แพ็ก — เลือกวิธีจัดการหน้างาน:
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <label
                              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-all ${
                                state.defectResolution === "DEDUCT_BILL"
                                  ? "bg-white border-rose-500 ring-2 ring-rose-500/20"
                                  : "bg-white/60 border-slate-200"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`res-${doItem.id}`}
                                checked={state.defectResolution === "DEDUCT_BILL"}
                                onChange={() =>
                                  setDefectInputs((prev) => ({
                                    ...prev,
                                    [doItem.id]: {
                                      ...prev[doItem.id],
                                      defectResolution: "DEDUCT_BILL",
                                    },
                                  }))
                                }
                                className="mt-0.5"
                              />
                              <div>
                                <div className="font-bold text-slate-900 flex items-center gap-1">
                                  <FileMinus className="w-3.5 h-3.5 text-rose-600" />
                                  หักลดราคาในใบวางบิลงวดสุดท้ายทันที
                                </div>
                                <p className="text-[11px] text-slate-600 mt-0.5">
                                  ไม่ส่งของซ้ำ และปรับลดยอดเงินในใบวางบิลงวดสุดท้ายลง{" "}
                                  <strong className="text-rose-700">
                                    -{formatTHB(deductionTHB)} บาท
                                  </strong>{" "}
                                  (ก่อน VAT) อัตโนมัติ
                                </p>
                              </div>
                            </label>

                            <label
                              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-all ${
                                state.defectResolution === "REPLACE"
                                  ? "bg-white border-amber-500 ring-2 ring-amber-500/20"
                                  : "bg-white/60 border-slate-200"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`res-${doItem.id}`}
                                checked={state.defectResolution === "REPLACE"}
                                onChange={() =>
                                  setDefectInputs((prev) => ({
                                    ...prev,
                                    [doItem.id]: {
                                      ...prev[doItem.id],
                                      defectResolution: "REPLACE",
                                    },
                                  }))
                                }
                                className="mt-0.5"
                              />
                              <div>
                                <div className="font-bold text-slate-900 flex items-center gap-1">
                                  <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                                  ตั้งเป็นยอด &ldquo;ค้างส่ง&rdquo; เพื่อส่งของใหม่ทดแทน
                                </div>
                                <p className="text-[11px] text-slate-600 mt-0.5">
                                  นำยอด {state.defectQty} แพ็ก กลับเข้าสถานะ &ldquo;ค้างส่ง (Backorder)&rdquo; เพื่อออกใบส่งของเคลมให้ลูกค้าในรอบถัดไป
                                </p>
                              </div>
                            </label>
                          </div>

                          <div>
                            <label className="block font-semibold text-rose-900 mb-1">
                              ระบุสาเหตุความเสียหาย (บันทึกในใบส่งของและคลังของเสีย)
                            </label>
                            <input
                              type="text"
                              value={state.defectReason}
                              onChange={(e) =>
                                setDefectInputs((prev) => ({
                                  ...prev,
                                  [doItem.id]: {
                                    ...prev[doItem.id],
                                    defectReason: e.target.value,
                                  },
                                }))
                              }
                              placeholder="เช่น กล่องเปียกน้ำ, แพ็กฉีกขาดจากการขนส่ง..."
                              className="w-full rounded-lg border border-rose-300 bg-white px-3 py-1.5"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  บันทึกผลการส่งมอบเพิ่มเติม
                </label>
                <input
                  type="text"
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="ระบุชื่อผู้เซ็นรับของ หรือรายละเอียดหน้างาน..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setConfirmingDO(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm"
                >
                  {submitting
                    ? "กำลังบันทึกและตัดสต็อก..."
                    : "ยืนยันส่งมอบสำเร็จ & ตัดสต็อกอัตโนมัติ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
