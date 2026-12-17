'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  ClipboardCheck,
  Search,
  X,
} from 'lucide-react';
import { formatDateTimeID } from '@/lib/seed-data';
import {
  InventoryItem,
  StockTransaction,
  TransactionType,
  UserRole,
  Warehouse,
} from '@/lib/types';

interface TransactionsTabProps {
  items: InventoryItem[];
  warehouses: Warehouse[];
  transactions: StockTransaction[];
  userRole: UserRole;
  onRecordTransaction: (payload: {
    type: TransactionType;
    itemId: string;
    quantity: number;
    countedStock?: number;
    warehouse: string;
    targetWarehouse?: string;
    note: string;
  }) => { ok: boolean; message: string };
  onApproveOpname: (trxId: string, approve: boolean) => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  inbound: 'Barang Masuk',
  outbound: 'Barang Keluar',
  transfer: 'Transfer Gudang',
  opname: 'Stok Opname',
};

export default function TransactionsTab({
  items,
  warehouses,
  transactions,
  userRole,
  onRecordTransaction,
  onApproveOpname,
}: TransactionsTabProps) {
  const isSuperAdmin = userRole === 'super_admin';

  const [type, setType] = useState<TransactionType>('inbound');
  const [itemId, setItemId] = useState(items[0]?.id || '');
  const [quantity, setQuantity] = useState(10);
  const [countedStock, setCountedStock] = useState(items[0]?.stock || 0);
  const [targetWarehouse, setTargetWarehouse] = useState(
    warehouses[1]?.name || warehouses[0]?.name || ''
  );
  const [note, setNote] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const [historyFilter, setHistoryFilter] = useState<'ALL' | TransactionType>('ALL');
  const [search, setSearch] = useState('');

  const selectedItem = items.find((i) => i.id === itemId) || items[0];

  const handleSelectItem = (newId: string) => {
    setItemId(newId);
    const found = items.find((i) => i.id === newId);
    if (found) {
      setCountedStock(found.stock);
      const otherWh = warehouses.find((w) => w.name !== found.warehouse);
      if (otherWh) setTargetWarehouse(otherWh.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const result = onRecordTransaction({
      type,
      itemId: selectedItem.id,
      quantity: Math.max(1, Number(quantity) || 1),
      countedStock: type === 'opname' ? Math.max(0, Number(countedStock) || 0) : undefined,
      warehouse: selectedItem.warehouse,
      targetWarehouse: type === 'transfer' ? targetWarehouse : undefined,
      note:
        note.trim() ||
        `${TYPE_LABELS[type]} untuk ${selectedItem.name} (${selectedItem.sku})`,
    });

    setFormFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setNote('');
    }
  };

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((trx) => {
      if (historyFilter !== 'ALL' && trx.type !== historyFilter) return false;
      if (
        q &&
        !`${trx.code} ${trx.sku} ${trx.itemName} ${trx.createdBy} ${trx.note}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, historyFilter, search]);

  const pendingOpnames = transactions.filter(
    (t) => t.type === 'opname' && t.status === 'pending'
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Form Pencatatan Transaksi */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 h-fit">
        <h2 className="text-base font-bold text-[#0F172A]">
          Catat Pergerakan Stok
        </h2>
        <p className="text-xs text-[#475569] mt-0.5">
          Semua transaksi otomatis tercatat ke Audit Log sistem
        </p>

        {/* Type Selector */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(
            [
              { id: 'inbound', label: 'Barang Masuk', icon: ArrowDownToLine },
              { id: 'outbound', label: 'Barang Keluar', icon: ArrowUpFromLine },
              { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
              { id: 'opname', label: 'Stok Opname', icon: ClipboardCheck },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = type === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setType(opt.id);
                  setFormFeedback(null);
                  if (opt.id === 'opname' && selectedItem) {
                    setCountedStock(selectedItem.stock);
                  }
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                    : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Pilih Barang (SKU)
            </label>
            <select
              value={selectedItem?.id || ''}
              onChange={(e) => handleSelectItem(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              {items.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.sku} · {it.name} ({it.stock} {it.unit})
                </option>
              ))}
            </select>
            {selectedItem && (
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#475569]">
                <span>Lokasi: {selectedItem.warehouse} (Rak {selectedItem.rack})</span>
                <span className="font-mono font-bold text-[#0F172A]">
                  Stok: {selectedItem.stock} {selectedItem.unit}
                </span>
              </div>
            )}
          </div>

          {type === 'opname' ? (
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">
                Jumlah Fisik Hasil Hitung ({selectedItem?.unit})
              </label>
              <input
                type="number"
                min={0}
                required
                value={countedStock}
                onChange={(e) => setCountedStock(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
              {selectedItem && (
                <p className="mt-1 text-[11px] text-[#475569]">
                  Selisih terhadap sistem:{' '}
                  <strong className="font-mono text-[#0F172A]">
                    {countedStock - selectedItem.stock >= 0 ? '+' : ''}
                    {countedStock - selectedItem.stock} {selectedItem.unit}
                  </strong>
                  {!isSuperAdmin && ' · Memerlukan persetujuan Super Admin'}
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">
                Jumlah ({selectedItem?.unit || 'unit'})
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}

          {type === 'transfer' && (
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">
                Gudang Tujuan Transfer
              </label>
              <select
                value={targetWarehouse}
                onChange={(e) => setTargetWarehouse(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                {warehouses
                  .filter((w) => w.name !== selectedItem?.warehouse)
                  .map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Catatan / Referensi Dokumen
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Surat Jalan SJ-2026-88 atau hasil opname rak A-01"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {formFeedback && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs ${
                formFeedback.ok
                  ? 'border-[#10B981]/50 bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#EF4444]/50 bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              {formFeedback.text}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            Simpan Transaksi {TYPE_LABELS[type]}
          </button>
        </form>
      </div>

      {/* Right: Pending Opname Approvals + Transaction History */}
      <div className="lg:col-span-8 space-y-5">
        {pendingOpnames.length > 0 && (
          <div className="rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Koreksi Stok Opname Menunggu Persetujuan ({pendingOpnames.length})
                </h3>
                <p className="text-xs text-[#475569]">
                  {isSuperAdmin
                    ? 'Sebagai Super Admin, Anda dapat menyetujui atau menolak penyesuaian stok fisik.'
                    : 'Hanya Super Admin yang dapat menyetujui koreksi stok opname.'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {pendingOpnames.map((op) => (
                <div
                  key={op.id}
                  className="rounded-xl border border-amber-200 bg-white p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#0F172A]">
                      {op.code} · {op.sku} · {op.itemName}
                    </div>
                    <div className="text-[#475569] mt-0.5">
                      Sistem: <strong className="font-mono">{op.systemStockBefore}</strong> &rarr;
                      Fisik: <strong className="font-mono">{op.countedStock}</strong> ({op.quantity >= 0 ? `+${op.quantity}` : op.quantity} {op.unit}) · Diajukan oleh {op.createdBy}
                    </div>
                    <div className="text-[11px] text-[#475569] mt-0.5">{op.note}</div>
                  </div>
                  {isSuperAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onApproveOpname(op.id, true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveOpname(op.id, false)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Riwayat Transaksi Gudang
              </h2>
              <p className="text-xs text-[#475569]">
                Total {filteredHistory.length} catatan pergerakan barang
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kode / SKU / pencatat..."
                  className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5">
                {(['ALL', 'inbound', 'outbound', 'transfer', 'opname'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setHistoryFilter(t)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      historyFilter === t
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t === 'ALL' ? 'Semua' : TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2.5 pr-3 font-semibold">Kode &amp; Waktu</th>
                  <th className="py-2.5 px-3 font-semibold">Tipe</th>
                  <th className="py-2.5 px-3 font-semibold">SKU &amp; Barang</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Jumlah</th>
                  <th className="py-2.5 px-3 font-semibold">Gudang</th>
                  <th className="py-2.5 px-3 font-semibold">Pencatat</th>
                  <th className="py-2.5 pl-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((trx) => (
                  <tr key={trx.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-mono font-semibold text-[#0F172A]">{trx.code}</div>
                      <div className="text-[11px] text-[#475569]">
                        {formatDateTimeID(trx.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          trx.type === 'inbound'
                            ? 'text-[#10B981]'
                            : trx.type === 'outbound'
                              ? 'text-[#EF4444]'
                              : trx.type === 'transfer'
                                ? 'text-[#2563EB]'
                                : 'text-[#F59E0B]'
                        }`}
                      >
                        {TYPE_LABELS[trx.type]}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#0F172A]">{trx.itemName}</div>
                      <div className="text-[11px] text-[#475569]">{trx.note}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#0F172A] whitespace-nowrap">
                      {trx.type === 'inbound'
                        ? `+${trx.quantity}`
                        : trx.type === 'outbound'
                          ? `-${trx.quantity}`
                          : trx.quantity >= 0 && trx.type === 'opname'
                            ? `+${trx.quantity}`
                            : trx.quantity}{' '}
                      {trx.unit}
                    </td>
                    <td className="py-3 px-3 text-[#475569]">
                      <div>{trx.warehouse}</div>
                      {trx.targetWarehouse && (
                        <div className="text-[11px] text-[#2563EB]">
                          &rarr; {trx.targetWarehouse}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-[#0F172A]">{trx.createdBy}</div>
                      <div className="text-[11px] text-[#475569]">
                        {trx.createdByRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                      </div>
                    </td>
                    <td className="py-3 pl-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          trx.status === 'approved'
                            ? 'text-[#10B981]'
                            : trx.status === 'pending'
                              ? 'text-[#F59E0B]'
                              : 'text-[#EF4444]'
                        }`}
                      >
                        {trx.status === 'approved'
                          ? 'Disetujui'
                          : trx.status === 'pending'
                            ? 'Menunggu'
                            : 'Ditolak'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
