"use client";

import React, { useEffect, useState } from "react";
import { ROLES, RoleType } from "@/lib/rbac";
import { useAppAuth } from "@/components/AppShell";
import {
  mockGetUsers,
  mockCreateUser,
  mockUpdateUserRole,
  mockUpdateUser,
} from "@/lib/mock-store";
import { ShieldCheck, Plus, X, Pencil } from "lucide-react";

export default function UsersPage() {
  const { currentUser, switchRole, setCustomUser } = useAppAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password123");
  const [role, setRole] = useState<RoleType>("SALES_ADMIN");
  const [submitting, setSubmitting] = useState(false);

  // State สำหรับแก้ไขข้อมูลพนักงาน
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<RoleType>("SALES_ADMIN");
  const [editPassword, setEditPassword] = useState("");
  const [editActive, setEditActive] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    try {
      setUsers(mockGetUsers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = (userId: string, newRole: RoleType) => {
    mockUpdateUserRole(userId, newRole);
    fetchUsers();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = mockCreateUser({
        username,
        name,
        email,
        password,
        role,
      });
      if (res.ok) {
        setShowModal(false);
        setUsername("");
        setName("");
        setEmail("");
        setPassword("password123");
        fetchUsers();
      } else {
        alert(res.error || "ไม่สามารถสร้างผู้ใช้ได้");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (u: any) => {
    setEditingUser(u);
    setEditUsername(u.username || "");
    setEditName(u.name || "");
    setEditEmail(u.email || "");
    setEditRole((u.role as RoleType) || "SALES_ADMIN");
    setEditPassword("");
    setEditActive(u.active !== false);
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSubmitting(true);
    try {
      const res = mockUpdateUser({
        userId: editingUser.id,
        username: editUsername,
        name: editName,
        email: editEmail,
        role: editRole,
        password: editPassword,
        active: editActive,
      });
      if (res.ok) {
        if (currentUser?.username === editingUser.username) {
          setCustomUser({
            username: res.user.username,
            name: res.user.name,
            email: res.user.email,
            role: res.user.role,
          });
        }
        setEditingUser(null);
        fetchUsers();
      } else {
        alert(res.error || "ไม่สามารถบันทึกการแก้ไขข้อมูลได้");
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
            ระบบสิทธิ์ผู้ใช้งาน (Role-Based Access Control - RBAC)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            กำหนดสิทธิ์การเข้าถึงเมนูของพนักงานทั้ง 4 ฝ่ายเพื่อความปลอดภัยและลดความสับสนในการทำงาน
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          เพิ่มบัญชีผู้ใช้งานพนักงาน
        </button>
      </div>

      {/* ตารางสรุปสิทธิ์ทั้ง 4 บทบาทตามโครงสร้างระบบ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(ROLES) as RoleType[]).map((rKey) => {
          const r = ROLES[rKey];
          return (
            <div
              key={rKey}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <span
                  className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border ${r.badgeColor}`}
                >
                  {r.label}
                </span>
                <div className="font-bold text-slate-900 text-sm">{r.thaiTitle}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
              </div>
              <button
                onClick={() => switchRole(rKey)}
                className="w-full py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 text-xs font-semibold transition-all"
              >
                ทดสอบเข้าใช้งานในสิทธิ์นี้ →
              </button>
            </div>
          );
        })}
      </div>

      {/* รายชื่อพนักงานในระบบ */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          รายชื่อผู้ใช้งานและกำหนดสิทธิ์พนักงาน (Employee Access Matrix)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <th className="py-2.5 px-3">ชื่อผู้ใช้งาน (Username)</th>
                <th className="py-2.5 px-3">ชื่อ-นามสกุลพนักงาน</th>
                <th className="py-2.5 px-3">อีเมล</th>
                <th className="py-2.5 px-3">สิทธิ์ปัจจุบัน (RBAC Role)</th>
                <th className="py-2.5 px-3">ปรับเปลี่ยนระดับสิทธิ์</th>
                <th className="py-2.5 px-3 text-right">การจัดการ / จำลองเข้าใช้งาน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const rConfig = ROLES[u.role as RoleType] || ROLES.SALES_ADMIN;
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span>{u.username}</span>
                        {u.active === false && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-sans font-semibold">
                            ระงับใช้งาน
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900">{u.name}</td>
                    <td className="py-3 px-3 text-slate-500">{u.email || "-"}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${rConfig.badgeColor}`}
                      >
                        {rConfig.thaiTitle}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleUpdateRole(u.id, e.target.value as RoleType)
                        }
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                      >
                        <option value="SUPER_ADMIN">เจ้าของกิจการ (Super Admin)</option>
                        <option value="SALES_ADMIN">ฝ่ายขาย (Sales Admin)</option>
                        <option value="STOCK_ADMIN">ฝ่ายสต็อก (Stock Admin)</option>
                        <option value="DELIVERY_ADMIN">ฝ่ายจัดส่ง (Delivery Admin)</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(u)}
                          className="px-3 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold inline-flex items-center gap-1 shadow-sm"
                        >
                          <Pencil className="w-3 h-3 text-indigo-600" />
                          แก้ไขข้อมูล
                        </button>
                        <button
                          onClick={() =>
                            setCustomUser({
                              username: u.username,
                              name: u.name,
                              role: u.role as RoleType,
                            })
                          }
                          className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold"
                        >
                          เข้าใช้งานในชื่อนี้
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">เพิ่มบัญชีผู้ใช้งานพนักงานใหม่</h3>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Username สำหรับเข้าสู่ระบบ *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="เช่น sales02"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อ-นามสกุล และตำแหน่ง *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น คุณกานดา (ฝ่ายขาย)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  กำหนดสิทธิ์การใช้งาน (RBAC Role) *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
                >
                  <option value="SALES_ADMIN">ฝ่ายขาย (Sales Admin)</option>
                  <option value="STOCK_ADMIN">ฝ่ายสต็อก (Stock Admin)</option>
                  <option value="DELIVERY_ADMIN">ฝ่ายจัดส่ง (Delivery Admin)</option>
                  <option value="SUPER_ADMIN">เจ้าของกิจการ (Super Admin)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  อีเมลสำหรับเข้าสู่ระบบ (Email) *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="เช่น sales02@siamstationery.co.th"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รหัสผ่านสำหรับเข้าสู่ระบบ (Password) *
                </label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="เช่น password123"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                  required
                />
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
                  บันทึกผู้ใช้งาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-400" />
                แก้ไขข้อมูลพนักงาน ({editingUser.username})
              </h3>
              <button onClick={() => setEditingUser(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditUser} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Username สำหรับเข้าสู่ระบบ *
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อ-นามสกุล และตำแหน่ง *
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  กำหนดสิทธิ์การใช้งาน (RBAC Role) *
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as RoleType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold bg-white"
                >
                  <option value="SALES_ADMIN">ฝ่ายขาย (Sales Admin)</option>
                  <option value="STOCK_ADMIN">ฝ่ายสต็อก (Stock Admin)</option>
                  <option value="DELIVERY_ADMIN">ฝ่ายจัดส่ง (Delivery Admin)</option>
                  <option value="SUPER_ADMIN">เจ้าของกิจการ (Super Admin)</option>
                </select>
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
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ตั้งรหัสผ่านใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="กรอกเฉพาะกรณีต้องการเปลี่ยนรหัสผ่าน"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editActive}
                    onChange={(e) => setEditActive(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-semibold text-slate-700">
                    เปิดใช้งานบัญชีผู้ใช้นี้ (Active)
                  </span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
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
