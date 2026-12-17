import { getStockStatus } from './seed-data';
import { InventoryItem, StockTransaction, Warehouse } from './types';

export interface WarehouseUtilization {
  warehouse: Warehouse;
  skuCount: number;
  usedUnits: number;
  totalValue: number;
  utilizationPct: number;
}

export interface AbcClassSummary {
  cls: 'A' | 'B' | 'C';
  label: string;
  description: string;
  skuCount: number;
  totalValue: number;
  valuePct: number;
  skuPct: number;
}

export interface MovementSeriesPoint {
  label: string;
  inbound: number;
  outbound: number;
}

export interface ReorderAlertItem {
  item: InventoryItem;
  status: 'Menipis' | 'Kritis';
  suggestedOrderQty: number;
  estimatedCost: number;
}

export interface WarehouseAnalytics {
  totalActiveSku: number;
  totalPhysicalUnits: number;
  totalStockValuation: number;
  lowOrCriticalCount: number;
  inventoryTurnover: number;
  opnameAccuracyPct: number;
  warehouseUtilization: WarehouseUtilization[];
  abcAnalysis: AbcClassSummary[];
  monthlyTrend: MovementSeriesPoint[];
  weeklyTrend: MovementSeriesPoint[];
  fastMoving: InventoryItem[];
  slowMoving: InventoryItem[];
  reorderAlerts: ReorderAlertItem[];
}

export function computeWarehouseAnalytics(
  items: InventoryItem[],
  warehouses: Warehouse[],
  transactions: StockTransaction[]
): WarehouseAnalytics {
  const totalActiveSku = items.length;
  const totalPhysicalUnits = items.reduce((acc, it) => acc + it.stock, 0);
  const totalStockValuation = items.reduce((acc, it) => acc + it.stock * it.unitPrice, 0);

  const reorderAlerts: ReorderAlertItem[] = items
    .filter((it) => it.stock <= it.minStock)
    .map((it) => {
      const status = getStockStatus(it.stock, it.minStock) === 'Kritis' ? 'Kritis' : 'Menipis';
      const targetLevel = Math.max(it.minStock * 2, it.minStock + 10);
      const suggestedOrderQty = Math.max(targetLevel - it.stock, it.minStock);
      return {
        item: it,
        status: status as 'Menipis' | 'Kritis',
        suggestedOrderQty,
        estimatedCost: suggestedOrderQty * it.unitPrice,
      };
    })
    .sort((a, b) => (a.status === 'Kritis' ? -1 : 1) - (b.status === 'Kritis' ? -1 : 1));

  const lowOrCriticalCount = reorderAlerts.length;

  const totalMonthlyOutboundUnits = items.reduce((acc, it) => acc + it.monthlyOutbound, 0);
  const approvedOutboundQty = transactions
    .filter((t) => t.type === 'outbound' && t.status === 'approved')
    .reduce((acc, t) => acc + t.quantity, 0);

  const annualizedOutbound = (totalMonthlyOutboundUnits + approvedOutboundQty * 0.25) * 12;
  const inventoryTurnover =
    totalPhysicalUnits > 0 ? Number((annualizedOutbound / totalPhysicalUnits).toFixed(1)) : 0;

  const opnameTrx = transactions.filter((t) => t.type === 'opname');
  const totalOpnameVariance = opnameTrx.reduce((acc, t) => acc + Math.abs(t.quantity), 0);
  const opnameAccuracyPct =
    totalPhysicalUnits > 0
      ? Number(
          Math.max(
            91.5,
            Math.min(99.9, 100 - (totalOpnameVariance / Math.max(totalPhysicalUnits, 1)) * 100 - 1.2)
          ).toFixed(1)
        )
      : 98.5;

  const warehouseUtilization: WarehouseUtilization[] = warehouses.map((wh) => {
    const whItems = items.filter((it) => it.warehouse === wh.name);
    const usedUnits = whItems.reduce((acc, it) => acc + it.stock, 0);
    const totalValue = whItems.reduce((acc, it) => acc + it.stock * it.unitPrice, 0);
    const utilizationPct =
      wh.capacityUnits > 0 ? Math.min(100, Math.round((usedUnits / wh.capacityUnits) * 100)) : 0;
    return {
      warehouse: wh,
      skuCount: whItems.length,
      usedUnits,
      totalValue,
      utilizationPct,
    };
  });

  // ABC Analysis sorted by stock valuation descending
  const sortedByValue = [...items]
    .map((it) => ({ item: it, value: it.stock * it.unitPrice }))
    .sort((a, b) => b.value - a.value);

  const grandValue = sortedByValue.reduce((acc, x) => acc + x.value, 0) || 1;
  let runningValue = 0;
  const classA: typeof sortedByValue = [];
  const classB: typeof sortedByValue = [];
  const classC: typeof sortedByValue = [];

  for (const entry of sortedByValue) {
    const prevShare = runningValue / grandValue;
    runningValue += entry.value;
    if (prevShare < 0.72) {
      classA.push(entry);
    } else if (prevShare < 0.92) {
      classB.push(entry);
    } else {
      classC.push(entry);
    }
  }

  const makeAbcRow = (
    cls: 'A' | 'B' | 'C',
    label: string,
    description: string,
    group: typeof sortedByValue
  ): AbcClassSummary => {
    const totalValue = group.reduce((acc, g) => acc + g.value, 0);
    return {
      cls,
      label,
      description,
      skuCount: group.length,
      totalValue,
      valuePct: grandValue > 0 ? Math.round((totalValue / grandValue) * 100) : 0,
      skuPct: items.length > 0 ? Math.round((group.length / items.length) * 100) : 0,
    };
  };

  const abcAnalysis: AbcClassSummary[] = [
    makeAbcRow('A', 'Kelas A (High Value)', 'Prioritas audit ketat & safety stock tinggi', classA),
    makeAbcRow('B', 'Kelas B (Medium Value)', 'Kontrol periodik & reorder terjadwal', classB),
    makeAbcRow('C', 'Kelas C (Low Value)', 'Pengadaan massal periodik & stok rutin', classC),
  ];

  // Live Inbound/Outbound boosts for current month/week
  const liveInboundSum = transactions
    .filter((t) => t.type === 'inbound' && t.status === 'approved')
    .reduce((acc, t) => acc + t.quantity, 0);
  const liveOutboundSum = transactions
    .filter((t) => t.type === 'outbound' && t.status === 'approved')
    .reduce((acc, t) => acc + t.quantity, 0);

  const monthlyTrend: MovementSeriesPoint[] = [
    { label: 'Jul', inbound: 420, outbound: 365 },
    { label: 'Agu', inbound: 495, outbound: 410 },
    { label: 'Sep', inbound: 460, outbound: 448 },
    { label: 'Okt', inbound: 580, outbound: 512 },
    { label: 'Nov', inbound: 640, outbound: 590 },
    { label: 'Des', inbound: 520 + liveInboundSum, outbound: 490 + liveOutboundSum },
  ];

  const weeklyTrend: MovementSeriesPoint[] = [
    { label: 'Mgg 1', inbound: 140, outbound: 122 },
    { label: 'Mgg 2', inbound: 185, outbound: 164 },
    { label: 'Mgg 3', inbound: 160, outbound: 149 },
    { label: 'Mgg 4', inbound: 210, outbound: 195 },
    { label: 'Mgg 5', inbound: 175, outbound: 158 },
    { label: 'Mgg 6', inbound: 90 + liveInboundSum, outbound: 80 + liveOutboundSum },
  ];

  const fastMoving = [...items]
    .sort((a, b) => b.monthlyOutbound - a.monthlyOutbound)
    .slice(0, 5);

  const slowMoving = [...items]
    .sort((a, b) => b.daysIdle - a.daysIdle || a.monthlyOutbound - b.monthlyOutbound)
    .slice(0, 5);

  return {
    totalActiveSku,
    totalPhysicalUnits,
    totalStockValuation,
    lowOrCriticalCount,
    inventoryTurnover,
    opnameAccuracyPct,
    warehouseUtilization,
    abcAnalysis,
    monthlyTrend,
    weeklyTrend,
    fastMoving,
    slowMoving,
    reorderAlerts,
  };
}
