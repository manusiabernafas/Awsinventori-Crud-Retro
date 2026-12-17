import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { computeWarehouseAnalytics } from './analytics';
import {
  DEFAULT_REPORT_HEADER,
  formatDateTimeID,
  formatRupiah,
  getStockStatus,
} from './seed-data';
import {
  AuditLogEntry,
  InventoryItem,
  ReportHeaderConfig,
  StockTransaction,
  UserAccount,
  Warehouse,
} from './types';

function getTodayFileDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayIndoDate(): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [37, 99, 235];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return [37, 99, 235];
  }
  return [r, g, b];
}

function buildWorksheetWithKop(
  rows: Array<Record<string, string | number>>,
  kop: ReportHeaderConfig,
  sheetSubtitle: string,
  currentUser: UserAccount,
  colCount: number,
  appendSignature = false
): XLSX.WorkSheet {
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  const printedAt = formatDateTimeID(new Date().toISOString());

  const kopRows: Array<Array<string | number>> = [
    [kop.companyName.toUpperCase()],
    [kop.divisionName],
    [`${kop.address} | ${kop.contactInfo}`],
    [`${kop.reportTitle} — ${sheetSubtitle}`],
    [
      `No. Dokumen: ${kop.documentNumber}   |   Dicetak oleh: ${currentUser.name} (${roleLabel})   |   Waktu: ${printedAt}`,
    ],
    [], // Blank separator row before table header
  ];

  const ws = XLSX.utils.aoa_to_sheet(kopRows);
  XLSX.utils.sheet_add_json(ws, rows, { origin: 'A7' });

  const lastCol = Math.max(0, colCount - 1);
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: lastCol } },
    { s: { r: 3, c: 0 }, e: { r: 3, c: lastCol } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: lastCol } },
  ];

  // Auto-size column widths softly based on content
  if (rows.length > 0) {
    const keys = Object.keys(rows[0]);
    ws['!cols'] = keys.map((key) => {
      const maxLen = Math.max(
        key.length,
        ...rows.map((r) => String(r[key] ?? '').length)
      );
      return { wch: Math.min(44, Math.max(11, maxLen + 3)) };
    });
  }

  if (appendSignature && kop.showSignatureBlock) {
    const startSigRow = 7 + rows.length + 2;
    const sigCol = Math.max(0, lastCol - 2);
    const sigCell = XLSX.utils.encode_cell({ r: startSigRow, c: sigCol });
    XLSX.utils.sheet_add_aoa(
      ws,
      [
        [`${kop.citySign}, ${getTodayIndoDate()}`],
        ['Operator / Penanggung Jawab Gudang'],
        [''],
        [''],
        [`${currentUser.name} (${roleLabel})`],
      ],
      { origin: sigCell }
    );
  }

  return ws;
}

export function exportToExcel(params: {
  items: InventoryItem[];
  transactions: StockTransaction[];
  warehouses: Warehouse[];
  auditLogs: AuditLogEntry[];
  currentUser: UserAccount;
  reportHeader?: ReportHeaderConfig;
}): string {
  const { items, transactions, warehouses, auditLogs, currentUser, reportHeader } =
    params;
  const kop = reportHeader || DEFAULT_REPORT_HEADER;
  const analytics = computeWarehouseAnalytics(items, warehouses, transactions);
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Data_Stok_Barang
  const stockRows = items.map((it, idx) => ({
    No: idx + 1,
    SKU: it.sku,
    'Nama Barang': it.name,
    Kategori: it.category,
    Satuan: it.unit,
    'Lokasi Gudang': it.warehouse,
    Rak: it.rack,
    'Stok Saat Ini': it.stock,
    'Stok Minimum': it.minStock,
    'Harga Satuan (Rp)': it.unitPrice,
    'Valuasi Stok (Rp)': it.stock * it.unitPrice,
    Status: getStockStatus(it.stock, it.minStock),
  }));
  const wsStock = buildWorksheetWithKop(
    stockRows,
    kop,
    'Data Master Stok Barang',
    currentUser,
    12,
    true
  );
  XLSX.utils.book_append_sheet(workbook, wsStock, 'Data_Stok_Barang');

  // Sheet 2: Riwayat_Transaksi
  const trxTypeMap: Record<string, string> = {
    inbound: 'Barang Masuk (Inbound)',
    outbound: 'Barang Keluar (Outbound)',
    transfer: 'Transfer Gudang',
    opname: 'Stok Opname',
  };
  const trxRows = transactions.map((t, idx) => ({
    No: idx + 1,
    'Kode Transaksi': t.code,
    Tipe: trxTypeMap[t.type] || t.type,
    SKU: t.sku,
    'Nama Barang': t.itemName,
    Jumlah: t.quantity,
    Satuan: t.unit,
    'Gudang Asal': t.warehouse,
    'Gudang Tujuan': t.targetWarehouse || '-',
    Status:
      t.status === 'approved'
        ? 'Disetujui'
        : t.status === 'pending'
          ? 'Menunggu Persetujuan'
          : 'Ditolak',
    'Dicatat Oleh': `${t.createdBy} (${t.createdByRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})`,
    Waktu: formatDateTimeID(t.createdAt),
    Catatan: t.note,
  }));
  const wsTrx = buildWorksheetWithKop(
    trxRows,
    kop,
    'Riwayat Transaksi Pergerakan Stok',
    currentUser,
    13
  );
  XLSX.utils.book_append_sheet(workbook, wsTrx, 'Riwayat_Transaksi');

  // Sheet 3: Analitik_Gudang
  const analyticsRows: Array<Record<string, string | number>> = [
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Total SKU Aktif',
      Nilai: analytics.totalActiveSku,
      Keterangan: 'SKU terdaftar multi-gudang',
    },
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Total Unit Fisik',
      Nilai: analytics.totalPhysicalUnits,
      Keterangan: 'Unit tersedia di seluruh rak',
    },
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Valuasi Nilai Stok',
      Nilai: formatRupiah(analytics.totalStockValuation),
      Keterangan: 'Nilai inventori saat ini',
    },
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Produk Menipis / Kritis',
      Nilai: analytics.lowOrCriticalCount,
      Keterangan: 'Memerlukan reorder segera',
    },
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Inventory Turnover',
      Nilai: `${analytics.inventoryTurnover}x`,
      Keterangan: 'Perputaran stok tahunan',
    },
    {
      Bagian: 'KPI UTAMA',
      Indikator: 'Akurasi Stok Opname',
      Nilai: `${analytics.opnameAccuracyPct}%`,
      Keterangan: 'Tingkat kesesuaian fisik vs sistem',
    },
    ...analytics.warehouseUtilization.map((wu) => ({
      Bagian: 'KAPASITAS GUDANG',
      Indikator: wu.warehouse.name,
      Nilai: `${wu.usedUnits} / ${wu.warehouse.capacityUnits} unit (${wu.utilizationPct}%)`,
      Keterangan: `${wu.skuCount} SKU · Valuasi ${formatRupiah(wu.totalValue)}`,
    })),
    ...analytics.abcAnalysis.map((abc) => ({
      Bagian: 'ABC ANALYSIS',
      Indikator: abc.label,
      Nilai: `${abc.valuePct}% nilai (${formatRupiah(abc.totalValue)})`,
      Keterangan: `${abc.skuCount} SKU (${abc.skuPct}% dari total SKU)`,
    })),
  ];
  const wsAnalytics = buildWorksheetWithKop(
    analyticsRows,
    kop,
    'Ringkasan Analitik Gudang',
    currentUser,
    4
  );
  XLSX.utils.book_append_sheet(workbook, wsAnalytics, 'Analitik_Gudang');

  // Sheet 4: Audit_Log (khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const auditRows = auditLogs.map((a, idx) => ({
      No: idx + 1,
      Waktu: formatDateTimeID(a.timestamp),
      Aktor: a.actorName,
      Email: a.actorEmail,
      Role: a.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
      Aksi: a.action,
      Target: a.target,
      Detail: a.details,
    }));
    const wsAudit = buildWorksheetWithKop(
      auditRows,
      kop,
      'Audit Log Aktivitas Sistem',
      currentUser,
      8
    );
    XLSX.utils.book_append_sheet(workbook, wsAudit, 'Audit_Log');
  }

  const filename = `lvarainventory-laporan-${getTodayFileDate()}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return filename;
}

export function exportToPdf(params: {
  items: InventoryItem[];
  transactions: StockTransaction[];
  warehouses: Warehouse[];
  currentUser: UserAccount;
  reportHeader?: ReportHeaderConfig;
}): string {
  const { items, transactions, warehouses, currentUser, reportHeader } = params;
  const kop = reportHeader || DEFAULT_REPORT_HEADER;
  const accentRgb = hexToRgbTuple(kop.accentColor);
  const analytics = computeWarehouseAnalytics(items, warehouses, transactions);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';

  // Custom Kop Laporan Header Banner
  doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.rect(0, 0, 210, 38, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(kop.companyName.toUpperCase(), 14, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(kop.divisionName, 14, 18);

  doc.setFontSize(8.2);
  doc.text(kop.address, 14, 24);
  doc.text(kop.contactInfo, 14, 29);

  // Right-aligned Document Number & User Info inside Kop
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(kop.documentNumber, 196, 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Dicetak: ${currentUser.name} (${roleLabel})`, 196, 18, { align: 'right' });
  doc.text(formatDateTimeID(new Date().toISOString()), 196, 23, { align: 'right' });

  // Report Title Bar below Kop
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(kop.reportTitle, 14, 47);

  doc.setDrawColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.setLineWidth(0.6);
  doc.line(14, 50, 196, 50);

  // Ringkasan KPI Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Ringkasan KPI Gudang', 14, 57);

  const kpiPairs = [
    [
      'Total SKU Aktif',
      `${analytics.totalActiveSku} SKU`,
      'Total Unit Fisik',
      `${analytics.totalPhysicalUnits.toLocaleString('id-ID')} unit`,
    ],
    [
      'Valuasi Nilai Stok',
      formatRupiah(analytics.totalStockValuation),
      'Stok Menipis/Kritis',
      `${analytics.lowOrCriticalCount} SKU`,
    ],
    [
      'Perputaran Stok',
      `${analytics.inventoryTurnover}x / tahun`,
      'Akurasi Stok Opname',
      `${analytics.opnameAccuracyPct}%`,
    ],
  ];

  autoTable(doc, {
    startY: 60,
    head: [['Indikator Utama', 'Nilai', 'Indikator Operasional', 'Nilai']],
    body: kpiPairs,
    theme: 'grid',
    headStyles: { fillColor: accentRgb, textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [15, 23, 42] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    margin: { left: 14, right: 14 },
  });

  // Table 1: Stok Barang Multi-Gudang
  const afterKpiY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 90;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Daftar Master Stok Barang', 14, afterKpiY + 8);

  autoTable(doc, {
    startY: afterKpiY + 11,
    head: [['SKU', 'Nama Barang', 'Gudang & Rak', 'Stok', 'Min', 'Valuasi', 'Status']],
    body: items.map((it) => [
      it.sku,
      it.name,
      `${it.warehouse.replace('Gudang ', 'Gdg. ')} (${it.rack})`,
      `${it.stock} ${it.unit}`,
      `${it.minStock}`,
      formatRupiah(it.stock * it.unitPrice),
      getStockStatus(it.stock, it.minStock),
    ]),
    theme: 'striped',
    headStyles: { fillColor: accentRgb, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2, textColor: [15, 23, 42] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 },
  });

  // Table 2: Peringatan Restock Otomatis
  const afterStockY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 150;
  const needNewPageForRestock = afterStockY > 225;
  const restockTitleY = needNewPageForRestock ? 20 : afterStockY + 9;
  if (needNewPageForRestock) {
    doc.addPage();
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Peringatan Restock Otomatis (Stok <= Minimum)', 14, restockTitleY);

  autoTable(doc, {
    startY: restockTitleY + 3,
    head: [
      [
        'SKU',
        'Nama Barang',
        'Stok Saat Ini',
        'Minimum',
        'Saran Order',
        'Estimasi Biaya',
        'Prioritas',
      ],
    ],
    body:
      analytics.reorderAlerts.length > 0
        ? analytics.reorderAlerts.map((r) => [
            r.item.sku,
            r.item.name,
            `${r.item.stock} ${r.item.unit}`,
            `${r.item.minStock} ${r.item.unit}`,
            `${r.suggestedOrderQty} ${r.item.unit}`,
            formatRupiah(r.estimatedCost),
            r.status,
          ])
        : [['-', 'Seluruh SKU berada pada batas stok aman', '-', '-', '-', '-', 'Aman']],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.8, cellPadding: 2.2, textColor: [15, 23, 42] },
    margin: { left: 14, right: 14 },
  });

  // Signature Footer Block
  if (kop.showSignatureBlock) {
    const afterRestockY =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 220;
    let sigY = afterRestockY + 12;
    if (sigY > 255) {
      doc.addPage();
      sigY = 24;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`${kop.citySign}, ${getTodayIndoDate()}`, 196, sigY, { align: 'right' });
    doc.text('Operator / Penanggung Jawab Gudang,', 196, sigY + 5, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text(currentUser.name, 196, sigY + 22, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`${roleLabel} · ${currentUser.email}`, 196, sigY + 26.5, { align: 'right' });
  }

  const filename = `lvarainventory-laporan-${getTodayFileDate()}.pdf`;
  doc.save(filename);
  return filename;
}
