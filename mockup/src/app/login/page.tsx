"use client";

import React, { useState } from "react";
import { useAppAuth } from "@/components/AppShell";
import { RoleType } from "@/lib/rbac";
import { mockAuthenticate } from "@/lib/mock-store";
import {
  Lock,
  Mail,
  LogIn,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

const DEPARTMENTS: Array<{
  role: RoleType;
  label: string;
}> = [
  { role: "SUPER_ADMIN", label: "เจ้าของกิจการ" },
  { role: "SALES_ADMIN", label: "ฝ่ายขาย" },
  { role: "STOCK_ADMIN", label: "ฝ่ายคลังสต็อก" },
  { role: "DELIVERY_ADMIN", label: "ฝ่ายจัดส่ง" },
];

export default function LoginPage() {
  const { login } = useAppAuth();
  const [selectedRole, setSelectedRole] = useState<RoleType>("SALES_ADMIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = mockAuthenticate(email, password, selectedRole);
      if (!result.ok) {
        setError(result.error);
      } else {
        login({
          username: result.user.username,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-6">
        {/* โลโก้ */}
        <div className="flex flex-col items-center text-center space-y-2">
          <img
            src="/logo.jpg"
            alt="สยามเครื่องเขียน ซัพพลาย"
            className="h-24 w-auto object-contain"
          />
          <h1 className="text-xl font-bold text-slate-900">เข้าสู่ระบบ</h1>
        </div>

        {/* เลือกฝ่าย */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            เลือกฝ่าย
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {DEPARTMENTS.map((dept) => {
              const active = selectedRole === dept.role;
              return (
                <button
                  key={dept.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(dept.role);
                    setError("");
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {dept.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* ฟอร์มใส่อีเมลและรหัสผ่าน */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              อีเมล
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="กรอกอีเมล"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              รหัสผ่าน
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <LogIn className="w-4 h-4" />
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>
      </div>
    </div>
  );
}
