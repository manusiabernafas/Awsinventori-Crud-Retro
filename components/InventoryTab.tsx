'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Lock,
  Plus,
  Search,
  Trash2,
  Warehouse as WarehouseIcon,
  X,
} from 'lucide-react';
import { formatRupiah, getStockStatus } from '@/lib/seed-data';
import { InventoryItem, StockStatus, UserRole, Warehouse } from '@/lib/types';

interface InventoryTabProps {
  items: InventoryItem[];
  warehouses: Warehouse[];
  userRole: UserRole;
  onAddItem: (item: Omit<InventoryItem, 'id' | 'updatedAt' | 'monthlyOutbound' | 'daysIdle'>) => void;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onDeleteItem: (id: string) => void;
  onUpdateWarehouseCapacity: (id: string, capacityUnits: number) => void;
}

const CATEGORIES = [
  'Furnitur Kantor',
  'Elektronik & IT',
  'ATK & Operasional',
  'Kemasan & Logistik',
  'Perangkat Gudang',
];

const UNITS = ['pcs', 'unit', 'box', 'roll', 'set', 'pak'];

export default function InventoryTab({
  items,
  warehouses,
  userRole,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onUpdateWarehouseCapacity,
}: InventoryTabProps) {
  const isSuperAdmin = userRole === 'super_admin';
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StockStatus>('ALL');

  // Modal state for Add / Edit SKU (Super Admin)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formSku, setFormSku] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formUnit, setFormUnit] = useState(UNITS[0]);
  const [formWarehouse, setFormWarehouse] = useState(warehouses[0]?.name || '');
  const [formRack, setFormRack] = useState('A-01-01');
  const [formStock, setFormStock] = useState(25);
  const [formMinStock, setFormMinStock] = useState(10);
  const [formUnitPrice, setFormUnitPrice] = useState(250000);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      const status = getStockStatus(it.stock, it.minStock);
      if (warehouseFilter !== 'ALL' && it.warehouse !== warehouseFilter) return false;
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (
        q &&
        !`${it.sku} ${it.name} ${it.category} ${it.rack} ${it.warehouse}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, search, warehouseFilter, statusFilter]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormSku(`SKU-NEW-${String(items.length + 1).padStart(3, '0')}`);
    setFormName('');
    setFormCategory(CATEGORIES[0]);
    setFormUnit(UNITS[0]);
    setFormWarehouse(warehouses[0]?.name || '');
    setFormRack('A-01-01');
    setFormStock(20);
    setFormMinStock(10);
    setFormUnitPrice(350000);
    setModalOpen(true);
  };

  const openEditModal = (it: InventoryItem) => {
    setEditingItem(it);
    setFormSku(it.sku);
    setFormName(it.name);
    setFormCategory(it.category);
    setFormUnit(it.unit);
    setFormWarehouse(it.warehouse);
    setFormRack(it.rack);
    setFormStock(it.stock);
    setFormMinStock(it.minStock);
    setFormUnitPrice(it.unitPrice);
    setModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    if (!formSku.trim() || !formName.trim()) return;

    if (editingItem) {
      onUpdateItem(editingItem.id, {
        sku: formSku.trim().toUpperCase(),
        name: formName.trim(),
        category: formCategory,
        unit: formUnit,
        warehouse: formWarehouse,
        rack: formRack.trim().toUpperCase(),
        stock: Math.max(0, Number(formStock) || 0),
        minStock: Math.max(1, Number(formMinStock) || 1),
        unitPrice: Math.max(0, Number(formUnitPrice) || 0),
      });
    } else {
      onAddItem({
        sku: formSku.trim().toUpperCase(),
        name: formName.trim(),
        category: formCategory,
        unit: formUnit,
        warehouse: formWarehouse,
        rack: formRack.trim().toUpperCase(),
        stock: Math.max(0, Number(formStock) || 0),
        minStock: Math.max(1, Number(formMinStock) || 1),
        unitPrice: Math.max(0, Number(formUnitPrice) || 0),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Multi-Warehouse Capacity Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {warehouses.map((wh) => {
          const whItems = items.filter((it) => it.warehouse === wh.name);
          const totalUnits = whItems.reduce((acc, it) => acc + it.stock, 0);
          return (
            <div
              key={wh.id}
              className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#2563EB] font-semibold">
                  <WarehouseIcon className="w-3.5 h-3.5" />
                  <span>{wh.code} · {wh.alias}</span>
                </div>
                <div className="mt-1 text-sm font-bold text-[#0F172A]">{wh.name}</div>
                <div className="mt-1 text-xs text-[#475569] tabular-nums">
                  {whItems.length} SKU · {totalUnits.toLocaleString('id-ID')} /{' '}
                  {wh.capacityUnits.toLocaleString('id-ID')} unit · PJ: {wh.manager}
                </div>
              </div>
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => onUpdateWarehouseCapacity(wh.id, wh.capacityUnits + 250)}
                  title="Tambah kapasitas gudang +250 unit"
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-[#EFF6FF] shrink-0 cursor-pointer"
                >
                  +250 Kap
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Master Data Table Container */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Master Barang (SKU &amp; Multi-Lokasi Rak)
            </h2>
            <p className="text-xs text-[#475569]">
              Menampilkan {filteredItems.length} dari {items.length} SKU terdaftar
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isSuperAdmin ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                <Lock className="w-3.5 h-3.5 text-[#475569]" />
                <span>Tambah/Edit/Hapus Master khusus Super Admin</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Master Barang</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari SKU, nama barang, kategori, atau kode rak..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            aria-label="Filter gudang"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">Semua Lokasi Gudang</option>
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.name}>
                {wh.name}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Filter status stok"
            className="flex items-center rounded-xl border border-slate-200 bg-[#F8FAFC] p-0.5"
          >
            {(['ALL', 'Aman', 'Menipis', 'Kritis'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === st
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-[#475569]">
            Tidak ada barang yang cocok dengan filter pencarian Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2.5 pr-3 font-semibold">SKU</th>
                  <th className="py-2.5 px-3 font-semibold">Nama Barang &amp; Kategori</th>
                  <th className="py-2.5 px-3 font-semibold">Gudang &amp; Rak</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Stok</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Min</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Harga Satuan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Valuasi</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  {isSuperAdmin && (
                    <th className="py-2.5 pl-3 font-semibold text-right">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((it) => {
                  const status = getStockStatus(it.stock, it.minStock);
                  return (
                    <tr key={it.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3 font-mono font-semibold text-[#2563EB] whitespace-nowrap">
                        {it.sku}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#0F172A]">{it.name}</div>
                        <div className="text-[11px] text-[#475569]">{it.category}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-[#0F172A]">{it.warehouse}</div>
                        <div className="text-[11px] font-mono text-[#475569]">Rak {it.rack}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {it.stock.toLocaleString('id-ID')} {it.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#475569] tabular-nums whitespace-nowrap">
                        {it.minStock} {it.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatRupiah(it.unitPrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatRupiah(it.stock * it.unitPrice)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            status === 'Aman'
                              ? 'text-[#10B981]'
                              : status === 'Menipis'
                                ? 'text-[#F59E0B]'
                                : 'text-[#EF4444]'
                          }`}
                        >
                          {status === 'Aman' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          )}
                          <span>{status}</span>
                        </span>
                      </td>
                      {isSuperAdmin && (
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          {deleteConfirmId === it.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteItem(it.id);
                                  setDeleteConfirmId(null);
                                }}
                                className="rounded-md bg-[#EF4444] px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="rounded-md border border-slate-300 px-2 py-1 text-[11px] text-[#475569] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(it)}
                                aria-label={`Edit ${it.name}`}
                                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(it.id)}
                                aria-label={`Hapus ${it.name}`}
                                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#FEF2F2] hover:text-[#EF4444] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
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

      {/* Add / Edit Master Barang Modal (Super Admin) */}
      {modalOpen && isSuperAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingItem ? 'Edit Master Barang' : 'Tambah Master Barang Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#475569] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Kode SKU</label>
                <input
                  type="text"
                  required
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Kategori</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#0F172A] mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Kursi Ergonomis Mesh Pro"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Lokasi Gudang</label>
                <select
                  value={formWarehouse}
                  onChange={(e) => setFormWarehouse(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {warehouses.map((wh) => (
                    <option key={wh.id} value={wh.name}>
                      {wh.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Nomor Rak</label>
                <input
                  type="text"
                  required
                  value={formRack}
                  onChange={(e) => setFormRack(e.target.value)}
                  placeholder="A-01-02"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Satuan</label>
                <select
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Harga Satuan (Rp)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={formUnitPrice}
                  onChange={(e) => setFormUnitPrice(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Stok Saat Ini</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Stok Minimum</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formMinStock}
                  onChange={(e) => setFormMinStock(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 border-t border-slate-100 pt-3 mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Tambah Barang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
