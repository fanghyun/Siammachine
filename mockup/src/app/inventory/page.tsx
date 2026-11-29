"use client";

import React, { useEffect, useState } from "react";
import { useAppAuth } from "@/components/AppShell";
import { formatTHB, formatNumber, formatDateTimeThai } from "@/lib/format";
import {
  mockGetInventory,
  mockCreateProduct,
  mockReceiveStock,
  mockAdjustStock,
  mockClearDamaged,
} from "@/lib/mock-store";
import {
  Package,
  Plus,
  ArrowDownToLine,
  SlidersHorizontal,
  History,
  AlertTriangle,
  X,
  Trash2,
  Search,
} from "lucide-react";

export default function InventoryPage() {
  const { currentUser } = useAppAuth();
  const isReadOnly = currentUser.role === "SUPER_ADMIN";
  const [products, setProducts] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [movementFilter, setMovementFilter] = useState("ALL");

  // ค้นหาและกรองสินค้าในคลัง
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockStatusFilter, setStockStatusFilter] = useState<"ALL" | "LOW_STOCK" | "HAS_DAMAGED">("ALL");

  // Modal รับสินค้าเข้าคลัง (STOCK_IN)
  const [receivingProduct, setReceivingProduct] = useState<any | null>(null);
  const [receiveQty, setReceiveQty] = useState(20);
  const [receiveRef, setReceiveRef] = useState("");
  const [receiveNote, setReceiveNote] = useState("");

  // Modal ปรับปรุงยอดสต็อก (ADJUSTMENT)
  const [adjustingProduct, setAdjustingProduct] = useState<any | null>(null);
  const [newStockTarget, setNewStockTarget] = useState(0);
  const [adjustNote, setAdjustNote] = useState("");

  // Modal เพิ่มรายการสินค้าใหม่ (หน่วย: แพ็ก)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSku, setNewSku] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("ปากกาและเครื่องเขียน");
  const [newPackDesc, setNewPackDesc] = useState("1 แพ็ก = 12 ชิ้น");
  const [newCost, setNewCost] = useState(100);
  const [newPrice, setNewPrice] = useState(150);
  const [newMinStock, setNewMinStock] = useState(20);
  const [newInitialStock, setNewInitialStock] = useState(50);

  const [submitting, setSubmitting] = useState(false);

  const fetchInventory = () => {
    setLoading(true);
    try {
      const json = mockGetInventory();
      setProducts(json.products || []);
      setMovements(json.movements || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleReceiveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingProduct) return;
    setSubmitting(true);
    try {
      const res = mockReceiveStock({
        productId: receivingProduct.id,
        quantity: receiveQty,
        referenceNo: receiveRef,
        note: receiveNote,
        createdBy: currentUser.name,
      });
      if (!res.ok) {
        alert(res.error || "เกิดข้อผิดพลาด");
      } else {
        setReceivingProduct(null);
        fetchInventory();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingProduct) return;
    setSubmitting(true);
    try {
      const res = mockAdjustStock({
        productId: adjustingProduct.id,
        newStockOnHand: newStockTarget,
        note: adjustNote,
        createdBy: currentUser.name,
      });
      if (!res.ok) {
        alert(res.error || "เกิดข้อผิดพลาด");
      } else {
        setAdjustingProduct(null);
        fetchInventory();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearDamaged = (product: any) => {
    if (product.stockDamaged <= 0) return;
    mockClearDamaged({
      productId: product.id,
      createdBy: currentUser.name,
    });
    fetchInventory();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = mockCreateProduct({
        sku: newSku,
        name: newName,
        category: newCategory,
        packDescription: newPackDesc,
        costPerPack: newCost,
        pricePerPack: newPrice,
        minStockLevel: newMinStock,
        initialStock: newInitialStock,
        createdBy: currentUser.name,
      });
      if (!res.ok) {
        alert(res.error || "เกิดข้อผิดพลาด");
      } else {
        setShowCreateModal(false);
        setNewSku("");
        setNewName("");
        fetchInventory();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMovements = movements.filter((m) =>
    movementFilter === "ALL" ? true : m.type === movementFilter
  );

  const categories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.sku?.toLowerCase().includes(q) ||
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.packDescription?.toLowerCase().includes(q);

    const matchesCategory =
      categoryFilter === "ALL" ? true : p.category === categoryFilter;

    const avail = p.stockOnHand - p.stockReserved;
    const matchesStockStatus =
      stockStatusFilter === "LOW_STOCK"
        ? avail <= p.minStockLevel
        : stockStatusFilter === "HAS_DAMAGED"
        ? p.stockDamaged > 0
        : true;

    return matchesSearch && matchesCategory && matchesStockStatus;
  });

  const totalPacksOnHand = products.reduce((s, p) => s + p.stockOnHand, 0);
  const totalPacksReserved = products.reduce((s, p) => s + p.stockReserved, 0);
  const totalPacksDamaged = products.reduce((s, p) => s + p.stockDamaged, 0);
  const totalStockValueTHB = products.reduce(
    (s, p) => s + p.stockOnHand * p.pricePerPack,
    0
  );

  return (
    <div className="space-y-6">
      {/* ส่วนหัวหน้าจัดการคลังสินค้า */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ระบบจัดการคลังสินค้า & รายงานความเคลื่อนไหวสต็อก (หน่วยนับ: แพ็ก)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            บันทึกและจัดการสินค้าทุกรายการในหน่วย &ldquo;แพ็ก&rdquo; เท่านั้น ระบบจองสต็อกตอนออกใบส่งของและตัดสต็อกอัตโนมัติเมื่อส่งมอบสำเร็จ
          </p>
        </div>

        {isReadOnly ? (
          <span className="px-3.5 py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold">
            โหมดดูข้อมูลอย่างเดียว (เจ้าของกิจการ)
          </span>
        ) : (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            เพิ่มรายการสินค้าใหม่ (หน่วย: แพ็ก)
          </button>
        )}
      </div>

      {/* สรุปยอดคลังสินค้า */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-semibold">สต็อกของดีคงคลังรวม</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {formatNumber(totalPacksOnHand)} <span className="text-sm font-normal">แพ็ก</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            มูลค่าราคาขายรวม {formatTHB(totalStockValueTHB)} บาท
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-semibold">
            สต็อกพร้อมส่ง (Available)
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            {formatNumber(totalPacksOnHand - totalPacksReserved)}{" "}
            <span className="text-sm font-normal">แพ็ก</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            หักยอดที่จองรอจัดส่งแล้ว
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-semibold">
            จองในใบส่งของ (กำลังจัดส่ง)
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-1">
            {formatNumber(totalPacksReserved)}{" "}
            <span className="text-sm font-normal">แพ็ก</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            จะตัดสต็อกจริงเมื่อกดยืนยันส่งมอบสำเร็จ
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-semibold">
            สต็อกสินค้าชำรุด / ตีกลับหน้างาน
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-1">
            {formatNumber(totalPacksDamaged)}{" "}
            <span className="text-sm font-normal">แพ็ก</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            แยกออกจากสต็อกพร้อมขายชัดเจน
          </div>
        </div>
      </div>

      {/* ตารางรายการสินค้าในคลัง (หน่วย: แพ็ก) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-indigo-600" />
            ทะเบียนสต็อกสินค้าเครื่องเขียน (หน่วยนับมาตรฐาน: แพ็ก)
          </h2>
          <div className="text-xs text-slate-500 font-medium">
            แสดง <strong>{filteredProducts.length}</strong> จากทั้งหมด{" "}
            <strong>{products.length}</strong> รายการ
          </div>
        </div>

        {/* แถบค้นหาและตัวกรองสินค้าในคลัง */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหารหัสสินค้า (SKU), ชื่อสินค้า, หมวดหมู่ หรือขนาดบรรจุ..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-9 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title="ล้างคำค้นหา"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white font-medium text-slate-700"
            >
              <option value="ALL">ทุกหมวดหมู่สินค้า</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  หมวด: {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={stockStatusFilter}
              onChange={(e) =>
                setStockStatusFilter(
                  e.target.value as "ALL" | "LOW_STOCK" | "HAS_DAMAGED"
                )
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white font-medium text-slate-700"
            >
              <option value="ALL">สถานะสต็อกทั้งหมด</option>
              <option value="LOW_STOCK">เฉพาะสินค้าสต็อกต่ำ (ควรเติม)</option>
              <option value="HAS_DAMAGED">เฉพาะรายการที่มีของชำรุด</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">กำลังโหลดข้อมูลคลังสินค้า...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300 space-y-2">
            <div>ไม่พบรายการสินค้าที่ตรงกับคำค้นหาหรือตัวกรองที่เลือก</div>
            {(searchQuery || categoryFilter !== "ALL" || stockStatusFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("ALL");
                  setStockStatusFilter("ALL");
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-indigo-600 font-semibold hover:bg-slate-100"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <th className="py-2.5 px-3">รหัส / ชื่อสินค้า</th>
                  <th className="py-2.5 px-3">ขนาดบรรจุต่อแพ็ก</th>
                  <th className="py-2.5 px-3 text-right">ทุน/แพ็ก (บาท)</th>
                  <th className="py-2.5 px-3 text-right">ราคาขาย/แพ็ก (บาท)</th>
                  <th className="py-2.5 px-3 text-center">คงคลังจริง</th>
                  <th className="py-2.5 px-3 text-center">จองรอส่ง</th>
                  <th className="py-2.5 px-3 text-center">พร้อมส่งสุทธิ</th>
                  <th className="py-2.5 px-3 text-center">ของชำรุด</th>
                  {!isReadOnly && (
                    <th className="py-2.5 px-3 text-right">การจัดการสต็อก</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const avail = p.stockOnHand - p.stockReserved;
                  const isLow = avail <= p.minStockLevel;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          <span className="font-mono font-semibold text-indigo-600">
                            {p.sku}
                          </span>{" "}
                          • หมวด: {p.category}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {p.packDescription}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600">
                        {formatTHB(p.costPerPack)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-900">
                        {formatTHB(p.pricePerPack)}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-900">
                        {formatNumber(p.stockOnHand)} แพ็ก
                      </td>
                      <td className="py-3 px-3 text-center">
                        {p.stockReserved > 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                            {p.stockReserved} แพ็ก
                          </span>
                        ) : (
                          <span className="text-slate-400">0 แพ็ก</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 ${
                            isLow
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {isLow && <AlertTriangle className="w-3 h-3" />}
                          {avail} แพ็ก
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {p.stockDamaged > 0 ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                              {p.stockDamaged} แพ็ก
                            </span>
                            {!isReadOnly && (
                              <button
                                onClick={() => handleClearDamaged(p)}
                                className="text-[10px] text-rose-600 underline hover:text-rose-800"
                              >
                                เคลียร์ของเสีย
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-300">0 แพ็ก</span>
                        )}
                      </td>
                      {!isReadOnly && (
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setReceivingProduct(p);
                                setReceiveQty(20);
                                setReceiveRef("");
                                setReceiveNote("");
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
                            >
                              <ArrowDownToLine className="w-3.5 h-3.5" />
                              รับของเข้า (แพ็ก)
                            </button>

                            <button
                              onClick={() => {
                                setAdjustingProduct(p);
                                setNewStockTarget(p.stockOnHand);
                                setAdjustNote("");
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              ปรับยอด
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ตารางประวัติความเคลื่อนไหวสต็อก (Stock Movement) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-600" />
              รายงานความเคลื่อนไหวสต็อก (Stock Movement - หน่วย: แพ็ก)
            </h2>
            <p className="text-xs text-slate-500">
              ตรวจสอบรายการรับเข้าคลัง ตัดสต็อกส่งมอบลูกค้า และรายการแยกของชำรุดหน้างานย้อนหลังทั้งหมด
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: "ALL", label: "ทั้งหมด" },
              { key: "STOCK_IN", label: "รับเข้าคลัง (+)" },
              { key: "DELIVERY_OUT", label: "ตัดสต็อกส่งมอบ (-)" },
              { key: "DEFECT_RETURN", label: "แยกของชำรุดหน้างาน" },
              { key: "ADJUSTMENT", label: "ปรับปรุงยอด" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setMovementFilter(f.key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                  movementFilter === f.key
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <th className="py-2.5 px-3">วัน-เวลา</th>
                <th className="py-2.5 px-3">เลขที่เอกสาร</th>
                <th className="py-2.5 px-3">สินค้า</th>
                <th className="py-2.5 px-3">ประเภทรายการ</th>
                <th className="py-2.5 px-3 text-right">จำนวนเปลี่ยน (แพ็ก)</th>
                <th className="py-2.5 px-3 text-right">คงเหลือหลังทำรายการ</th>
                <th className="py-2.5 px-3">หมายเหตุ / ผู้บันทึก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMovements.map((mv) => (
                <tr key={mv.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                    {formatDateTimeThai(mv.createdAt)}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                    {mv.referenceNo || "-"}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {mv.product?.sku} - {mv.product?.name}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {mv.type}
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
                  <td className="py-2.5 px-3 text-right font-semibold">
                    {mv.balanceAfter} แพ็ก
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    <div>{mv.note}</div>
                    <div className="text-[10px] text-slate-400">โดย: {mv.createdBy}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal รับสินค้าเข้าคลัง (หน่วย: แพ็ก) */}
      {receivingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-emerald-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                รับสินค้าเข้าคลัง (หน่วย: แพ็ก)
              </h3>
              <button onClick={() => setReceivingProduct(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReceiveStock} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm">
                  {receivingProduct.name}
                </div>
                <div className="text-slate-500 mt-0.5">
                  รหัส: {receivingProduct.sku} ({receivingProduct.packDescription})
                </div>
                <div className="text-emerald-700 font-semibold mt-1">
                  สต็อกคงคลังปัจจุบัน: {receivingProduct.stockOnHand} แพ็ก
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  จำนวนที่รับเข้าคลังเพิ่ม (หน่วย: แพ็ก) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={receiveQty}
                  onChange={(e) => setReceiveQty(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  เลขที่ใบส่งของจากซัพพลายเออร์ / เลขที่อ้างอิง (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={receiveRef}
                  onChange={(e) => setReceiveRef(e.target.value)}
                  placeholder="เว้นว่างเพื่อให้ระบบรันเลข GR อัตโนมัติ"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">หมายเหตุ</label>
                <input
                  type="text"
                  value={receiveNote}
                  onChange={(e) => setReceiveNote(e.target.value)}
                  placeholder="เช่น รับของล็อตใหม่จากโรงงาน..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReceivingProduct(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  {submitting ? "กำลังบันทึก..." : "ยืนยันรับสินค้าเข้าคลัง"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal ปรับปรุงยอดสต็อก */}
      {adjustingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                ตรวจนับและปรับปรุงยอดสต็อก (หน่วย: แพ็ก)
              </h3>
              <button onClick={() => setAdjustingProduct(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdjustStock} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm">
                  {adjustingProduct.name}
                </div>
                <div className="text-slate-500 mt-0.5">
                  สต็อกปัจจุบัน: {adjustingProduct.stockOnHand} แพ็ก (จองรอส่ง:{" "}
                  {adjustingProduct.stockReserved} แพ็ก)
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ยอดสต็อกของดีคงคลังที่ตรวจนับได้จริง (แพ็ก) *
                </label>
                <input
                  type="number"
                  min={adjustingProduct.stockReserved}
                  value={newStockTarget}
                  onChange={(e) => setNewStockTarget(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  สาเหตุการปรับปรุงยอด *
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="เช่น ตรวจนับสต็อกประจำเดือน..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustingProduct(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  บันทึกการปรับยอด
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal เพิ่มรายการสินค้าใหม่ */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden my-8">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                เพิ่มรายการสินค้าเครื่องเขียนใหม่ (หน่วย: แพ็ก)
              </h3>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    รหัสสินค้า (SKU) *
                  </label>
                  <input
                    type="text"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="เช่น ST-PEN-009"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    หมวดหมู่สินค้า *
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option value="ปากกาและเครื่องเขียน">ปากกาและเครื่องเขียน</option>
                    <option value="กระดาษและสมุด">กระดาษและสมุด</option>
                    <option value="แฟ้มและอุปกรณ์จัดเก็บ">แฟ้มและอุปกรณ์จัดเก็บ</option>
                    <option value="อุปกรณ์สำนักงาน">อุปกรณ์สำนักงาน</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อสินค้า *
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="เช่น ปากกาไฮไลท์พาสเทล 6 สี"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รายละเอียดขนาดบรรจุต่อ 1 แพ็ก *
                </label>
                <input
                  type="text"
                  value={newPackDesc}
                  onChange={(e) => setNewPackDesc(e.target.value)}
                  placeholder="เช่น 1 แพ็ก = 12 กล่องเล็ก"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ต้นทุนต่อแพ็ก (บาท) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={newCost}
                    onChange={(e) => setNewCost(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ราคาขายส่งต่อแพ็ก (บาท) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    สต็อกรับเข้าตั้งต้น (แพ็ก)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newInitialStock}
                    onChange={(e) => setNewInitialStock(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    จุดแจ้งเตือนสต็อกต่ำ (แพ็ก)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  บันทึกสินค้าใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
