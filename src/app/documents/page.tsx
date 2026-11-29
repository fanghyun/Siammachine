"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAppAuth } from "@/components/AppShell";
import {
  formatTHB,
  formatDateThai,
  thaiBahtText,
} from "@/lib/format";
import { mockGetDocumentData } from "@/lib/mock-store";
import { Printer, ArrowLeft, Pencil } from "lucide-react";

function DocumentViewerContent() {
  const { currentUser } = useAppAuth();
  const isReadOnly = currentUser.role === "SUPER_ADMIN";
  const searchParams = useSearchParams();
  const router = useRouter();
  const type = searchParams.get("type") || "QUOTATION";
  const id = searchParams.get("id") || "";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ชื่อในช่องลายเซ็นท้ายเอกสาร (สามารถแก้ไขได้ก่อนพิมพ์ PDF)
  const [recipientSignerName, setRecipientSignerName] = useState("");
  const [staffSignerName, setStaffSignerName] = useState("");
  const [approverSignerName, setApproverSignerName] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    try {
      const json: any = mockGetDocumentData(type, id);
      setData(json);
      if (type === "QUOTATION" && json.order) {
        setRecipientSignerName(
          json.order.customer?.contactPerson || json.order.customer?.name || ""
        );
        setStaffSignerName(json.order.createdBy || "");
      } else if ((type === "INVOICE" || type === "RECEIPT") && json.invoice) {
        const ord = json.invoice.salesOrder;
        setRecipientSignerName(
          ord?.customer?.contactPerson || ord?.customer?.name || ""
        );
        setStaffSignerName(
          type === "RECEIPT"
            ? json.invoice.paidBy || ord?.createdBy || ""
            : ord?.createdBy || ""
        );
      } else if (type === "DELIVERY" && json.deliveryOrder) {
        const ord = json.deliveryOrder.salesOrder;
        setRecipientSignerName(
          ord?.customer?.contactPerson || ord?.customer?.name || ""
        );
        setStaffSignerName(
          json.deliveryOrder.driverName || json.deliveryOrder.dispatchedBy || ""
        );
      }
    } finally {
      setLoading(false);
    }
  }, [type, id]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        กำลังจัดเตรียมเอกสารมาตรฐาน A4 สำหรับพิมพ์ PDF...
      </div>
    );
  }

  if (!data || data.error) {
    return (
      <div className="p-12 text-center text-rose-600">
        ไม่พบข้อมูลเอกสารที่ระบุ ({data?.error})
      </div>
    );
  }

  const company = data.company || {
    companyName: "บริษัท สยามเครื่องเขียน ซัพพลาย จำกัด (สำนักงานใหญ่)",
    taxId: "0105568012345",
    address: "88/9 ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310",
    phone: "02-123-4567",
    email: "sales@siamstationery.co.th",
    bankName: "ธนาคารกสิกรไทย",
    bankAccountNo: "012-3-45678-9",
    bankAccountName: "บจก. สยามเครื่องเขียน ซัพพลาย",
  };

  // แยกข้อมูลตามประเภทเอกสารทั้ง 4 แบบ
  let docTitleTH = "";
  let docTitleEN = "";
  let docNo = "";
  let docDate: any = null;
  let refOrderNo = "";
  let customer: any = null;
  let vatType = "EXCLUSIVE";
  let paymentTerm = "FULL_100";
  let subTotal = 0;
  let vatAmount = 0;
  let grandTotal = 0;
  let defectDeductionAmount = 0;
  let orderItems: any[] = [];
  let deliveryOrder: any = null;
  let invoice: any = null;

  if (type === "QUOTATION" && data.order) {
    const order = data.order;
    docTitleTH = "ใบเสนอราคา";
    docTitleEN = "QUOTATION";
    docNo = order.quotationNo;
    docDate = order.createdAt;
    refOrderNo = order.orderNo;
    customer = order.customer;
    vatType = order.vatType;
    paymentTerm = order.paymentTerm;
    subTotal = order.originalSubTotal;
    vatAmount = order.originalVatAmount;
    grandTotal = order.originalGrandTotal;
    orderItems = order.items;
  } else if ((type === "INVOICE" || type === "RECEIPT") && data.invoice) {
    invoice = data.invoice;
    const order = invoice.salesOrder;
    customer = order.customer;
    vatType = order.vatType;
    paymentTerm = order.paymentTerm;
    refOrderNo = `${order.orderNo} (อ้างอิง ${order.quotationNo})`;
    subTotal = invoice.subTotal;
    vatAmount = invoice.vatAmount;
    grandTotal = invoice.grandTotal;
    defectDeductionAmount = invoice.defectDeductionAmount;
    orderItems = order.items;

    if (type === "INVOICE") {
      docTitleTH =
        invoice.type === "DEPOSIT_50"
          ? "ใบแจ้งหนี้เงินมัดจำ (งวดที่ 1 - 50%)"
          : invoice.type === "FINAL_50"
          ? "ใบแจ้งหนี้ / ใบวางบิล (งวดสุดท้าย 50%)"
          : "ใบแจ้งหนี้ / ใบวางบิล (ชำระเต็ม 100%)";
      docTitleEN = "INVOICE / BILLING NOTE";
      docNo = invoice.invoiceNo;
      docDate = invoice.createdAt;
    } else {
      docTitleTH = "ใบเสร็จรับเงิน / ใบกำกับภาษี";
      docTitleEN = "OFFICIAL RECEIPT / TAX INVOICE";
      docNo = invoice.receiptNo || invoice.invoiceNo;
      docDate = invoice.paidAt || invoice.createdAt;
    }
  } else if (type === "DELIVERY" && data.deliveryOrder) {
    deliveryOrder = data.deliveryOrder;
    const order = deliveryOrder.salesOrder;
    docTitleTH = "ใบส่งของ / ใบตรวจรับสินค้า";
    docTitleEN = "DELIVERY NOTE";
    docNo = deliveryOrder.deliveryNo;
    docDate = deliveryOrder.dispatchedAt;
    refOrderNo = order.orderNo;
    customer = order.customer;
  }

  const handlePrint = () => {
    const prevTitle = document.title;
    if (docNo) {
      document.title = docNo;
    }
    window.print();
    document.title = prevTitle;
  };

  return (
    <div className="space-y-5">
      {/* แถบเครื่องมือด้านบน (ซ่อนเวลาสั่งพิมพ์ PDF) */}
      <div className="no-print bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              ย้อนกลับ
            </button>
            <div>
              <div className="text-sm font-bold text-slate-900">
                ตัวอย่างก่อนพิมพ์ PDF: {docTitleTH} ({docNo})
              </div>
              <div className="text-xs text-slate-500">
                {isReadOnly
                  ? "โหมดดูเอกสารอย่างเดียว (เจ้าของกิจการ)"
                  : "สามารถแก้ไขชื่อผู้รับในช่องลายเซ็นด้านล่างได้เลย แล้วกดปุ่ม “พิมพ์เอกสาร / บันทึกเป็นไฟล์ PDF”"}
              </div>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center gap-2 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            พิมพ์เอกสาร / บันทึกเป็นไฟล์ PDF
          </button>
        </div>

        {/* แถบแก้ไขชื่อในช่องลายเซ็นท้ายเอกสาร (ซ่อนในโหมดดูอย่างเดียวของเจ้าของกิจการ) */}
        {!isReadOnly && (
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Pencil className="w-3 h-3 text-indigo-600" />
              ชื่อผู้รับ ({type === "DELIVERY" ? "ผู้ตรวจรับสินค้า / ลูกค้า" : "ผู้รับเอกสาร / ลูกค้า"})
            </label>
            <input
              type="text"
              value={recipientSignerName}
              onChange={(e) => setRecipientSignerName(e.target.value)}
              placeholder="พิมพ์ชื่อผู้รับ หรือเว้นว่างเพื่อเซ็นด้วยลายมือ..."
              className="w-full rounded-xl border border-indigo-300 bg-indigo-50/30 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              ชื่อ{type === "DELIVERY" ? "ผู้จัดส่งสินค้า" : type === "RECEIPT" ? "ผู้รับเงิน" : "ผู้จัดทำเอกสาร"}
            </label>
            <input
              type="text"
              value={staffSignerName}
              onChange={(e) => setStaffSignerName(e.target.value)}
              placeholder="พิมพ์ชื่อพนักงาน หรือเว้นว่าง..."
              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              ชื่อผู้อนุมัติเอกสาร
            </label>
            <input
              type="text"
              value={approverSignerName}
              onChange={(e) => setApproverSignerName(e.target.value)}
              placeholder="พิมพ์ชื่อผู้อนุมัติ หรือเว้นว่าง..."
              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        )}
      </div>

      {/* กระดาษเอกสารมาตรฐาน A4 */}
      <div className="print-sheet bg-white max-w-[210mm] mx-auto p-8 sm:p-10 rounded-2xl border border-slate-300 shadow-md text-slate-900 space-y-6">
        {/* ส่วนหัวกระดาษ: โลโก้ + ข้อมูลบริษัท & ชื่อเอกสาร */}
        <div className="flex justify-between items-start gap-6 border-b-2 border-slate-900 pb-5">
          <div className="flex items-start gap-4 max-w-lg">
            <img
              src="/logo.jpg"
              alt="สยามเครื่องเขียน ซัพพลาย"
              className="h-20 w-auto object-contain shrink-0"
            />
            <div className="space-y-1">
              <div className="text-lg font-bold text-slate-900">{company.companyName}</div>
              <div className="text-xs text-slate-600 leading-relaxed">{company.address}</div>
              <div className="text-xs text-slate-600">
                เลขประจำตัวผู้เสียภาษี: <strong>{company.taxId}</strong> • โทร: {company.phone}
              </div>
              <div className="text-xs text-slate-600">อีเมล: {company.email}</div>
            </div>
          </div>

          <div className="text-right space-y-1">
            <div className="inline-block px-4 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-base">
              {docTitleTH}
            </div>
            <div className="text-[11px] font-bold tracking-widest text-slate-500">
              {docTitleEN}
            </div>
            <div className="text-xs pt-1">
              <span className="text-slate-500">เลขที่เอกสาร: </span>
              <strong className="font-mono text-sm">{docNo}</strong>
            </div>
            <div className="text-xs">
              <span className="text-slate-500">วันที่เอกสาร: </span>
              <strong>{formatDateThai(docDate)}</strong>
            </div>
            <div className="text-xs">
              <span className="text-slate-500">อ้างอิงเลขที่ใบสั่งขาย: </span>
              <strong className="font-mono">{refOrderNo}</strong>
            </div>
          </div>
        </div>

        {/* ข้อมูลลูกค้า & เงื่อนไขเอกสาร */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl border border-slate-300 space-y-1">
            <div className="font-bold text-slate-500 uppercase text-[10px]">
              ลูกค้า / นามผู้ซื้อ (Customer)
            </div>
            <div className="font-bold text-sm text-slate-900">{customer?.name}</div>
            <div className="text-slate-700">{customer?.address}</div>
            <div className="text-slate-600 pt-1">
              เลขประจำตัวผู้เสียภาษี: <strong>{customer?.taxId || "-"}</strong> • โทร:{" "}
              {customer?.phone}
            </div>
            {customer?.contactPerson && (
              <div className="text-slate-600">ผู้ติดต่อ: {customer.contactPerson}</div>
            )}
          </div>

          <div className="p-3.5 rounded-xl border border-slate-300 space-y-1.5">
            <div className="font-bold text-slate-500 uppercase text-[10px]">
              รายละเอียดและเงื่อนไข (Document Details)
            </div>
            {type === "DELIVERY" ? (
              <>
                <div>
                  <span className="text-slate-500">สถานะการจัดส่ง: </span>
                  <strong>
                    {deliveryOrder.status === "COMPLETED"
                      ? "ส่งมอบสำเร็จ (ตัดสต็อกแล้ว)"
                      : "อยู่ระหว่างการจัดส่ง"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">พนักงานขับรถ/ผู้ส่ง: </span>
                  <strong>{deliveryOrder.driverName || "-"}</strong> ({deliveryOrder.vehicleNo})
                </div>
                <div>
                  <span className="text-slate-500">สถานที่จัดส่ง: </span>
                  <span>{deliveryOrder.deliveryAddress}</span>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="text-slate-500">เงื่อนไขการชำระเงิน: </span>
                  <strong>
                    {paymentTerm === "SPLIT_50_50"
                      ? "แบ่งชำระ 2 งวด (มัดจำ 50% / ส่งของครบ 50%)"
                      : "ชำระเต็มจำนวน 100%"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">รูปแบบการคำนวณภาษี: </span>
                  <strong>
                    {vatType === "EXCLUSIVE"
                      ? "แยกภาษีมูลค่าเพิ่ม (Exclude VAT 7%)"
                      : vatType === "INCLUSIVE"
                      ? "รวมภาษีมูลค่าเพิ่มแล้ว (Include VAT 7%)"
                      : "ไม่มีภาษีมูลค่าเพิ่ม"}
                  </strong>
                </div>
                {type === "RECEIPT" && invoice && (
                  <div className="text-emerald-800 font-semibold pt-1">
                    ชำระโดย: {invoice.paymentMethod} • อ้างอิง: {invoice.paymentReference || "-"} (อ้างอิงใบแจ้งหนี้ {invoice.invoiceNo})
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ตารางรายการสินค้า (สำหรับใบส่งของ vs ใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จ) */}
        {type === "DELIVERY" && deliveryOrder ? (
          <div className="space-y-3">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 border-b border-slate-300">
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-12">
                    ลำดับ
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-left">
                    รหัส / รายการสินค้า (หน่วย: แพ็ก)
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                    จำนวนนำส่ง
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                    รับของจริง
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                    ชำรุด/ตีกลับ
                  </th>
                  <th className="py-2.5 px-3 text-left">หมายเหตุการตรวจรับหน้างาน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {deliveryOrder.items.map((it: any, index: number) => (
                  <tr key={it.id}>
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center">
                      {index + 1}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-300">
                      <div className="font-bold">{it.product?.name}</div>
                      <div className="text-[10px] text-slate-500">
                        รหัส: {it.product?.sku} • {it.product?.packDescription}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-bold">
                      {it.shippedQty} แพ็ก
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-bold text-emerald-800">
                      {deliveryOrder.status === "COMPLETED"
                        ? `${it.acceptedQty} แพ็ก`
                        : "........ แพ็ก"}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-bold text-rose-700">
                      {deliveryOrder.status === "COMPLETED"
                        ? `${it.defectQty} แพ็ก`
                        : "........ แพ็ก"}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {it.defectQty > 0 ? (
                        <span>
                          ชำรุด {it.defectQty} แพ็ก (
                          {it.defectResolution === "DEDUCT_BILL"
                            ? "หักลดหนี้งวดสุดท้าย"
                            : "ตั้งค้างส่งเพื่อส่งเคลม"}
                          {it.defectReason ? ` - ${it.defectReason}` : ""})
                        </span>
                      ) : deliveryOrder.status === "COMPLETED" ? (
                        "รับสินค้าครบสมบูรณ์"
                      ) : (
                        ""
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {deliveryOrder.notes && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs">
                <strong>หมายเหตุใบส่งของ:</strong> {deliveryOrder.notes}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 border-b border-slate-300">
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-12">
                    ลำดับ
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-left">
                    รหัส / รายการสินค้าเครื่องเขียน
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                    จำนวนสั่ง
                  </th>
                  {type !== "QUOTATION" && (
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                      หักของชำรุด
                    </th>
                  )}
                  <th className="py-2.5 px-3 border-r border-slate-300 text-center w-24">
                    จำนวนสุทธิ
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-300 text-right w-28">
                    ราคา/แพ็ก (บาท)
                  </th>
                  <th className="py-2.5 px-3 text-right w-32">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orderItems.map((it: any, index: number) => {
                  const defectDeducted =
                    type === "QUOTATION" ? 0 : it.cancelledDefectQty || 0;
                  const netQty = it.orderedQty - defectDeducted;
                  return (
                    <tr key={it.id}>
                      <td className="py-2.5 px-3 border-r border-slate-300 text-center">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-300">
                        <div className="font-bold">{it.product?.name}</div>
                        <div className="text-[10px] text-slate-500">
                          รหัส: {it.product?.sku} • {it.product?.packDescription}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-300 text-center">
                        {it.orderedQty} แพ็ก
                      </td>
                      {type !== "QUOTATION" && (
                        <td className="py-2.5 px-3 border-r border-slate-300 text-center text-rose-700">
                          {defectDeducted > 0 ? `-${defectDeducted} แพ็ก` : "-"}
                        </td>
                      )}
                      <td className="py-2.5 px-3 border-r border-slate-300 text-center font-bold">
                        {netQty} แพ็ก
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-300 text-right">
                        {formatTHB(it.unitPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {formatTHB(netQty * it.unitPrice)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* สรุปยอดเงินและตัวอักษรภาษาไทย */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              <div className="sm:col-span-7 space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 font-bold text-slate-900">
                  จำนวนเงินตัวอักษร: ({thaiBahtText(grandTotal)})
                </div>

                {invoice?.notes && (
                  <div className="p-3 rounded-xl border border-slate-200 text-slate-700">
                    <strong>หมายเหตุเอกสาร:</strong> {invoice.notes}
                  </div>
                )}

                <div className="p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600">
                  <strong>ข้อมูลการชำระเงินโอนเข้าบัญชีธนาคาร:</strong>
                  <div>
                    {company.bankName} • เลขที่บัญชี: <strong>{company.bankAccountNo}</strong> •
                    ชื่อบัญชี: {company.bankAccountName}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-5 border border-slate-300 rounded-xl overflow-hidden text-xs">
                {invoice?.type === "DEPOSIT_50" && (
                  <div className="p-2.5 bg-indigo-50 border-b border-slate-300 text-indigo-900 font-semibold text-center">
                    เรียกเก็บงวดที่ 1: เงินมัดจำ 50%
                  </div>
                )}
                {invoice?.type === "FINAL_50" && (
                  <div className="p-2.5 bg-amber-50 border-b border-slate-300 text-amber-900 font-semibold text-center">
                    เรียกเก็บงวดที่ 2: ส่วนที่เหลือ 50% (หลังส่งของครบ)
                  </div>
                )}
                {defectDeductionAmount > 0 && (
                  <div className="flex justify-between py-2 px-3 border-b border-slate-200 text-rose-700 bg-rose-50/50">
                    <span>หักลดหนี้สินค้าชำรุดหน้างาน:</span>
                    <span className="font-bold">
                      -{formatTHB(defectDeductionAmount)} บาท
                    </span>
                  </div>
                )}
                <div className="flex justify-between py-2 px-3 border-b border-slate-200">
                  <span className="text-slate-600">มูลค่าก่อนภาษีมูลค่าเพิ่ม:</span>
                  <span className="font-semibold">{formatTHB(subTotal)} บาท</span>
                </div>
                <div className="flex justify-between py-2 px-3 border-b border-slate-200">
                  <span className="text-slate-600">ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
                  <span className="font-semibold">{formatTHB(vatAmount)} บาท</span>
                </div>
                <div className="flex justify-between py-3 px-3 bg-slate-900 text-white font-bold text-sm">
                  <span>ยอดเงินสุทธิทั้งสิ้น:</span>
                  <span>{formatTHB(grandTotal)} บาท</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ช่องลงนามท้ายเอกสาร (คลิกแก้ไขชื่อผู้รับในกระดาษได้โดยตรง) */}
        <div className="grid grid-cols-3 gap-6 pt-10 text-xs text-center">
          <div className="space-y-6 border-t border-slate-300 pt-3">
            <div className="font-semibold text-slate-700">
              {type === "DELIVERY" ? "ผู้ตรวจรับสินค้า / ลูกค้า" : "ผู้สั่งซื้อ / ผู้รับเอกสาร"}
            </div>
            <div className="space-y-1.5 text-slate-500">
              <div>ลงชื่อ ......................................................</div>
              <div className="flex items-center justify-center gap-1">
                <span>(</span>
                {!isReadOnly && (
                  <input
                    type="text"
                    value={recipientSignerName}
                    onChange={(e) => setRecipientSignerName(e.target.value)}
                    placeholder="คลิกพิมพ์ชื่อผู้รับ..."
                    className="no-print text-center font-semibold text-slate-900 border-b border-dashed border-indigo-400 bg-indigo-50/40 hover:bg-indigo-50 focus:bg-white focus:outline-none px-2 py-0.5 rounded w-44"
                  />
                )}
                <span
                  className={`${
                    isReadOnly ? "inline" : "hidden print:inline"
                  } font-semibold text-slate-900`}
                >
                  {recipientSignerName.trim()
                    ? ` ${recipientSignerName.trim()} `
                    : " ...................................................... "}
                </span>
                <span>)</span>
              </div>
              <div>วันที่ ........../........../..........</div>
            </div>
          </div>

          <div className="space-y-6 border-t border-slate-300 pt-3">
            <div className="font-semibold text-slate-700">
              {type === "DELIVERY"
                ? "ผู้จัดส่งสินค้า (ฝ่ายจัดส่ง)"
                : type === "RECEIPT"
                ? "ผู้รับเงิน (ฝ่ายขาย)"
                : "ผู้จัดทำเอกสาร (ฝ่ายขาย)"}
            </div>
            <div className="space-y-1.5 text-slate-500">
              <div>ลงชื่อ ......................................................</div>
              <div className="flex items-center justify-center gap-1">
                <span>(</span>
                {!isReadOnly && (
                  <input
                    type="text"
                    value={staffSignerName}
                    onChange={(e) => setStaffSignerName(e.target.value)}
                    placeholder="คลิกพิมพ์ชื่อ..."
                    className="no-print text-center font-semibold text-slate-900 border-b border-dashed border-slate-300 hover:bg-slate-50 focus:bg-white focus:outline-none px-2 py-0.5 rounded w-44"
                  />
                )}
                <span
                  className={`${
                    isReadOnly ? "inline" : "hidden print:inline"
                  } font-semibold text-slate-900`}
                >
                  {staffSignerName.trim()
                    ? ` ${staffSignerName.trim()} `
                    : " ...................................................... "}
                </span>
                <span>)</span>
              </div>
              <div>วันที่ ........../........../..........</div>
            </div>
          </div>

          <div className="space-y-6 border-t border-slate-300 pt-3">
            <div className="font-semibold text-slate-700">
              ผู้อนุมัติในนาม {company.companyName.split(" ")[1] || "บริษัท"}
            </div>
            <div className="space-y-1.5 text-slate-500">
              <div>ลงชื่อ ......................................................</div>
              <div className="flex items-center justify-center gap-1">
                <span>(</span>
                {!isReadOnly && (
                  <input
                    type="text"
                    value={approverSignerName}
                    onChange={(e) => setApproverSignerName(e.target.value)}
                    placeholder="คลิกพิมพ์ชื่อผู้อนุมัติ..."
                    className="no-print text-center font-semibold text-slate-900 border-b border-dashed border-slate-300 hover:bg-slate-50 focus:bg-white focus:outline-none px-2 py-0.5 rounded w-44"
                  />
                )}
                <span
                  className={`${
                    isReadOnly ? "inline" : "hidden print:inline"
                  } font-semibold text-slate-900`}
                >
                  {approverSignerName.trim()
                    ? ` ${approverSignerName.trim()} `
                    : " ...................................................... "}
                </span>
                <span>)</span>
              </div>
              <div>วันที่ ........../........../..........</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">กำลังโหลดเอกสาร...</div>}>
      <DocumentViewerContent />
    </Suspense>
  );
}
