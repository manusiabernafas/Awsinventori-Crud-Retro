'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Package,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Warehouse as WarehouseIcon,
} from 'lucide-react';
import { computeWarehouseAnalytics } from '@/lib/analytics';
import { formatRupiah } from '@/lib/seed-data';
import { InventoryItem, StockTransaction, Warehouse } from '@/lib/types';

interface AnalyticsTabProps {
  items: InventoryItem[];
  warehouses: Warehouse[];
  transactions: StockTransaction[];
  onQuickReorder: (item: InventoryItem, qty: number) => void;
}

export default function AnalyticsTab({
  items,
  warehouses,
  transactions,
  onQuickReorder,
}: AnalyticsTabProps) {
  const [trendRange, setTrendRange] = useState<'monthly' | 'weekly'>('monthly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const analytics = useMemo(
    () => computeWarehouseAnalytics(items, warehouses, transactions),
    [items, warehouses, transactions]
  );

  const activeSeries =
    trendRange === 'monthly' ? analytics.monthlyTrend : analytics.weeklyTrend;
  const maxBarValue = Math.max(
    100,
    ...activeSeries.flatMap((p) => [p.inbound, p.outbound])
  );
  const roundedAxisMax = Math.ceil(maxBarValue / 100) * 100;

  return (
    <div className="space-y-6">
      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total SKU Aktif</span>
            <Package className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
            {analytics.totalActiveSku} SKU
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Tersebar di {warehouses.length} lokasi gudang aktif
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Unit Fisik</span>
            <WarehouseIcon className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
            {analytics.totalPhysicalUnits.toLocaleString('id-ID')} unit
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Stok tersedia di seluruh rak penyimpanan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Valuasi Nilai Stok</span>
            <TrendingUp className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
            {formatRupiah(analytics.totalStockValuation)}
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Akumulasi nilai aset inventori saat ini
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Produk Stok Menipis / Kritis</span>
            <AlertTriangle
              className={`w-4 h-4 ${
                analytics.lowOrCriticalCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {analytics.lowOrCriticalCount} SKU
            </span>
            <span
              className={`text-xs font-semibold ${
                analytics.lowOrCriticalCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
              }`}
            >
              {analytics.lowOrCriticalCount > 0 ? 'Perlu Restock' : 'Semua Aman'}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            SKU dengan stok di bawah atau sama dengan batas minimum
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Tingkat Perputaran Stok</span>
            <RefreshCw className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
            {analytics.inventoryTurnover}x / tahun
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Rasio kecepatan arus barang keluar tahunan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Akurasi Stok Opname</span>
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
            {analytics.opnameAccuracyPct}%
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Kesesuaian fisik rak terhadap pencatatan sistem
          </p>
        </div>
      </div>

      {/* 2. Grafik Tren Pergerakan Stok + 3. Kapasitas Multi-Gudang */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inbound vs Outbound SVG Bar Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Tren Pergerakan Stok (Inbound vs Outbound)
              </h3>
              <p className="text-xs text-[#475569]">
                Perbandingan volume unit masuk dan keluar gudang secara real-time
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setTrendRange('monthly')}
                className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  trendRange === 'monthly'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => setTrendRange('weekly')}
                className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  trendRange === 'weekly'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Mingguan
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs text-[#475569] mb-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#2563EB] inline-block" />
              Barang Masuk (Inbound)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#0F172A] inline-block" />
              Barang Keluar (Outbound)
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 620 240"
              className="w-full h-56 min-w-[440px]"
              role="img"
              aria-label="Grafik batang perbandingan barang masuk dan barang keluar"
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = 200 - ratio * 170;
                const val = Math.round(roundedAxisMax * ratio);
                return (
                  <g key={idx}>
                    <line
                      x1="48"
                      y1={y}
                      x2="600"
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray={ratio === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="40"
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="11"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars */}
              {activeSeries.map((pt, idx) => {
                const groupX = 68 + idx * 88;
                const inboundHeight = Math.max(4, (pt.inbound / roundedAxisMax) * 170);
                const outboundHeight = Math.max(4, (pt.outbound / roundedAxisMax) * 170);
                const isHovered = hoveredIdx === idx;

                return (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <rect
                        x={groupX - 8}
                        y={24}
                        width="72"
                        height="176"
                        rx="6"
                        fill="#EFF6FF"
                      />
                    )}
                    {/* Inbound Bar */}
                    <rect
                      x={groupX}
                      y={200 - inboundHeight}
                      width="24"
                      height={inboundHeight}
                      rx="4"
                      fill="#2563EB"
                    />
                    {/* Outbound Bar */}
                    <rect
                      x={groupX + 30}
                      y={200 - outboundHeight}
                      width="24"
                      height={outboundHeight}
                      rx="4"
                      fill="#0F172A"
                    />
                    {/* Values on hover */}
                    {isHovered && (
                      <>
                        <text
                          x={groupX + 12}
                          y={194 - inboundHeight}
                          textAnchor="middle"
                          fill="#2563EB"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          {pt.inbound}
                        </text>
                        <text
                          x={groupX + 42}
                          y={194 - outboundHeight}
                          textAnchor="middle"
                          fill="#0F172A"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          {pt.outbound}
                        </text>
                      </>
                    )}
                    <text
                      x={groupX + 27}
                      y="220"
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Distribusi Kapasitas Multi-Gudang */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Distribusi Kapasitas Multi-Gudang
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Utilisasi daya tampung unit per cabang gudang
            </p>

            <div className="mt-5 space-y-5">
              {analytics.warehouseUtilization.map((wu) => {
                const barColor =
                  wu.utilizationPct >= 85
                    ? 'bg-[#EF4444]'
                    : wu.utilizationPct >= 65
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#2563EB]';
                return (
                  <div key={wu.warehouse.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#0F172A]">
                          {wu.warehouse.name}
                        </div>
                        <div className="text-xs text-[#475569]">
                          {wu.skuCount} SKU · Valuasi {formatRupiah(wu.totalValue)}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-sm font-bold text-[#0F172A]">
                          {wu.utilizationPct}%
                        </span>
                        <div className="text-[11px] text-[#475569]">
                          {wu.usedUnits.toLocaleString('id-ID')} /{' '}
                          {wu.warehouse.capacityUnits.toLocaleString('id-ID')} unit
                        </div>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EFF6FF] overflow-hidden border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${wu.utilizationPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#EFF6FF] border border-[#93C5FD]/60 p-3.5 text-xs text-[#0F172A]">
            <strong>Rekomendasi Kapasitas:</strong> Gudang dengan utilisasi di atas 85% disarankan
            melakukan transfer stok ke cabang dengan kapasitas longgar.
          </div>
        </div>
      </div>

      {/* 4. Klasifikasi Nilai Stok (ABC Analysis) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#2563EB]" />
              <span>Klasifikasi Nilai Stok (ABC Analysis)</span>
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Segmentasi aset berdasarkan kontribusi valuasi inventori (Pareto)
            </p>
          </div>
          <span className="text-xs font-medium text-[#475569] tabular-nums">
            Total Valuasi: <strong className="text-[#0F172A]">{formatRupiah(analytics.totalStockValuation)}</strong>
          </span>
        </div>

        {/* SVG Proportional Stacked Bar */}
        <div className="mt-4">
          <svg
            viewBox="0 0 600 28"
            className="w-full h-7 rounded-lg overflow-hidden"
            role="img"
            aria-label="Proporsi ABC Analysis"
          >
            {(() => {
              const colors: Record<'A' | 'B' | 'C', string> = {
                A: '#2563EB',
                B: '#60A5FA',
                C: '#93C5FD',
              };
              return analytics.abcAnalysis.map((abc, idx) => {
                const prevPct = analytics.abcAnalysis
                  .slice(0, idx)
                  .reduce((acc, item) => acc + item.valuePct, 0);
                const xOffset = (prevPct / 100) * 600;
                const width = Math.max(0, (abc.valuePct / 100) * 600);
                return (
                  <g key={abc.cls}>
                    <rect
                      x={xOffset}
                      y={0}
                      width={width}
                      height={28}
                      fill={colors[abc.cls]}
                    />
                    {width > 55 && (
                      <text
                        x={xOffset + width / 2}
                        y={18}
                        textAnchor="middle"
                        fill={abc.cls === 'C' ? '#0F172A' : '#FFFFFF'}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        Kelas {abc.cls}: {abc.valuePct}%
                      </text>
                    )}
                  </g>
                );
              });
            })()}
          </svg>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {analytics.abcAnalysis.map((abc) => (
            <div
              key={abc.cls}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F172A]">{abc.label}</span>
                <span className="text-xs font-mono font-bold text-[#2563EB] tabular-nums">
                  {abc.valuePct}% Nilai
                </span>
              </div>
              <div className="mt-2 text-lg font-bold tabular-nums text-[#0F172A]">
                {formatRupiah(abc.totalValue)}
              </div>
              <div className="mt-1 text-xs text-[#475569]">
                {abc.skuCount} SKU ({abc.skuPct}% populasi) · {abc.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Top Fast-Moving vs Slow-Moving / Dead Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 text-[#10B981]" />
                <span>Top Fast-Moving (Paling Laris)</span>
              </h3>
              <p className="text-xs text-[#475569]">
                Produk dengan volume keluar bulanan tertinggi
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2 pr-2 font-semibold">SKU &amp; Barang</th>
                  <th className="py-2 px-2 font-semibold text-right">Keluar/Bln</th>
                  <th className="py-2 pl-2 font-semibold text-right">Sisa Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.fastMoving.map((it) => (
                  <tr key={it.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-2">
                      <div className="font-semibold text-[#0F172A]">{it.name}</div>
                      <div className="text-[11px] font-mono text-[#475569]">{it.sku}</div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-[#10B981] tabular-nums">
                      {it.monthlyOutbound} {it.unit}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono text-[#0F172A] tabular-nums">
                      {it.stock} {it.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4 text-[#F59E0B]" />
                <span>Slow-Moving &amp; Dead Stock</span>
              </h3>
              <p className="text-xs text-[#475569]">
                Barang paling lama mengendap di rak tanpa pergerakan
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2 pr-2 font-semibold">SKU &amp; Barang</th>
                  <th className="py-2 px-2 font-semibold text-right">Mengendap</th>
                  <th className="py-2 pl-2 font-semibold text-right">Nilai Tertahan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.slowMoving.map((it) => (
                  <tr key={it.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-2">
                      <div className="font-semibold text-[#0F172A]">{it.name}</div>
                      <div className="text-[11px] font-mono text-[#475569]">
                        {it.sku} · {it.warehouse}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-[#F59E0B] tabular-nums">
                      {it.daysIdle} hari
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono text-[#0F172A] tabular-nums">
                      {formatRupiah(it.stock * it.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 6. Peringatan Restock Otomatis (Reorder Alert) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#EF4444]" />
              <span>Peringatan Restock Otomatis (Reorder Alert)</span>
            </h3>
            <p className="text-xs text-[#475569]">
              Daftar SKU dengan stok &le; batas minimum beserta rekomendasi jumlah pemesanan ulang
            </p>
          </div>
        </div>

        {analytics.reorderAlerts.length === 0 ? (
          <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] p-6 text-center text-sm text-[#065F46]">
            Seluruh SKU saat ini berada di atas batas minimum stok. Tidak ada reorder mendesak.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2.5 pr-3 font-semibold">SKU &amp; Nama Barang</th>
                  <th className="py-2.5 px-3 font-semibold">Lokasi Gudang</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Stok / Min</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Saran Order</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Estimasi Biaya</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.reorderAlerts.map((alert) => {
                  const isCritical = alert.status === 'Kritis';
                  return (
                    <tr key={alert.item.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#0F172A]">{alert.item.name}</div>
                        <div className="text-[11px] font-mono text-[#475569]">
                          {alert.item.sku} · Rak {alert.item.rack}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#475569]">{alert.item.warehouse}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className="font-bold text-[#0F172A]">{alert.item.stock}</span> /{' '}
                        {alert.item.minStock} {alert.item.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[#2563EB] tabular-nums">
                        +{alert.suggestedOrderQty} {alert.item.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#0F172A] tabular-nums">
                        {formatRupiah(alert.estimatedCost)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isCritical ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{alert.status}</span>
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onQuickReorder(alert.item, alert.suggestedOrderQty)}
                          className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap cursor-pointer"
                        >
                          Restock +{alert.suggestedOrderQty}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
