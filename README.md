# LvaraInventory — ERP Inventory & Warehouse Management

![Thumbnail LvaraInventory](./Tampilan%20Asset/thumbnail-lvarainventory-1920x720.png)

**LvaraInventory** adalah aplikasi web **ERP Inventory & Warehouse Management** berbahasa Indonesia dengan desain **Retro Pixel-Art & Playful AI Agent** bernuansa **Cobalt Blue (`#2563EB`)**. Aplikasi ini dilengkapi **Database SQLite (`better-sqlite3`)**, AI Warehouse Prompt Bar, Analitik Gudang mendalam, sistem Multi-Role (`Admin` & `Super Admin`), Audit Log, serta Export **Excel (`.xlsx`)** dan **PDF (`.pdf`)** dengan **Kop Laporan Custom**.

---

## Fitur Utama

1. **AI Warehouse Prompt Bar**: Ketik pergerakan stok dalam bahasa Indonesia (mis. *"Barang masuk 50 pcs Kursi Ergonomis ke Gudang A"*) untuk membuat draf transaksi otomatis siap konfirmasi.
2. **Analitik Gudang Mendalam**:
   - 6 Kartu KPI (Total SKU Aktif, Total Unit Fisik, Valuasi Nilai Stok, Stok Menipis/Kritis, *Inventory Turnover*, Akurasi Stok Opname)
   - Grafik batang perbandingan **Inbound vs Outbound** (Bulanan / Mingguan)
   - Distribusi Kapasitas Multi-Gudang (`Gudang Utama Jakarta`, `Gudang Barat Bandung`, `Gudang Timur Surabaya`)
   - **ABC Inventory Analysis** (Kelas A, B, C)
   - Daftar **Top Fast-Moving** vs **Slow-Moving / Dead Stock**
   - **Reorder Alert** otomatis dengan tombol *Restock* cepat
3. **Master Barang & Transaksi Stok**:
   - Multi-lokasi gudang & kode rak, validasi stok keluar, transfer antar-gudang, serta pengajuan & persetujuan Stok Opname.
4. **Sistem 2 Role User + Audit Log**:
   - **Admin Gudang** (`admin@lvarainventory.id` | PIN `1111`)
   - **Super Admin** (`superadmin@lvarainventory.id` | PIN `9999`) — akses penuh CRUD master data, kelola user, setujui opname, pantau Audit Log, dan Reset Data Demo.
5. **Export Excel (`.xlsx`) & PDF (`.pdf`) + Kop Laporan Custom**:
   - Excel 4 worksheet (`Data_Stok_Barang`, `Riwayat_Transaksi`, `Analitik_Gudang`, dan `Audit_Log` khusus Super Admin).
   - PDF dengan header Kop Laporan custom (nama perusahaan, divisi, alamat, nomor dokumen, warna header, serta blok tanda tangan operator).
6. **Database SQLite (`better-sqlite3`)**:
   - Skema relasional lengkap di [`db/schema.sql`](./db/schema.sql) dan file database otomatis di `data/lvarainventory.db` yang tersinkronisasi lewat API `/api/store`.

---

## Struktur Proyek

```text
├── app/
│   ├── api/
│   │   ├── parse-prompt/route.ts   # Endpoint AI Warehouse Prompt Bar
│   │   └── store/route.ts          # Endpoint GET/PUT database SQLite
│   ├── tampilan-asset/page.tsx     # Galeri web Tampilan Asset & download PNG
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                    # Halaman utama ERP LvaraInventory
├── components/                     # Komponen UI (Hero, Navbar, Analitik, Master, Transaksi, Admin, Modals)
├── data/
│   └── lvarainventory.db           # File database SQLite (terbentuk & terisi otomatis)
├── db/
│   └── schema.sql                  # Skema DDL SQLite (users, warehouses, items, transactions, audit_logs, settings)
├── lib/
│   ├── analytics.ts
│   ├── db.ts                       # Koneksi & seeding better-sqlite3
│   ├── export-utils.ts             # Generator Excel (.xlsx) & PDF (.pdf) + Kop Custom
│   ├── prompt-parser.ts
│   ├── seed-data.ts
│   └── types.ts
├── Tampilan Asset/                 # Logo 1:1, Thumbnail 1920x720, & Screenshot seluruh fitur (PNG)
└── README.md
```

---

## How to Install (Cara Instalasi & Menjalankan)

### 1. Prasyarat Sistem
Pastikan perangkat Anda sudah terpasang:
- **Node.js** versi `20.x` atau `22.x` (disarankan LTS)
- **npm** versi `10.x` ke atas
- *Build tools* C/C++ standar (`python3`, `make`, `g++` di Linux atau Xcode CLT di macOS) untuk kompilasi modul `better-sqlite3` jika prebuilt binary tidak tersedia.

### 2. Clone atau Ekstrak Proyek
```bash
git clone <url-repository-anda> lvarainventory
cd lvarainventory
```

### 3. Install Dependensi
```bash
npm install
```

### 4. Konfigurasi Environment (`.env`)
Salin file `.env.example` menjadi `.env.local` (atau `.env`):
```bash
cp .env.example .env.local
```
Sesuaikan isi `.env.local` bila diperlukan:
```env
# Opsional: untuk parsing AI Prompt Bar menggunakan Gemini API
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# URL aplikasi
APP_URL="http://localhost:3000"

# Lokasi file database SQLite (default: ./data/lvarainventory.db)
SQLITE_DB_PATH="./data/lvarainventory.db"
```
> **Catatan:** Jika `GEMINI_API_KEY` tidak diisi, AI Prompt Bar tetap berjalan normal menggunakan parser Bahasa Indonesia bawaan.

### 5. Inisialisasi Database SQLite
Database SQLite di `./data/lvarainventory.db` akan **otomatis dibuat dan diisi data awal realistis** pada saat pertama kali endpoint `/api/store` diakses oleh aplikasi. Skema tabel lengkap dapat dilihat pada file `db/schema.sql`.

### 6. Menjalankan Aplikasi

**Mode Development:**
```bash
npm run dev
```
Buka browser ke `http://localhost:3000`.

**Mode Production:**
```bash
npm run build
npm run start
```
Aplikasi berjalan pada port `3000` (`http://localhost:3000`).

---

## Akun Demo

| Role | Email | PIN | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Admin Gudang** | `admin@lvarainventory.id` | `1111` | Input transaksi masuk/keluar/transfer/opname, lihat katalog & analitik, export Excel/PDF |
| **Super Admin** | `superadmin@lvarainventory.id` | `9999` | Akses penuh: CRUD master barang & gudang, kelola user, setujui opname, Audit Log, Reset Data Demo |

---

## Tampilan Asset (PNG)

Seluruh aset visual tersimpan di folder [`Tampilan Asset/`](./Tampilan%20Asset/) dan dapat juga dilihat langsung melalui halaman `/tampilan-asset` di aplikasi:
- `logo-lvarainventory-1x1.png` (`1024 × 1024` rasio 1:1)
- `thumbnail-lvarainventory-1920x720.png` (`1920 × 720` landscape dengan daftar fitur)
- `01-hero-ai-prompt-bar.png` s/d `07-modal-kop-laporan-custom.png` (screenshot seluruh layar dan modal fitur)
