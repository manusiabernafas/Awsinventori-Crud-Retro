import { InventoryItem, PromptDraft, TransactionType, Warehouse } from './types';

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseWarehousePromptLocal(
  prompt: string,
  items: InventoryItem[],
  warehouses: Warehouse[]
): PromptDraft {
  const clean = normalizeText(prompt);

  // 1. Detect transaction type
  let type: TransactionType = 'inbound';
  if (
    /\b(keluar|outbound|kirim|jual|distribusi|ambil|pengeluaran)\b/.test(clean)
  ) {
    type = 'outbound';
  } else if (/\b(transfer|pindah|mutasi|geser|relokasi)\b/.test(clean)) {
    type = 'transfer';
  } else if (/\b(opname|koreksi|hitung|selisih|audit)\b/.test(clean)) {
    type = 'opname';
  } else if (/\b(masuk|inbound|terima|restock|beli|pengadaan|tambah)\b/.test(clean)) {
    type = 'inbound';
  }

  // 2. Detect quantity
  const qtyMatch = prompt.match(/(\d+)\s*(pcs|unit|box|dus|roll|set|pak|buah)?/i);
  const quantity = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 10;

  // 3. Detect warehouse mentions (Gudang A / Jakarta, Gudang B / Bandung, Gudang C / Surabaya)
  const findWarehouse = (fragment: string): Warehouse | undefined => {
    const f = normalizeText(fragment);
    return warehouses.find((wh) => {
      const nName = normalizeText(wh.name);
      const nAlias = normalizeText(wh.alias);
      const nCity = normalizeText(wh.city);
      return (
        f.includes(nAlias) ||
        f.includes(nCity) ||
        f.includes(nName) ||
        (nCity.includes('jakarta') && f.includes('jakarta')) ||
        (nCity.includes('bandung') && f.includes('bandung')) ||
        (nCity.includes('surabaya') && f.includes('surabaya')) ||
        (nAlias.includes('gudang a') && /\bgudang\s*a\b/.test(f)) ||
        (nAlias.includes('gudang b') && /\bgudang\s*b\b/.test(f)) ||
        (nAlias.includes('gudang c') && /\bgudang\s*c\b/.test(f))
      );
    });
  };

  let matchedWarehouse: Warehouse | undefined;
  let targetWarehouse: Warehouse | undefined;

  if (type === 'transfer' && /\bke\b/i.test(prompt)) {
    const parts = prompt.split(/\bke\b/i);
    matchedWarehouse = findWarehouse(parts[0] || '');
    targetWarehouse = findWarehouse(parts[1] || '');
  } else {
    matchedWarehouse = findWarehouse(prompt);
  }

  // 4. Match item by fuzzy token overlap against item name, SKU, and category
  const promptTokens = clean.split(' ').filter((t) => t.length >= 2);
  let bestItem: InventoryItem = items[0];
  let bestScore = -1;

  for (const item of items) {
    const itemHaystack = normalizeText(`${item.name} ${item.sku} ${item.category}`);
    let score = 0;
    for (const token of promptTokens) {
      if (itemHaystack.includes(token)) {
        score += token.length >= 4 ? 4 : 2;
      }
    }
    if (matchedWarehouse && item.warehouse === matchedWarehouse.name) {
      score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  const finalWarehouse = matchedWarehouse?.name || bestItem.warehouse || warehouses[0].name;
  const fallbackTarget =
    warehouses.find((w) => w.name !== finalWarehouse)?.name || warehouses[0].name;

  const typeLabel: Record<TransactionType, string> = {
    inbound: 'Barang Masuk (Inbound)',
    outbound: 'Barang Keluar (Outbound)',
    transfer: 'Transfer Antar-Gudang',
    opname: 'Koreksi Stok Opname',
  };

  return {
    type,
    itemId: bestItem.id,
    itemName: bestItem.name,
    sku: bestItem.sku,
    quantity,
    unit: bestItem.unit,
    warehouse: finalWarehouse,
    targetWarehouse: type === 'transfer' ? targetWarehouse?.name || fallbackTarget : undefined,
    note: `Draf otomatis AI Prompt: "${prompt.trim()}"`,
    confidenceNote:
      bestScore > 0
        ? `Terdeteksi ${typeLabel[type]} · ${quantity} ${bestItem.unit} ${bestItem.name}`
        : `Perkiraan ${typeLabel[type]} · silakan verifikasi item & jumlah sebelum konfirmasi`,
    rawPrompt: prompt.trim(),
  };
}
