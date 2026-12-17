'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { parseWarehousePromptLocal } from '@/lib/prompt-parser';
import {
  AppTab,
  InventoryItem,
  PromptDraft,
  TransactionType,
  Warehouse,
} from '@/lib/types';
import {
  PixelBoxMascot,
  PixelCloud,
  PixelFeatureSprite,
  SteppedPixelDivider,
} from './PixelArt';

interface HeroSectionProps {
  items: InventoryItem[];
  warehouses: Warehouse[];
  onConfirmDraft: (draft: PromptDraft) => { ok: boolean; message: string };
  onNavigateTab: (tab: AppTab) => void;
}

const SAMPLE_PROMPTS = [
  'Barang masuk 50 pcs Kursi Ergonomis ke Gudang A',
  'Barang keluar 15 box Kertas HVS dari Gudang Utama',
  'Transfer 30 pcs Kardus Packing ke Gudang Surabaya',
];

export default function HeroSection({
  items,
  warehouses,
  onConfirmDraft,
  onNavigateTab,
}: HeroSectionProps) {
  const [promptInput, setPromptInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [draft, setDraft] = useState<PromptDraft | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmitPrompt = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const text = (overrideText ?? promptInput).trim();
    if (!text) return;

    setIsParsing(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/parse-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          items: items.map((i) => ({
            id: i.id,
            sku: i.sku,
            name: i.name,
            unit: i.unit,
            warehouse: i.warehouse,
          })),
          warehouses: warehouses.map((w) => ({ name: w.name, alias: w.alias })),
        }),
      });
      const data = await res.json();
      if (!data.fallback && data.parsed && data.parsed.itemId) {
        const matchedItem = items.find((i) => i.id === data.parsed.itemId) || items[0];
        const validTypes: TransactionType[] = ['inbound', 'outbound', 'transfer', 'opname'];
        const parsedType: TransactionType = validTypes.includes(data.parsed.type)
          ? data.parsed.type
          : 'inbound';

        setDraft({
          type: parsedType,
          itemId: matchedItem.id,
          itemName: matchedItem.name,
          sku: matchedItem.sku,
          quantity: Math.max(1, Number(data.parsed.quantity) || 1),
          unit: matchedItem.unit,
          warehouse: data.parsed.warehouse || matchedItem.warehouse,
          targetWarehouse:
            parsedType === 'transfer'
              ? data.parsed.targetWarehouse || warehouses.find((w) => w.name !== matchedItem.warehouse)?.name
              : undefined,
          note: data.parsed.note || `Draf AI: "${text}"`,
          confidenceNote: `Draf AI siap dikonfirmasi (${matchedItem.sku})`,
          rawPrompt: text,
        });
      } else {
        setDraft(parseWarehousePromptLocal(text, items, warehouses));
      }
    } catch {
      setDraft(parseWarehousePromptLocal(text, items, warehouses));
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirm = () => {
    if (!draft) return;
    const result = onConfirmDraft(draft);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setDraft(null);
      setPromptInput('');
    }
  };

  const selectedDraftItem = draft
    ? items.find((it) => it.id === draft.itemId) || items[0]
    : null;

  return (
    <section className="w-full">
      {/* Upper Micro-Grid Hero */}
      <div className="bg-hero-microgrid relative overflow-hidden pt-10 pb-8 sm:pt-14 sm:pb-12">
        {/* Decorative Pixel Clouds */}
        <div className="pointer-events-none hidden lg:block absolute left-10 top-10 opacity-90">
          <PixelCloud pixelSize={4} />
        </div>
        <div className="pointer-events-none hidden lg:block absolute right-14 top-14 opacity-90">
          <PixelCloud pixelSize={3} />
        </div>

        <div className="mx-auto max-w-5xl px-4 sm:px-6 relative z-10">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mb-4 flex items-center gap-4"
            >
              <PixelBoxMascot pixelSize={4} />
            </motion.div>

            <h1
              className="font-pixel text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#0F172A] leading-[1.08] max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Stok rapi.
              <br />
              Gudang terkendali.
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#475569] max-w-xl leading-relaxed">
              Pantau stok multi-gudang, catat barang masuk &amp; keluar lewat perintah instan,
              serta unduh laporan Excel dan PDF siap audit dalam satu tempat.
            </p>

            {/* Interactive AI Prompt Bar */}
            <form
              onSubmit={(e) => handleSubmitPrompt(e)}
              className="mt-7 w-full max-w-2xl"
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border-[1.5px] border-[#2563EB] bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-[#93C5FD]">
                <div className="flex items-center gap-2.5 flex-1 px-2.5">
                  <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <input
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="Ketik pergerakan stok, misal: Barang masuk 50 pcs Kursi Ergonomis ke Gudang A..."
                    aria-label="Ketik perintah pergerakan stok"
                    className="w-full bg-transparent py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isParsing || !promptInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isParsing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Buat Draf</span>
                </button>
              </div>
            </form>

            {/* Sample Prompt Triggers (clean unboxed links, no pill overload) */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#475569]">
              <span className="font-medium text-[#0F172A]">Contoh cepat:</span>
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPromptInput(sample);
                    handleSubmitPrompt(undefined, sample);
                  }}
                  className="underline decoration-[#93C5FD] underline-offset-4 hover:text-[#2563EB] transition-colors cursor-pointer text-left"
                >
                  {sample}
                </button>
              ))}
            </div>

            {/* Feedback Banner */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-4 w-full max-w-2xl rounded-xl border px-4 py-2.5 text-sm text-left flex items-center justify-between gap-3 ${
                    feedback.ok
                      ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                      : 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]'
                  }`}
                >
                  <span>{feedback.text}</span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Tutup notifikasi"
                    className="p-1 hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Auto-Generated Draft Transaction Confirmation Card */}
            <AnimatePresence>
              {draft && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="mt-5 w-full max-w-2xl rounded-2xl border border-[#2563EB] bg-white p-5 text-left shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <h2 className="text-sm font-semibold text-[#0F172A]">
                        Draf Transaksi Otomatis
                      </h2>
                      <p className="text-xs text-[#475569] mt-0.5">{draft.confidenceNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className="text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      Batalkan
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Jenis Pergerakan
                      </label>
                      <select
                        value={draft.type}
                        onChange={(e) => {
                          const nextType = e.target.value as TransactionType;
                          setDraft({
                            ...draft,
                            type: nextType,
                            targetWarehouse:
                              nextType === 'transfer'
                                ? draft.targetWarehouse ||
                                  warehouses.find((w) => w.name !== draft.warehouse)?.name
                                : undefined,
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="inbound">Barang Masuk (Inbound)</option>
                        <option value="outbound">Barang Keluar (Outbound)</option>
                        <option value="transfer">Transfer Antar-Gudang</option>
                        <option value="opname">Koreksi Stok Opname</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Barang (SKU)
                      </label>
                      <select
                        value={draft.itemId}
                        onChange={(e) => {
                          const chosen = items.find((i) => i.id === e.target.value);
                          if (!chosen) return;
                          setDraft({
                            ...draft,
                            itemId: chosen.id,
                            itemName: chosen.name,
                            sku: chosen.sku,
                            unit: chosen.unit,
                            warehouse: chosen.warehouse,
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      >
                        {items.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.sku} · {it.name} (Stok: {it.stock} {it.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Jumlah ({draft.unit}) · Tersedia: {selectedDraftItem?.stock ?? 0}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={draft.quantity}
                        onChange={(e) =>
                          setDraft({ ...draft, quantity: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        {draft.type === 'transfer' ? 'Gudang Asal' : 'Lokasi Gudang'}
                      </label>
                      <select
                        value={draft.warehouse}
                        onChange={(e) => setDraft({ ...draft, warehouse: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      >
                        {warehouses.map((wh) => (
                          <option key={wh.id} value={wh.name}>
                            {wh.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {draft.type === 'transfer' && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          Gudang Tujuan
                        </label>
                        <select
                          value={draft.targetWarehouse || ''}
                          onChange={(e) => setDraft({ ...draft, targetWarehouse: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                        >
                          {warehouses
                            .filter((wh) => wh.name !== draft.warehouse)
                            .map((wh) => (
                              <option key={wh.id} value={wh.name}>
                                {wh.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
                    >
                      Tutup
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Konfirmasi &amp; Catat Transaksi</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Stepped Pixel Divider */}
      <div className="bg-hero-microgrid">
        <SteppedPixelDivider />
      </div>

      {/* Cobalt Blue Feature Block (#2563EB) with 3-Column Feature Cards (#EFF6FF) */}
      <div className="bg-[#2563EB] py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="rounded-2xl bg-[#EFF6FF] p-5 border border-[#93C5FD]/60 flex items-start gap-4">
            <PixelFeatureSprite variant="stock" />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#0F172A]">
                Kontrol Stok Multi-Gudang
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Pantau SKU, nomor rak, batas minimum, dan validasi barang keluar di Jakarta, Bandung, dan Surabaya.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('inventory')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                <span>Buka Master Barang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl bg-[#EFF6FF] p-5 border border-[#93C5FD]/60 flex items-start gap-4">
            <PixelFeatureSprite variant="analytics" />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#0F172A]">
                Analitik &amp; ABC Inventory
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Grafik tren Inbound/Outbound, utilisasi kapasitas rak, fast vs slow moving, dan saran reorder otomatis.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('analytics')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                <span>Lihat Analitik Gudang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl bg-[#EFF6FF] p-5 border border-[#93C5FD]/60 flex items-start gap-4">
            <PixelFeatureSprite variant="export" />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#0F172A]">
                Audit Trail &amp; Laporan Instan
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Catat Inbound, Outbound, Transfer &amp; Opname dengan rekam jejak user lengkap serta export Excel &amp; PDF.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('transactions')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                <span>Catat Pergerakan Stok</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
