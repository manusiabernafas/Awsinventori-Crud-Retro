'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FileSpreadsheet, FileText, CheckCircle2, Printer, X } from 'lucide-react';
import { motion } from 'motion/react';
import AdminTab from '@/components/AdminTab';
import AnalyticsTab from '@/components/AnalyticsTab';
import HeroSection from '@/components/HeroSection';
import InventoryTab from '@/components/InventoryTab';
import LoginModal from '@/components/LoginModal';
import Navbar from '@/components/Navbar';
import ReportHeaderModal from '@/components/ReportHeaderModal';
import TransactionsTab from '@/components/TransactionsTab';
import { exportToExcel, exportToPdf } from '@/lib/export-utils';
import {
  DEFAULT_REPORT_HEADER,
  getInitialStore,
  STORAGE_KEY,
} from '@/lib/seed-data';
import {
  AppTab,
  AuditLogEntry,
  InventoryItem,
  LvaraStore,
  PromptDraft,
  ReportHeaderConfig,
  StockTransaction,
  TransactionType,
  UserAccount,
  UserRole,
} from '@/lib/types';

export default function HomePage() {
  const [store, setStore] = useState<LvaraStore>(() => getInitialStore());
  const [activeTab, setActiveTab] = useState<AppTab>('analytics');
  const [loginOpen, setLoginOpen] = useState(false);
  const [kopModalOpen, setKopModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hasLoadedStorage = useRef(false);

  // Hydrate from SQLite (/api/store) with localStorage fallback on client mount
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      try {
        const res = await fetch('/api/store', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { ok: boolean; store?: LvaraStore };
          if (
            !cancelled &&
            data.ok &&
            data.store &&
            Array.isArray(data.store.items) &&
            Array.isArray(data.store.users)
          ) {
            setStore(data.store);
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data.store));
            } catch {
              // Ignore quota errors
            }
            hasLoadedStorage.current = true;
            return;
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as LvaraStore;
          if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.users)) {
            setStore(parsed);
          }
        }
      } catch {
        // Keep initial seed data
      } finally {
        hasLoadedStorage.current = true;
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-persist every state update to localStorage and SQLite
  useEffect(() => {
    if (!hasLoadedStorage.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }

    fetch('/api/store', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ store }),
    }).catch(() => {
      // Ignore offline errors; localStorage remains in sync
    });
  }, [store]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const currentUser: UserAccount =
    store.users.find((u) => u.id === store.currentUserId && u.active) ||
    store.users.find((u) => u.active) ||
    store.users[0];

  const makeAuditEntry = (
    actor: UserAccount,
    action: string,
    target: string,
    details: string
  ): AuditLogEntry => ({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    target,
    details,
  });

  const handleQuickSwitchRole = (role: UserRole) => {
    const targetUser = store.users.find((u) => u.role === role && u.active);
    if (!targetUser) {
      showToast('Tidak ditemukan akun aktif untuk role tersebut.');
      return;
    }
    setStore((prev) => ({
      ...prev,
      currentUserId: targetUser.id,
    }));
    showToast(
      `Berhasil beralih ke ${targetUser.name} (${role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`
    );
  };

  const handleNavigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    const el = document.getElementById('erp-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Core transaction recorder with stock validation + Audit Log
  const handleRecordTransaction = (payload: {
    type: TransactionType;
    itemId: string;
    quantity: number;
    countedStock?: number;
    warehouse: string;
    targetWarehouse?: string;
    note: string;
  }): { ok: boolean; message: string } => {
    const item = store.items.find((i) => i.id === payload.itemId);
    if (!item) {
      return { ok: false, message: 'SKU barang tidak ditemukan.' };
    }

    if (
      (payload.type === 'outbound' || payload.type === 'transfer') &&
      payload.quantity > item.stock
    ) {
      return {
        ok: false,
        message: `Stok tidak mencukupi! Permintaan ${payload.quantity} ${item.unit} melebihi stok tersedia (${item.stock} ${item.unit}).`,
      };
    }

    const nowIso = new Date().toISOString();
    const trxCode = `TRX-202612-${String(store.transactions.length + 101).padStart(3, '0')}`;
    const isSuperAdmin = currentUser.role === 'super_admin';

    let trxQuantity = payload.quantity;
    let trxStatus: StockTransaction['status'] = 'approved';
    let auditAction = payload.type.toUpperCase();
    let auditDetail = '';

    let nextItems = [...store.items];

    if (payload.type === 'inbound') {
      nextItems = nextItems.map((it) =>
        it.id === item.id
          ? { ...it, stock: it.stock + payload.quantity, daysIdle: 0, updatedAt: nowIso }
          : it
      );
      auditDetail = `Barang masuk +${payload.quantity} ${item.unit} ke ${payload.warehouse}. Stok akhir: ${item.stock + payload.quantity} ${item.unit}.`;
    } else if (payload.type === 'outbound') {
      nextItems = nextItems.map((it) =>
        it.id === item.id
          ? {
              ...it,
              stock: it.stock - payload.quantity,
              monthlyOutbound: it.monthlyOutbound + payload.quantity,
              daysIdle: 0,
              updatedAt: nowIso,
            }
          : it
      );
      auditDetail = `Barang keluar -${payload.quantity} ${item.unit} dari ${item.warehouse}. Sisa stok: ${item.stock - payload.quantity} ${item.unit}.`;
    } else if (payload.type === 'transfer') {
      const destWarehouse = payload.targetWarehouse || store.warehouses[0].name;
      nextItems = nextItems.map((it) =>
        it.id === item.id
          ? { ...it, stock: it.stock - payload.quantity, daysIdle: 0, updatedAt: nowIso }
          : it
      );
      const destExisting = nextItems.find(
        (it) => it.sku === item.sku && it.warehouse === destWarehouse
      );
      if (destExisting) {
        nextItems = nextItems.map((it) =>
          it.id === destExisting.id
            ? { ...it, stock: it.stock + payload.quantity, daysIdle: 0, updatedAt: nowIso }
            : it
        );
      } else {
        nextItems.push({
          ...item,
          id: `itm-${Date.now()}`,
          warehouse: destWarehouse,
          stock: payload.quantity,
          monthlyOutbound: 0,
          daysIdle: 0,
          updatedAt: nowIso,
        });
      }
      auditDetail = `Transfer ${payload.quantity} ${item.unit} dari ${item.warehouse} ke ${destWarehouse}.`;
    } else if (payload.type === 'opname') {
      const counted =
        payload.countedStock !== undefined ? payload.countedStock : payload.quantity;
      const diff = counted - item.stock;
      trxQuantity = diff;
      if (isSuperAdmin) {
        trxStatus = 'approved';
        auditAction = 'OPNAME_APPROVE';
        nextItems = nextItems.map((it) =>
          it.id === item.id ? { ...it, stock: counted, daysIdle: 0, updatedAt: nowIso } : it
        );
        auditDetail = `Koreksi stok opname langsung disetujui Super Admin: ${item.stock} -> ${counted} ${item.unit} (selisih ${diff >= 0 ? `+${diff}` : diff}).`;
      } else {
        trxStatus = 'pending';
        auditAction = 'OPNAME_SUBMIT';
        auditDetail = `Admin mengajukan koreksi stok opname: sistem ${item.stock} -> fisik ${counted} ${item.unit}. Menunggu persetujuan Super Admin.`;
      }
    }

    const newTrx: StockTransaction = {
      id: `trx-${Date.now()}`,
      code: trxCode,
      type: payload.type,
      itemId: item.id,
      sku: item.sku,
      itemName: item.name,
      quantity: trxQuantity,
      systemStockBefore: payload.type === 'opname' ? item.stock : undefined,
      countedStock:
        payload.type === 'opname'
          ? payload.countedStock !== undefined
            ? payload.countedStock
            : payload.quantity
          : undefined,
      unit: item.unit,
      warehouse: payload.warehouse || item.warehouse,
      targetWarehouse: payload.targetWarehouse,
      note: payload.note,
      status: trxStatus,
      createdBy: currentUser.name,
      createdByEmail: currentUser.email,
      createdByRole: currentUser.role,
      createdAt: nowIso,
    };

    const newAudit = makeAuditEntry(
      currentUser,
      auditAction,
      `${item.sku} · ${item.name}`,
      auditDetail
    );

    setStore((prev) => ({
      ...prev,
      items: nextItems,
      transactions: [newTrx, ...prev.transactions],
      auditLogs: [newAudit, ...prev.auditLogs],
    }));

    return {
      ok: true,
      message:
        trxStatus === 'pending'
          ? `Pengajuan Opname ${trxCode} disimpan. Menunggu persetujuan Super Admin.`
          : `Transaksi ${trxCode} (${item.name}) berhasil dicatat & stok diperbarui.`,
    };
  };

  const handleConfirmPromptDraft = (draft: PromptDraft) => {
    return handleRecordTransaction({
      type: draft.type,
      itemId: draft.itemId,
      quantity: draft.quantity,
      countedStock: draft.type === 'opname' ? draft.quantity : undefined,
      warehouse: draft.warehouse,
      targetWarehouse: draft.targetWarehouse,
      note: draft.note,
    });
  };

  const handleQuickReorder = (item: InventoryItem, qty: number) => {
    const res = handleRecordTransaction({
      type: 'inbound',
      itemId: item.id,
      quantity: qty,
      warehouse: item.warehouse,
      note: `Restock otomatis dari Reorder Alert (+${qty} ${item.unit})`,
    });
    if (res.ok) {
      showToast(`Restock +${qty} ${item.unit} untuk ${item.name} berhasil dicatat!`);
    }
  };

  const handleApproveOpname = (trxId: string, approve: boolean) => {
    if (currentUser.role !== 'super_admin') return;
    const trx = store.transactions.find((t) => t.id === trxId);
    if (!trx || trx.status !== 'pending') return;

    const nowIso = new Date().toISOString();
    let nextItems = [...store.items];
    if (approve && trx.countedStock !== undefined) {
      nextItems = nextItems.map((it) =>
        it.id === trx.itemId
          ? { ...it, stock: trx.countedStock!, daysIdle: 0, updatedAt: nowIso }
          : it
      );
    }

    const nextTransactions = store.transactions.map((t) =>
      t.id === trxId ? { ...t, status: approve ? 'approved' : 'rejected' } : t
    ) as StockTransaction[];

    const audit = makeAuditEntry(
      currentUser,
      approve ? 'OPNAME_APPROVE' : 'OPNAME_REJECT',
      `${trx.sku} · ${trx.itemName}`,
      approve
        ? `Menyetujui koreksi opname ${trx.code} menjadi ${trx.countedStock} ${trx.unit}.`
        : `Menolak koreksi opname ${trx.code}. Stok tetap mengikuti catatan sistem.`
    );

    setStore((prev) => ({
      ...prev,
      items: nextItems,
      transactions: nextTransactions,
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(
      approve
        ? `Koreksi stok opname ${trx.code} disetujui.`
        : `Koreksi stok opname ${trx.code} ditolak.`
    );
  };

  // Master Item CRUD (Super Admin)
  const handleAddItem = (
    itemData: Omit<InventoryItem, 'id' | 'updatedAt' | 'monthlyOutbound' | 'daysIdle'>
  ) => {
    if (currentUser.role !== 'super_admin') return;
    const newItem: InventoryItem = {
      ...itemData,
      id: `itm-${Date.now()}`,
      monthlyOutbound: 0,
      daysIdle: 0,
      updatedAt: new Date().toISOString(),
    };
    const audit = makeAuditEntry(
      currentUser,
      'CREATE_ITEM',
      `${newItem.sku} · ${newItem.name}`,
      `Menambahkan SKU baru di ${newItem.warehouse} (Rak ${newItem.rack}) dengan stok awal ${newItem.stock} ${newItem.unit}.`
    );
    setStore((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(`Master barang ${newItem.sku} berhasil ditambahkan.`);
  };

  const handleUpdateItem = (id: string, updates: Partial<InventoryItem>) => {
    if (currentUser.role !== 'super_admin') return;
    const target = store.items.find((i) => i.id === id);
    if (!target) return;
    const audit = makeAuditEntry(
      currentUser,
      'UPDATE_ITEM',
      `${updates.sku || target.sku} · ${updates.name || target.name}`,
      `Memperbarui detail master barang di ${updates.warehouse || target.warehouse}.`
    );
    setStore((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === id ? { ...it, ...updates, updatedAt: new Date().toISOString() } : it
      ),
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(`Master barang ${updates.sku || target.sku} diperbarui.`);
  };

  const handleDeleteItem = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = store.items.find((i) => i.id === id);
    if (!target) return;
    const audit = makeAuditEntry(
      currentUser,
      'DELETE_ITEM',
      `${target.sku} · ${target.name}`,
      `Menghapus master barang ${target.name} dari ${target.warehouse}.`
    );
    setStore((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(`Master barang ${target.sku} dihapus.`);
  };

  const handleUpdateWarehouseCapacity = (id: string, capacityUnits: number) => {
    if (currentUser.role !== 'super_admin') return;
    const wh = store.warehouses.find((w) => w.id === id);
    if (!wh) return;
    const audit = makeAuditEntry(
      currentUser,
      'WAREHOUSE_UPDATE',
      wh.name,
      `Menaikkan kapasitas gudang dari ${wh.capacityUnits} menjadi ${capacityUnits} unit.`
    );
    setStore((prev) => ({
      ...prev,
      warehouses: prev.warehouses.map((w) =>
        w.id === id ? { ...w, capacityUnits } : w
      ),
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(`Kapasitas ${wh.name} diperbarui menjadi ${capacityUnits} unit.`);
  };

  // User Management (Super Admin)
  const handleAddUser = (payload: {
    name: string;
    email: string;
    pin: string;
    role: UserRole;
    department: string;
  }) => {
    if (currentUser.role !== 'super_admin') {
      return { ok: false, message: 'Hanya Super Admin yang dapat menambah akun.' };
    }
    if (
      store.users.some(
        (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
      )
    ) {
      return { ok: false, message: 'Email tersebut sudah terdaftar.' };
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      pin: payload.pin.trim(),
      role: payload.role,
      active: true,
      department: payload.department.trim(),
      createdAt: new Date().toISOString(),
    };
    const audit = makeAuditEntry(
      currentUser,
      'USER_CREATE',
      newUser.email,
      `Menambahkan akun ${newUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'} atas nama ${newUser.name}.`
    );
    setStore((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      auditLogs: [audit, ...prev.auditLogs],
    }));
    return { ok: true, message: `Akun ${newUser.email} berhasil dibuat.` };
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'super_admin' || userId === currentUser.id) return;
    const target = store.users.find((u) => u.id === userId);
    if (!target) return;
    const nextActive = !target.active;
    const audit = makeAuditEntry(
      currentUser,
      'USER_TOGGLE',
      target.email,
      `${nextActive ? 'Mengaktifkan' : 'Menonaktifkan'} akses akun ${target.name}.`
    );
    setStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: nextActive } : u)),
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast(`Akun ${target.name} ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`);
  };

  const handleResetDemoData = () => {
    if (currentUser.role !== 'super_admin') return;
    const fresh = getInitialStore();
    fresh.currentUserId = currentUser.id;
    const resetAudit = makeAuditEntry(
      currentUser,
      'SYSTEM_RESET',
      'Seluruh Sistem LvaraInventory',
      'Mengembalikan data stok, gudang, transaksi, dan akun ke dataset awal demo.'
    );
    fresh.auditLogs = [resetAudit, ...fresh.auditLogs];
    setStore(fresh);
    showToast('Seluruh data demo berhasil direset ke kondisi awal.');
  };

  const activeReportHeader: ReportHeaderConfig =
    store.reportHeader || DEFAULT_REPORT_HEADER;

  const handleSaveReportHeader = (next: ReportHeaderConfig) => {
    const audit = makeAuditEntry(
      currentUser,
      'REPORT_HEADER_UPDATE',
      next.companyName,
      `Memperbarui Kop Laporan custom (${next.documentNumber} · ${next.reportTitle}).`
    );
    setStore((prev) => ({
      ...prev,
      reportHeader: next,
      auditLogs: [audit, ...prev.auditLogs],
    }));
    showToast('Kop Laporan custom berhasil disimpan.');
  };

  const handleExportExcel = (overrideHeader?: ReportHeaderConfig) => {
    const file = exportToExcel({
      items: store.items,
      transactions: store.transactions,
      warehouses: store.warehouses,
      auditLogs: store.auditLogs,
      currentUser,
      reportHeader: overrideHeader || activeReportHeader,
    });
    const sheetCount = currentUser.role === 'super_admin' ? 4 : 3;
    showToast(`Berhasil mengunduh ${file} (${sheetCount} worksheet dengan Kop Laporan).`);
  };

  const handleExportPdf = (overrideHeader?: ReportHeaderConfig) => {
    const file = exportToPdf({
      items: store.items,
      transactions: store.transactions,
      warehouses: store.warehouses,
      currentUser,
      reportHeader: overrideHeader || activeReportHeader,
    });
    showToast(`Berhasil mengunduh laporan PDF ${file} dengan Kop Laporan custom.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        currentUser={currentUser}
        onQuickSwitchRole={handleQuickSwitchRole}
        onOpenLogin={() => setLoginOpen(true)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-[#2563EB] bg-white px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs text-[#0F172A]">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="flex-1 font-medium">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="p-0.5 text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero + AI Prompt Bar + Stepped Pixel Divider + 3-Column Feature Cards */}
      <HeroSection
        items={store.items}
        warehouses={store.warehouses}
        onConfirmDraft={handleConfirmPromptDraft}
        onNavigateTab={handleNavigateTab}
      />

      {/* Main ERP Workspace */}
      <main
        id="erp-workspace"
        className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-8 sm:py-10"
      >
        {/* Workspace Toolbar: Tabs + Excel/PDF Exports */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'analytics', label: 'Analitik Gudang' },
                { id: 'inventory', label: 'Master Barang' },
                { id: 'transactions', label: 'Transaksi Stok' },
                { id: 'admin', label: 'Audit & User' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs text-[#475569] mr-1">
              Operator: <strong className="text-[#0F172A]">{currentUser.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => setKopModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2563EB]/40 bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Atur Kop Laporan</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportExcel()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/50 bg-white px-3.5 py-2 text-xs font-semibold text-[#065F46] hover:bg-[#ECFDF5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
              <span>Export Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportPdf()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#93C5FD]" />
              <span>Export PDF (.pdf)</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
          {activeTab === 'analytics' && (
            <AnalyticsTab
              items={store.items}
              warehouses={store.warehouses}
              transactions={store.transactions}
              onQuickReorder={handleQuickReorder}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryTab
              items={store.items}
              warehouses={store.warehouses}
              userRole={currentUser.role}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onUpdateWarehouseCapacity={handleUpdateWarehouseCapacity}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsTab
              items={store.items}
              warehouses={store.warehouses}
              transactions={store.transactions}
              userRole={currentUser.role}
              onRecordTransaction={handleRecordTransaction}
              onApproveOpname={handleApproveOpname}
            />
          )}

          {activeTab === 'admin' && (
            <AdminTab
              currentUser={currentUser}
              users={store.users}
              auditLogs={store.auditLogs}
              onAddUser={handleAddUser}
              onToggleUserActive={handleToggleUserActive}
              onResetDemoData={handleResetDemoData}
              onSwitchToSuperAdmin={() => handleQuickSwitchRole('super_admin')}
            />
          )}
        </motion.div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-base font-bold text-[#0F172A]">
              LvaraInventory
            </span>
            <span>· ERP Inventory &amp; Warehouse Management</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>SQLite &amp; penyimpanan lokal aktif · Demo Admin (PIN 1111) &amp; Super Admin (PIN 9999)</span>
            <span aria-hidden="true">·</span>
            <Link
              href="/tampilan-asset"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Tampilan Asset
            </Link>
          </div>
        </div>
      </footer>

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        users={store.users}
        currentUser={currentUser}
        onLoginSuccess={(user) => {
          setStore((prev) => ({ ...prev, currentUserId: user.id }));
          showToast(
            `Berhasil masuk sebagai ${user.name} (${user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`
          );
        }}
      />

      {kopModalOpen && (
        <ReportHeaderModal
          isOpen={kopModalOpen}
          onClose={() => setKopModalOpen(false)}
          config={activeReportHeader}
          currentUser={currentUser}
          onSaveConfig={handleSaveReportHeader}
          onExportExcelWithConfig={(next) => handleExportExcel(next)}
          onExportPdfWithConfig={(next) => handleExportPdf(next)}
        />
      )}
    </div>
  );
}
