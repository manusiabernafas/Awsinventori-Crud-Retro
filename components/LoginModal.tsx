'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, Mail, ShieldCheck, UserCheck, X } from 'lucide-react';
import { UserAccount } from '@/lib/types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserAccount[];
  currentUser: UserAccount;
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  users,
  currentUser,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState('admin@lvarainventory.id');
  const [pin, setPin] = useState('1111');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!matched) {
      setError('Email akun tidak ditemukan dalam sistem.');
      return;
    }
    if (!matched.active) {
      setError('Akun ini sedang dinonaktifkan oleh Super Admin.');
      return;
    }
    if (matched.pin !== pin.trim()) {
      setError('PIN tidak sesuai. Periksa kembali 4 digit PIN Anda.');
      return;
    }

    onLoginSuccess(matched);
    onClose();
  };

  const applyDemo = (demoEmail: string, demoPin: string) => {
    setEmail(demoEmail);
    setPin(demoPin);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="login-modal-title"
              className="font-pixel text-2xl font-bold text-[#0F172A]"
            >
              Masuk LvaraInventory
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              Aktif saat ini: <strong className="text-[#0F172A]">{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal login"
            className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Credential Buttons */}
        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold text-[#475569]">Akun Demo Siap Pakai:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => applyDemo('admin@lvarainventory.id', '1111')}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-left hover:border-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A]">Admin Gudang</div>
                <div className="text-[11px] text-[#475569] truncate">
                  admin@lvarainventory.id
                </div>
                <div className="text-[11px] font-mono font-semibold text-[#2563EB]">
                  PIN: 1111
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => applyDemo('superadmin@lvarainventory.id', '9999')}
              className="flex items-start gap-2.5 rounded-xl border border-[#2563EB]/40 bg-[#EFF6FF] p-3 text-left hover:border-[#2563EB] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A]">Super Admin</div>
                <div className="text-[11px] text-[#475569] truncate">
                  superadmin@lvarainventory.id
                </div>
                <div className="text-[11px] font-mono font-semibold text-[#2563EB]">
                  PIN: 9999
                </div>
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Email Akun
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@lvarainventory.id"
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              PIN Keamanan (4 Digit)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-[#EF4444]/40 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Masuk Sekarang</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
