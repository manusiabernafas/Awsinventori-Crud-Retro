import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { DEFAULT_REPORT_HEADER, getInitialStore } from './seed-data';
import {
  AuditLogEntry,
  InventoryItem,
  LvaraStore,
  ReportHeaderConfig,
  StockTransaction,
  UserAccount,
  Warehouse,
} from './types';

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  pin TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'super_admin')),
  active INTEGER NOT NULL DEFAULT 1,
  department TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS warehouses (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  alias TEXT NOT NULL,
  capacity_units INTEGER NOT NULL,
  manager TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  warehouse TEXT NOT NULL,
  rack TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL DEFAULT 0,
  monthly_outbound INTEGER NOT NULL DEFAULT 0,
  days_idle INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('inbound', 'outbound', 'transfer', 'opname')),
  item_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  system_stock_before INTEGER,
  counted_stock INTEGER,
  unit TEXT NOT NULL,
  warehouse TEXT NOT NULL,
  target_warehouse TEXT,
  note TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('approved', 'pending', 'rejected')),
  created_by TEXT NOT NULL,
  created_by_email TEXT NOT NULL,
  created_by_role TEXT NOT NULL CHECK (created_by_role IN ('admin', 'super_admin')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin', 'super_admin')),
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  details TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

declare global {
  var __lvaraSqliteDb: Database.Database | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH;
  if (configured && configured.trim().length > 0) {
    return path.isAbsolute(configured)
      ? configured
      : path.join(process.cwd(), configured);
  }
  return path.join(process.cwd(), 'data', 'lvarainventory.db');
}

export function getDb(): Database.Database {
  if (globalThis.__lvaraSqliteDb) {
    return globalThis.__lvaraSqliteDb;
  }

  const dbPath = resolveDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = DELETE');
  db.exec(SCHEMA_SQL);

  // Seed database automatically if empty
  const userCountRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM users')
    .get() as { cnt: number };

  if (!userCountRow || userCountRow.cnt === 0) {
    const initial = getInitialStore();
    saveStoreInternal(db, initial);
  }

  globalThis.__lvaraSqliteDb = db;
  return db;
}

function saveStoreInternal(db: Database.Database, store: LvaraStore): void {
  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, pin, role, active, department, created_at)
    VALUES (@id, @name, @email, @pin, @role, @active, @department, @createdAt)
  `);

  const insertWarehouse = db.prepare(`
    INSERT INTO warehouses (id, code, name, city, alias, capacity_units, manager)
    VALUES (@id, @code, @name, @city, @alias, @capacityUnits, @manager)
  `);

  const insertItem = db.prepare(`
    INSERT INTO items (
      id, sku, name, category, unit, warehouse, rack,
      stock, min_stock, unit_price, monthly_outbound, days_idle, updated_at
    ) VALUES (
      @id, @sku, @name, @category, @unit, @warehouse, @rack,
      @stock, @minStock, @unitPrice, @monthlyOutbound, @daysIdle, @updatedAt
    )
  `);

  const insertTrx = db.prepare(`
    INSERT INTO transactions (
      id, code, type, item_id, sku, item_name, quantity,
      system_stock_before, counted_stock, unit, warehouse, target_warehouse,
      note, status, created_by, created_by_email, created_by_role, created_at
    ) VALUES (
      @id, @code, @type, @itemId, @sku, @itemName, @quantity,
      @systemStockBefore, @countedStock, @unit, @warehouse, @targetWarehouse,
      @note, @status, @createdBy, @createdByEmail, @createdByRole, @createdAt
    )
  `);

  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (
      id, timestamp, actor_name, actor_email, actor_role, action, target, details
    ) VALUES (
      @id, @timestamp, @actorName, @actorEmail, @actorRole, @action, @target, @details
    )
  `);

  const upsertSetting = db.prepare(`
    INSERT INTO settings (key, value) VALUES (@key, @value)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  const tx = db.transaction((payload: LvaraStore) => {
    db.exec(`
      DELETE FROM users;
      DELETE FROM warehouses;
      DELETE FROM items;
      DELETE FROM transactions;
      DELETE FROM audit_logs;
    `);

    for (const u of payload.users) {
      insertUser.run({ ...u, active: u.active ? 1 : 0 });
    }
    for (const w of payload.warehouses) {
      insertWarehouse.run(w);
    }
    for (const it of payload.items) {
      insertItem.run(it);
    }
    for (const t of payload.transactions) {
      insertTrx.run({
        ...t,
        systemStockBefore: t.systemStockBefore ?? null,
        countedStock: t.countedStock ?? null,
        targetWarehouse: t.targetWarehouse ?? null,
      });
    }
    for (const a of payload.auditLogs) {
      insertAudit.run(a);
    }

    upsertSetting.run({
      key: 'current_user_id',
      value: payload.currentUserId || '',
    });
    upsertSetting.run({
      key: 'report_header',
      value: JSON.stringify(payload.reportHeader || DEFAULT_REPORT_HEADER),
    });
  });

  tx(store);
}

export function readStoreFromSqlite(): LvaraStore {
  const db = getDb();

  const users = (
    db
      .prepare(
        'SELECT id, name, email, pin, role, active, department, created_at AS createdAt FROM users'
      )
      .all() as Array<Omit<UserAccount, 'active'> & { active: number }>
  ).map((u) => ({ ...u, active: Boolean(u.active) }));

  const warehouses = db
    .prepare(
      'SELECT id, code, name, city, alias, capacity_units AS capacityUnits, manager FROM warehouses'
    )
    .all() as Warehouse[];

  const items = db
    .prepare(
      `SELECT id, sku, name, category, unit, warehouse, rack, stock,
              min_stock AS minStock, unit_price AS unitPrice,
              monthly_outbound AS monthlyOutbound, days_idle AS daysIdle,
              updated_at AS updatedAt
       FROM items`
    )
    .all() as InventoryItem[];

  const transactions = (
    db
      .prepare(
        `SELECT id, code, type, item_id AS itemId, sku, item_name AS itemName,
                quantity, system_stock_before AS systemStockBefore,
                counted_stock AS countedStock, unit, warehouse,
                target_warehouse AS targetWarehouse, note, status,
                created_by AS createdBy, created_by_email AS createdByEmail,
                created_by_role AS createdByRole, created_at AS createdAt
         FROM transactions
         ORDER BY created_at DESC`
      )
      .all() as Array<
      Omit<StockTransaction, 'systemStockBefore' | 'countedStock' | 'targetWarehouse'> & {
        systemStockBefore: number | null;
        countedStock: number | null;
        targetWarehouse: string | null;
      }
    >
  ).map((t) => ({
    ...t,
    systemStockBefore: t.systemStockBefore ?? undefined,
    countedStock: t.countedStock ?? undefined,
    targetWarehouse: t.targetWarehouse ?? undefined,
  }));

  const auditLogs = db
    .prepare(
      `SELECT id, timestamp, actor_name AS actorName, actor_email AS actorEmail,
              actor_role AS actorRole, action, target, details
       FROM audit_logs
       ORDER BY timestamp DESC`
    )
    .all() as AuditLogEntry[];

  const currentUserSetting = db
    .prepare("SELECT value FROM settings WHERE key = 'current_user_id'")
    .get() as { value: string } | undefined;

  const reportHeaderSetting = db
    .prepare("SELECT value FROM settings WHERE key = 'report_header'")
    .get() as { value: string } | undefined;

  let reportHeader: ReportHeaderConfig = DEFAULT_REPORT_HEADER;
  if (reportHeaderSetting?.value) {
    try {
      reportHeader = JSON.parse(reportHeaderSetting.value) as ReportHeaderConfig;
    } catch {
      reportHeader = DEFAULT_REPORT_HEADER;
    }
  }

  return {
    users,
    warehouses,
    items,
    transactions,
    auditLogs,
    currentUserId: currentUserSetting?.value || users[0]?.id || null,
    reportHeader,
  };
}

export function writeStoreToSqlite(store: LvaraStore): void {
  const db = getDb();
  saveStoreInternal(db, store);
}
