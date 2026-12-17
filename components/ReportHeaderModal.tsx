'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { DEFAULT_REPORT_HEADER } from '@/lib/seed-data';
import { ReportHeaderConfig, UserAccount } from '@/lib/types';

interface ReportHeaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ReportHeaderConfig;
  currentUser: UserAccount;
  onSaveConfig: (next: ReportHeaderConfig) => void;
  onExportExcelWithConfig: (next: ReportHeaderConfig) => void;
  onExportPdfWithConfig: (next: ReportHeaderConfig) => void;
}

const ACCENT_OPTIONS: { value: ReportHeaderConfig['accentColor']; label: string }[] = [
  { value: '#2563EB', label: 'Cobalt Blue' },
  { value: '#0F172A', label: 'Navy Slate' },
  { value: '#1E40AF', label: 'Royal Blue' },
];

export default function ReportHeaderModal({
  isOpen,
  onClose,
  config,
  currentUser,
  onSaveConfig,
  onExportExcelWithConfig,
  onExportPdfWithConfig,
}: ReportHeaderModalProps) {
  const [draft, setDraft] = useState<ReportHeaderConfig>(config);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kop-modal-title"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="kop-modal-title"
              className="font-pixel text-2xl font-bold text-[#0F172A] flex items-center gap-2"
            >
              <Printer className="w-5 h-5 text-[#2563EB]" />
              <span>Kop Laporan Custom (Excel &amp; PDF)</span>
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              Sesuaikan identitas perusahaan, nomor dokumen, dan blok tanda tangan sebelum mencetak laporan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan kop laporan"
            className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Kop Preview */}
        <div className="mt-4 rounded-xl border border-slate-200 overflow-hidden bg-[#F8FAFC]">
          <div
            className="px-5 py-4 text-white transition-colors"
            style={{ backgroundColor: draft.accentColor }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-sm sm:text-base font-bold tracking-wide uppercase">
                  {draft.companyName || 'NAMA PERUSAHAAN'}
                </div>
                <div className="text-xs opacity-95 mt-0.5">
                  {draft.divisionName || 'Divisi Gudang'}
                </div>
                <div className="text-[11px] opacity-85 mt-1">{draft.address}</div>
                <div className="text-[11px] opacity-85">{draft.contactInfo}</div>
              </div>
              <div className="text-right text-[11px] space-y-0.5">
                <div className="font-mono font-bold">{draft.documentNumber}</div>
                <div className="opacity-90">
                  Dicetak: {currentUser.name} (
                  {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
                </div>
              </div>
            </div>
          </div>
          <div className="px-5 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A]">{draft.reportTitle}</span>
            <span className="text-[11px] text-[#475569]">
              {draft.showSignatureBlock
                ? `Tanda tangan: ${draft.citySign}`
                : 'Tanpa blok tanda tangan'}
            </span>
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Nama Perusahaan / Instansi
            </label>
            <input
              type="text"
              required
              value={draft.companyName}
              onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Divisi / Unit Gudang
            </label>
            <input
              type="text"
              required
              value={draft.divisionName}
              onChange={(e) => setDraft({ ...draft, divisionName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#0F172A] mb-1">
              Alamat Lengkap
            </label>
            <input
              type="text"
              required
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#0F172A] mb-1">
              Kontak (Telepon &amp; Email)
            </label>
            <input
              type="text"
              required
              value={draft.contactInfo}
              onChange={(e) => setDraft({ ...draft, contactInfo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Judul Laporan
            </label>
            <input
              type="text"
              required
              value={draft.reportTitle}
              onChange={(e) => setDraft({ ...draft, reportTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Nomor Dokumen
            </label>
            <input
              type="text"
              required
              value={draft.documentNumber}
              onChange={(e) => setDraft({ ...draft, documentNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Kota Pengesahan (Tanda Tangan)
            </label>
            <input
              type="text"
              required
              value={draft.citySign}
              onChange={(e) => setDraft({ ...draft, citySign: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Warna Header Kop PDF
            </label>
            <div className="flex items-center gap-2 pt-0.5">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDraft({ ...draft, accentColor: opt.value })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                    draft.accentColor === opt.value
                      ? 'border-[#0F172A] bg-[#EFF6FF] text-[#0F172A]'
                      : 'border-slate-200 bg-white text-[#475569]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-xs inline-block"
                    style={{ backgroundColor: opt.value }}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 flex items-center gap-2.5 pt-1">
            <input
              id="toggle-sig-block"
              type="checkbox"
              checked={draft.showSignatureBlock}
              onChange={(e) =>
                setDraft({ ...draft, showSignatureBlock: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 accent-[#2563EB] cursor-pointer"
            />
            <label
              htmlFor="toggle-sig-block"
              className="text-xs font-medium text-[#0F172A] cursor-pointer"
            >
              Sertakan blok tanda tangan operator ({currentUser.name}) di bagian akhir laporan
            </label>
          </div>

          {/* Action Footer */}
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 mt-2">
            <button
              type="button"
              onClick={() => setDraft(DEFAULT_REPORT_HEADER)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSaveConfig(draft);
                  onExportExcelWithConfig(draft);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/50 bg-white px-3.5 py-2 text-xs font-semibold text-[#065F46] hover:bg-[#ECFDF5] cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
                <span>Simpan &amp; Export Excel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveConfig(draft);
                  onExportPdfWithConfig(draft);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#93C5FD]" />
                <span>Simpan &amp; Export PDF</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Kop</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
