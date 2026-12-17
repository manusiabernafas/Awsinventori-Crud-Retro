# LvaraInventory — ERP Inventory & Warehouse Management (Next.js)

Aplikasi web **Inventory & Warehouse Management ERP** berbahasa Indonesia berbasis **Next.js (TypeScript)** dan **Tailwind CSS** dengan antarmuka **Retro Pixel-Art Cobalt Blue**, hak akses **Admin & Super Admin**, analitik gudang mendalam, serta fitur **Export Excel (`.xlsx`)** dan **Export PDF (`.pdf`)**.

## Fitur Utama
* **2 Level User (RBAC):**
  * **Admin (`admin@lvarainventory.id` / PIN `1111`):** Operasional stok masuk/keluar, *opname*, analitik, dan export laporan.
  * **Super Admin (`superadmin@lvarainventory.id` / PIN `9999`):** Akses penuh termasuk hapus master data, manajemen user, dan *Audit Log*.
* **AI Warehouse Prompt Bar:** Buat draf transaksi stok masuk/keluar dari kalimat bahasa sehari-hari.
* **Analitik Gudang Lengkap:** KPI stok & valuasi, tren Inbound vs Outbound, kapasitas multi-gudang, analisis ABC, *Fast/Slow Moving*, dan peringatan *restock*.
* **Export Multi-Format:** Unduh laporan ke **Excel (`.xlsx`)** multi-sheet dan **PDF (`.pdf`)** siap cetak.

## Prasyarat Sistem
* **Node.js** versi `18.18` atau terbaru.
* **NPM** dan browser modern.

## Cara Instalasi & Menjalankan

### 1. Buat Proyek Next.js Baru
```bash
npx create-next-app@latest lvarainventory --typescript --tailwind --eslint --app --src-dir
cd lvarainventory
```

### 2. Install Paket Pendukung
```bash
npm install lucide-react xlsx jspdf jspdf-autotable
```

### 3. Tambahkan Font & CSS Micro-Grid
* Muat Google Fonts **`Pixelify Sans`** dan **`Plus Jakarta Sans`** di `src/app/layout.tsx` menggunakan `next/font/google`.
* Tambahkan kelas latar belakang di `src/app/globals.css`:

```css
.bg-pixel-grid {
  background-color: #F8FAFC;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixelated {
  image-rendering: pixelated;
}
```

### 4. Jalankan Aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

### 5. Build untuk Produksi
```bash
npm run build
npm run start
```