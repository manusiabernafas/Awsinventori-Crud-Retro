import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Image as ImageIcon } from 'lucide-react';

interface AssetItem {
  file: string;
  title: string;
  dimensions: string;
  description: string;
}

const BRAND_ASSETS: AssetItem[] = [
  {
    file: 'logo-lvarainventory-1x1.png',
    title: 'Logo & Nama LvaraInventory (Rasio 1:1)',
    dimensions: '1024 × 1024 px · PNG',
    description:
      'Logo ikonik maskot kardus piksel dan wordmark Pixelify Sans dalam rasio persegi 1:1.',
  },
  {
    file: 'thumbnail-lvarainventory-1920x720.png',
    title: 'Thumbnail Landscape Fitur Aplikasi (1920 × 720)',
    dimensions: '1920 × 720 px · PNG',
    description:
      'Banner landscape berlatar micro-grid lengkap dengan daftar fitur utama LvaraInventory.',
  },
];

const SCREENSHOT_ASSETS: AssetItem[] = [
  {
    file: '01-hero-ai-prompt-bar.png',
    title: '01. Hero Section & AI Warehouse Prompt Bar',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Tampilan awal micro-grid 20×20, maskot piksel, input AI Prompt Bar dengan draf otomatis, Stepped Pixel Divider, dan 3 kartu fitur.',
  },
  {
    file: '02-analitik-gudang.png',
    title: '02. Analitik Gudang Mendalam',
    dimensions: 'Screenshot UI · PNG',
    description:
      '6 KPI Gudang, grafik batang Inbound vs Outbound, utilisasi kapasitas multi-gudang, ABC Analysis, Fast/Slow Moving, dan Reorder Alert.',
  },
  {
    file: '03-master-barang-sku.png',
    title: '03. Master Barang (SKU & Multi-Lokasi Rak)',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Direktori multi-gudang Jakarta/Bandung/Surabaya, filter status Aman/Menipis/Kritis, serta aksi tambah/edit/hapus Super Admin.',
  },
  {
    file: '04-transaksi-stok.png',
    title: '04. Transaksi Stok & Persetujuan Opname',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Formulir Inbound, Outbound, Transfer Gudang, dan Stok Opname beserta antrean persetujuan Super Admin.',
  },
  {
    file: '05-audit-log-dan-user.png',
    title: '05. Manajemen User & Audit Log (Super Admin)',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Pembuatan akun Admin/Super Admin baru, aktivasi akun, reset data demo, dan Audit Log kronologis.',
  },
  {
    file: '06-modal-login-role.png',
    title: '06. Modal Login & Akun Demo Multi-Role',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Dialog login dengan pengisian cepat akun demo Admin (PIN 1111) dan Super Admin (PIN 9999).',
  },
  {
    file: '07-modal-kop-laporan-custom.png',
    title: '07. Modal Kop Laporan Custom (Excel & PDF)',
    dimensions: 'Screenshot UI · PNG',
    description:
      'Pengaturan dan pratinjau langsung Kop Laporan perusahaan sebelum mencetak file Excel (.xlsx) dan PDF (.pdf).',
  },
];

export default function TampilanAssetPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          <Link
            href="/"
            className="font-pixel text-2xl font-bold tracking-tight text-[#0F172A] hover:text-[#2563EB] transition-colors"
          >
            LvaraInventory
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Aplikasi ERP</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-2">
            <ImageIcon className="w-4 h-4" />
            <span>Direktori: /Tampilan Asset/</span>
          </div>
          <h1 className="font-pixel text-3xl sm:text-4xl font-bold text-[#0F172A]">
            Tampilan Asset &amp; Dokumentasi Visual
          </h1>
          <p className="mt-2 text-sm text-[#475569] max-w-2xl">
            Seluruh file PNG di bawah ini tersimpan di folder <code className="font-mono text-[#0F172A]">Tampilan Asset/</code> pada root proyek, mencakup logo 1:1, thumbnail landscape 1920×720, serta screenshot seluruh fitur utama LvaraInventory.
          </p>
        </div>

        {/* Brand Logo & Landscape Thumbnail */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A]">
            Logo (1:1) &amp; Thumbnail Landscape (1920 × 720)
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {BRAND_ASSETS.map((asset, idx) => (
              <div
                key={asset.file}
                className={`${
                  idx === 0 ? 'lg:col-span-4' : 'lg:col-span-8'
                } rounded-2xl border border-slate-200 bg-white overflow-hidden`}
              >
                <div className="bg-[#F8FAFC] border-b border-slate-200 p-4 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/tampilan-asset/${asset.file}`}
                    alt={asset.title}
                    referrerPolicy="no-referrer"
                    className="max-h-72 w-auto rounded-lg border border-slate-200 object-contain"
                  />
                </div>
                <div className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{asset.title}</h3>
                    <p className="text-xs font-mono text-[#2563EB] mt-0.5">
                      {asset.file} · {asset.dimensions}
                    </p>
                    <p className="text-xs text-[#475569] mt-1.5">{asset.description}</p>
                  </div>
                  <a
                    href={`/tampilan-asset/${asset.file}`}
                    download={asset.file}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* All Feature Screenshots */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A]">
            Screenshot Tampilan &amp; Fitur Aplikasi (7 Layar)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SCREENSHOT_ASSETS.map((asset) => (
              <div
                key={asset.file}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div className="bg-[#F8FAFC] border-b border-slate-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/tampilan-asset/${asset.file}`}
                    alt={asset.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-64 object-cover object-top rounded-lg border border-slate-200"
                  />
                </div>
                <div className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{asset.title}</h3>
                    <p className="text-xs font-mono text-[#2563EB] mt-0.5">
                      {asset.file}
                    </p>
                    <p className="text-xs text-[#475569] mt-1.5">{asset.description}</p>
                  </div>
                  <a
                    href={`/tampilan-asset/${asset.file}`}
                    download={asset.file}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
