'use client';

import React, { useState } from 'react';
import { LogIn, Menu, ShieldCheck, UserCheck, X } from 'lucide-react';
import { AppTab, UserAccount, UserRole } from '@/lib/types';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  currentUser: UserAccount;
  onQuickSwitchRole: (role: UserRole) => void;
  onOpenLogin: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'analytics', label: 'Analitik' },
  { id: 'inventory', label: 'Master Barang' },
  { id: 'transactions', label: 'Transaksi Stok' },
  { id: 'admin', label: 'Audit & User' },
];

export default function Navbar({
  activeTab,
  onSelectTab,
  currentUser,
  onQuickSwitchRole,
  onOpenLogin,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isSuperAdmin = currentUser.role === 'super_admin';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('analytics')}
          className="font-pixel text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#2563EB] transition-colors"
        >
          LvaraInventory
        </button>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#2563EB] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#2563EB] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Role Badge + Quick Switcher + Login Modal Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Active Role Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${
              isSuperAdmin
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#EFF6FF] text-[#2563EB] border border-[#93C5FD]'
            }`}
          >
            {isSuperAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <UserCheck className="w-3.5 h-3.5" />
            )}
            <span>{isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}</span>
          </span>

          {/* Quick Role Switcher */}
          <div
            role="group"
            aria-label="Role Switcher Cepat"
            className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onQuickSwitchRole('admin')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                !isSuperAdmin
                  ? 'bg-white text-[#0F172A] shadow-xs border border-slate-200'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => onQuickSwitchRole('super_admin')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSuperAdmin
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Super Admin
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Login</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className="md:hidden rounded-lg border border-slate-200 p-1.5 text-[#0F172A] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] text-[#475569]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
            <span className="text-xs text-[#475569]">Ganti Role Cepat:</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onQuickSwitchRole('admin')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  !isSuperAdmin
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-slate-100 text-[#475569]'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => onQuickSwitchRole('super_admin')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  isSuperAdmin
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-[#475569]'
                }`}
              >
                Super Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
