# Product Requirements Document (PRD)
## LvaraInventory — Sistem Manajemen Stok & Gudang (ERP)

* **Nama Produk:** LvaraInventory
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Target Platform:** Web Browser (Komputer, Tablet, dan Ponsel)

---

## 1. Ringkasan Produk
**LvaraInventory** adalah aplikasi manajemen persediaan barang dan gudang (*Inventory & Warehouse Management ERP*) yang dirancang untuk membantu bisnis memantau keluar-masuk barang secara akurat, mencegah kehabisan stok, dan mempercepat pengambilan keputusan melalui laporan analitik yang lengkap.

Aplikasi ini dilengkapi **dua tingkat hak akses pengguna (Admin dan Super Admin)** untuk menjaga keamanan data, kolom perintah pintar (*AI Prompt Bar*) untuk mempercepat pencatatan barang harian, serta fitur unduh laporan otomatis ke **Excel (`.xlsx`)** dan **PDF (`.pdf`)**.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Selisih stok fisik dan catatan:** Barang sering keluar tanpa tercatat rapi sehingga data tidak cocok saat pemeriksaan gudang (*stock opname*).
2. **Kehabisan stok mendadak (*stockout*):** Tanpa peringatan dini, produk terlaris baru diketahui habis saat pelanggan sudah memesan.
3. **Penumpukan barang mati (*dead stock*):** Modal usaha tertahan di gudang karena manajemen tidak mengetahui barang mana yang jarang terjual.
4. **Kurangnya kontrol akses:** Semua staf memiliki akses penuh sehingga rawan terjadi penghapusan atau perubahan data stok tanpa pengawasan.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin Gudang | Super Admin |
| :--- | :---: | :---: |
| Mencatat barang masuk (*Inbound*) & keluar (*Outbound*) | ✅ | ✅ |
| Melihat daftar stok & lokasi rak gudang | ✅ | ✅ |
| Melakukan input *Stock Opname* | ✅ | ✅ |
| Melihat Dashboard Analitik & peringatan stok | ✅ | ✅ |
| Mengunduh laporan Excel & PDF | ✅ | ✅ |
| Menghapus master barang atau lokasi gudang | ❌ | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |
| Mengatur ulang (*Reset*) data sistem | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Pencatatan Pintar (AI Prompt Bar):** Pengguna mengetik aktivitas harian dengan bahasa biasa (contoh: *"Barang masuk 50 unit ke Gudang A"*), dan sistem langsung menyiapkan draf transaksi siap simpan.
* **Dashboard Analitik Gudang Mendalam:**
  * **6 Indikator Utama (KPI):** Total jenis barang (SKU), total unit fisik, total nilai uang barang (valuasi), jumlah stok menipis/kritis, kecepatan perputaran stok, dan tingkat akurasi *opname*.
  * **Grafik Barang Masuk vs Keluar:** Memudahkan tim melihat tren permintaan bulanan.
  * **Kapasitas Multi-Gudang:** Mengetahui gudang mana yang hampir penuh dan mana yang masih longgar.
  * **Analisis Nilai Barang (ABC):** Mengelompokkan barang bernilai tinggi agar mendapat pengawasan ekstra.
  * **Laporan Barang Terlaris vs Mengendap (*Fast vs Slow Moving*):** Membantu keputusan promosi atau pengurangan pembelian.
  * **Peringatan Pemesanan Ulang (*Restock Alert*):** Daftar otomatis barang yang sudah menyentuh batas aman.
* **Export Laporan Instan:**
  * **Excel (`.xlsx`):** Multi-lembar berisi data stok, riwayat transaksi, ringkasan analitik, dan *audit log* (khusus Super Admin).
  * **PDF (`.pdf`):** Dokumen laporan rapi siap cetak dan diserahkan kepada manajemen.

---

## 5. Ukuran Keberhasilan Produk
* Tingkat akurasi pencocokan stok fisik dan sistem mencapai **≥ 98%**.
* Waktu pencarian posisi barang dan pembuatan laporan bulanan turun **hingga 70%**.
* Kejadian kehabisan stok produk utama (*fast-moving*) berkurang secara signifikan berkat peringatan *restock* otomatis.