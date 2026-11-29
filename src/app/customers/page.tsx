"use client";

import React, { useEffect, useState } from "react";
import { useAppAuth } from "@/components/AppShell";
import { formatTHB, VatType } from "@/lib/format";
import {
  mockGetCustomers,
  mockCreateCustomer,
  mockUpdateCustomer,
} from "@/lib/mock-store";
import { Plus, Phone, Mail, MapPin, X, Pencil } from "lucide-react";

export default function CustomersPage() {
  const { currentUser } = useAppAuth();
  const isReadOnly = currentUser.role === "SUPER_ADMIN";
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [vatType, setVatType] = useState<VatType>("EXCLUSIVE");
  const [submitting, setSubmitting] = useState(false);

  // State สำหรับแก้ไขข้อมูลลูกค้า
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editTaxId, setEditTaxId] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editContactPerson, setEditContactPerson] = useState("");
  const [editVatType, setEditVatType] = useState<VatType>("EXCLUSIVE");

  const fetchCustomers = () => {
    setLoading(true);
    try {
      setCustomers(mockGetCustomers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = mockCreateCustomer({
        name,
        taxId,
        address,
        phone,
        email,
        contactPerson,
        vatType,
      });
      if (res.ok) {
        setShowModal(false);
        setName("");
        setTaxId("");
        setAddress("");
        setPhone("");
        setEmail("");
        setContactPerson("");
        setVatType("EXCLUSIVE");
        fetchCustomers();
      } else {
        alert(res.error || "เกิดข้อผิดพลาด");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (c: any) => {
    setEditingCustomer(c);
    setEditName(c.name || "");
    setEditTaxId(c.taxId || "");
    setEditAddress(c.address || "");
    setEditPhone(c.phone || "");
    setEditEmail(c.email || "");
    setEditContactPerson(c.contactPerson || "");
    setEditVatType((c.vatType as VatType) || "EXCLUSIVE");
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    setSubmitting(true);
    try {
      const res = mockUpdateCustomer({
        id: editingCustomer.id,
        name: editName,
        taxId: editTaxId,
        address: editAddress,
        phone: editPhone,
        email: editEmail,
        contactPerson: editContactPerson,
        vatType: editVatType,
      });
      if (res.ok) {
        setEditingCustomer(null);
        fetchCustomers();
      } else {
        alert(res.error || "ไม่สามารถบันทึกการแก้ไขข้อมูลลูกค้าได้");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ทะเบียนลูกค้า / หน่วยงานคู่ค้า (Customer Directory)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ข้อมูลโรงเรียน บริษัท และร้านค้าปลีก สำหรับดึงไปออกใบเสนอราคา ใบแจ้งหนี้ ใบส่งของ และใบเสร็จรับเงิน PDF
          </p>
        </div>

        {isReadOnly ? (
          <span className="px-3.5 py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold">
            โหมดดูข้อมูลอย่างเดียว (เจ้าของกิจการ)
          </span>
        ) : (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            เพิ่มข้อมูลลูกค้าใหม่
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs text-slate-500 bg-white rounded-2xl border">
          กำลังโหลดรายชื่อลูกค้า...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map((c) => {
            const totalVolume = (c.salesOrders || [])
              .filter((o: any) => o.status !== "QUOTATION" && o.status !== "CANCELLED")
              .reduce((s: number, o: any) => s + o.grandTotal, 0);

            return (
              <div
                key={c.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600">
                        {c.code}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          c.vatType === "INCLUSIVE"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : c.vatType === "NONE"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-indigo-50 text-indigo-700 border-indigo-200"
                        }`}
                      >
                        {c.vatType === "INCLUSIVE"
                          ? "รวม VAT 7%"
                          : c.vatType === "NONE"
                          ? "ไม่มี VAT"
                          : "แยก VAT 7%"}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                    <div className="text-xs text-slate-500">
                      เลขผู้เสียภาษี: {c.taxId || "-"} • ผู้ติดต่อ: {c.contactPerson || "-"}
                    </div>
                  </div>
                  <div className="text-right space-y-1.5">
                    <div>
                      <div className="text-[11px] text-slate-400">ยอดซื้อสะสม</div>
                      <div className="text-sm font-bold text-emerald-700">
                        {formatTHB(totalVolume)} บาท
                      </div>
                    </div>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => openEditModal(c)}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 text-xs font-semibold inline-flex items-center gap-1 transition-all"
                      >
                        <Pencil className="w-3 h-3 text-indigo-600" />
                        แก้ไขข้อมูล
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{c.address}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {c.phone}
                    </span>
                    {c.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {c.email}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">เพิ่มข้อมูลลูกค้าใหม่</h3>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อบริษัท / โรงเรียน / ร้านค้า *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    เลขประจำตัวผู้เสียภาษี 13 หลัก
                  </label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ชื่อผู้ติดต่อ
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ที่อยู่สำหรับออกใบกำกับภาษีและจัดส่ง *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    เบอร์โทรศัพท์ *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">อีเมล</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รูปแบบภาษีมูลค่าเพิ่มเริ่มต้น (VAT) *
                </label>
                <select
                  value={vatType}
                  onChange={(e) => setVatType(e.target.value as VatType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                >
                  <option value="EXCLUSIVE">
                    แยก VAT 7% (ราคาสินค้ายังไม่รวมภาษี)
                  </option>
                  <option value="INCLUSIVE">
                    รวม VAT 7% (ราคาสินค้ารวมภาษีในตัวแล้ว)
                  </option>
                  <option value="NONE">
                    ไม่คิดภาษีมูลค่าเพิ่ม (ไม่มี VAT)
                  </option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  บันทึกข้อมูลลูกค้า
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-400" />
                แก้ไขรายละเอียดลูกค้า ({editingCustomer.code})
              </h3>
              <button onClick={() => setEditingCustomer(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateCustomer} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อบริษัท / โรงเรียน / ร้านค้า *
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    เลขประจำตัวผู้เสียภาษี 13 หลัก
                  </label>
                  <input
                    type="text"
                    value={editTaxId}
                    onChange={(e) => setEditTaxId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ชื่อผู้ติดต่อ
                  </label>
                  <input
                    type="text"
                    value={editContactPerson}
                    onChange={(e) => setEditContactPerson(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ที่อยู่สำหรับออกใบกำกับภาษีและจัดส่ง *
                </label>
                <textarea
                  rows={2}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    เบอร์โทรศัพท์ *
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">อีเมล</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รูปแบบภาษีมูลค่าเพิ่มเริ่มต้น (VAT) *
                </label>
                <select
                  value={editVatType}
                  onChange={(e) => setEditVatType(e.target.value as VatType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                >
                  <option value="EXCLUSIVE">
                    แยก VAT 7% (ราคาสินค้ายังไม่รวมภาษี)
                  </option>
                  <option value="INCLUSIVE">
                    รวม VAT 7% (ราคาสินค้ารวมภาษีในตัวแล้ว)
                  </option>
                  <option value="NONE">
                    ไม่คิดภาษีมูลค่าเพิ่ม (ไม่มี VAT)
                  </option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
