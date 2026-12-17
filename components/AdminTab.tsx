'use client';

import React, { useMemo, useState } from 'react';
import {
  History,
  Lock,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatDateTimeID } from '@/lib/seed-data';
import { AuditLogEntry, UserAccount, UserRole } from '@/lib/types';

interface AdminTabProps {
  currentUser: UserAccount;
  users: UserAccount[];
  auditLogs: AuditLogEntry[];
  onAddUser: (payload: {
    name: string;
    email: string;
    pin: string;
    role: UserRole;
    department: string;
  }) => { ok: boolean; message: string };
  onToggleUserActive: (userId: string) => void;
  onResetDemoData: () => void;
  onSwitchToSuperAdmin: () => void;
}

export default function AdminTab({
  currentUser,
  users,
  auditLogs,
  onAddUser,
  onToggleUserActive,
  onResetDemoData,
  onSwitchToSuperAdmin,
}: AdminTabProps) {
  const isSuperAdmin = currentUser.role === 'super_admin';

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPin, setNewPin] = useState('3333');
  const [newRole, setNewRole] = useState<UserRole>('admin');
  const [newDepartment, setNewDepartment] = useState('Operasional Gudang');
  const [userFeedback, setUserFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const [auditSearch, setAuditSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter((log) =>
      `${log.actorName} ${log.actorEmail} ${log.action} ${log.target} ${log.details}`
        .toLowerCase()
        .includes(q)
    );
  }, [auditLogs, auditSearch]);

  if (!isSuperAdmin) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center max-w-2xl mx-auto">
        <div className="mx-auto w-12 h-12 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
          Akses Terbatas untuk Super Admin
        </h2>
        <p className="mt-2 text-sm text-[#475569] leading-relaxed">
          Anda sedang masuk sebagai <strong>Admin Gudang ({currentUser.email})</strong>.
          Manajemen akun Admin/Super Admin, persetujuan akhir Audit Log, dan Reset Data Demo
          hanya tersedia bagi peran <strong>Super Admin</strong>.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSwitchToSuperAdmin}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Beralih Cepat ke Super Admin</span>
          </button>
        </div>
      </div>
    );
  }

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddUser({
      name: newName,
      email: newEmail,
      pin: newPin,
      role: newRole,
      department: newDepartment,
    });
    setUserFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setNewName('');
      setNewEmail('');
      setNewPin('3333');
    }
  };

  return (
    <div className="space-y-6">
      {/* User Management + System Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Add User Form */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#2563EB]" />
            <span>Tambah Akun Admin / Super Admin</span>
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Buat akun operator baru untuk akses multi-gudang
          </p>

          <form onSubmit={handleCreateUser} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Dina Rahmawati"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Email Akun</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="dina@lvarainventory.id"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">PIN (4 Digit)</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="admin">Admin Gudang</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Divisi / Gudang</label>
              <input
                type="text"
                required
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {userFeedback && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  userFeedback.ok
                    ? 'border-[#10B981]/50 bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#EF4444]/50 bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                {userFeedback.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              Tambahkan Pengguna
            </button>
          </form>
        </div>

        {/* User List & Demo Data Reset */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-[#2563EB]" />
              <span>Daftar Pengguna Terdaftar ({users.length})</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[#475569]">
                    <th className="py-2 pr-3 font-semibold">Nama &amp; Email</th>
                    <th className="py-2 px-3 font-semibold">Role &amp; PIN</th>
                    <th className="py-2 px-3 font-semibold">Status</th>
                    <th className="py-2 pl-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-[#0F172A]">
                            {u.name} {isSelf && '(Aktif Anda)'}
                          </div>
                          <div className="text-[11px] text-[#475569]">
                            {u.email} · {u.department}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[#2563EB]">
                            {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                          </div>
                          <div className="text-[11px] font-mono text-[#475569]">
                            PIN: {u.pin}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`font-semibold ${
                              u.active ? 'text-[#10B981]' : 'text-[#EF4444]'
                            }`}
                          >
                            {u.active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => onToggleUserActive(u.id)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Reset Demo Data */}
          <div className="rounded-xl border border-slate-200 bg-[#EFF6FF] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#2563EB] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Reset Data Demo Sistem</h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Kembalikan seluruh SKU, stok gudang, transaksi, user, dan audit log ke data awal.
                </p>
              </div>
            </div>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                  }}
                  className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DC2626] cursor-pointer"
                >
                  Ya, Reset Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2563EB] bg-white px-4 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <History className="w-4 h-4 text-[#2563EB]" />
              <span>Audit Log Aktivitas Sistem</span>
            </h2>
            <p className="text-xs text-[#475569]">
              Jejak perubahan data secara kronologis oleh Admin dan Super Admin
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Cari aktor, aksi, atau SKU..."
              className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[#475569]">
                <th className="py-2.5 pr-3 font-semibold">Waktu</th>
                <th className="py-2.5 px-3 font-semibold">Pengguna</th>
                <th className="py-2.5 px-3 font-semibold">Aksi</th>
                <th className="py-2.5 px-3 font-semibold">Target</th>
                <th className="py-2.5 pl-3 font-semibold">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-[#475569] whitespace-nowrap">
                    {formatDateTimeID(log.timestamp)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="font-semibold text-[#0F172A]">{log.actorName}</div>
                    <div className="text-[11px] text-[#475569]">
                      {log.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'} · {log.actorEmail}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#2563EB] whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[#0F172A]">{log.target}</td>
                  <td className="py-2.5 pl-3 text-[#475569]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
