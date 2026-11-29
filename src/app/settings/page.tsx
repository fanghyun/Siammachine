"use client";

import React, { useEffect, useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";
import {
  mockGetCompanySetting,
  mockUpdateCompanySetting,
} from "@/lib/mock-store";

export default function SettingsPage() {
  const [form, setForm] = useState({
    companyName: "",
    taxId: "",
    address: "",
    phone: "",
    email: "",
    bankName: "",
    bankAccountNo: "",
    bankAccountName: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const company = mockGetCompanySetting();
    if (company) {
      const { id: _, ...rest } = company;
      setForm(rest);
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    mockUpdateCompanySetting(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <img
          src="/logo.jpg"
          alt="สยามเครื่องเขียน ซัพพลาย"
          className="h-16 w-auto object-contain rounded-xl border border-slate-200 p-1 bg-white"
        />
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ตั้งค่าข้อมูลร้านเครื่องเขียน & หัวเอกสาร PDF
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ข้อมูลนี้และโลโก้ร้านจะถูกนำไปแสดงบนหัวเอกสาร PDF ทั้ง 4 ประเภท (ใบเสนอราคา, ใบแจ้งหนี้, ใบส่งของ, ใบเสร็จรับเงิน)
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              ชื่อบริษัท / ร้านเครื่องเขียน *
            </label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              เลขประจำตัวผู้เสียภาษีอากร 13 หลัก *
            </label>
            <input
              type="text"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
              required
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            ที่อยู่สำนักงานใหญ่ *
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">อีเมลติดต่อ</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              ชื่อธนาคารสำหรับรับโอนเงิน
            </label>
            <input
              type="text"
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">เลขที่บัญชี</label>
            <input
              type="text"
              value={form.bankAccountNo}
              onChange={(e) => setForm({ ...form, bankAccountNo: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">ชื่อบัญชี</label>
            <input
              type="text"
              value={form.bankAccountName}
              onChange={(e) => setForm({ ...form, bankAccountName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3">
          {saved ? (
            <span className="text-emerald-600 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              บันทึกการตั้งค่าหัวเอกสารเรียบร้อยแล้ว
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Save className="w-4 h-4" />
            บันทึกข้อมูลร้านค้า
          </button>
        </div>
      </form>
    </div>
  );
}
