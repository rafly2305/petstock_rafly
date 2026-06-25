# 🐾 PawStock — Sistem Manajemen Inventaris Pet Shop

Aplikasi web manajemen inventaris untuk pet shop, dibangun dengan **React + Vite** dan menggunakan **localStorage** sebagai database (tidak perlu install database server — cocok untuk tugas kuliah!).

---

## 🗂️ Struktur Proyek

```
petshop-inventory/
├── index.html                  ← Entry HTML
├── package.json                ← Dependencies
├── vite.config.js              ← Konfigurasi Vite
└── src/
    ├── main.jsx                ← Entry point React + inject CSS global
    ├── App.jsx                 ← Router utama + route guard (PrivateRoute)
    ├── styles/
    │   └── global.css          ← CSS variables (warna, font, spacing)
    ├── utils/
    │   └── db.js               ← ⭐ DATABASE LAYER (auth, products, transactions)
    ├── context/
    │   └── AuthContext.jsx     ← State login/logout global (React Context)
    ├── components/
    │   ├── Layout.jsx          ← Wrapper halaman (sidebar + konten)
    │   ├── Sidebar.jsx         ← Navigasi samping
    │   ├── ProductModal.jsx    ← Form tambah/edit produk
    │   └── StockModal.jsx      ← Form sesuaikan stok (masuk/keluar)
    └── pages/
        ├── Login.jsx           ← Halaman autentikasi
        ├── Dashboard.jsx       ← Statistik, chart, low stock alert
        ├── Products.jsx        ← Tabel CRUD produk + filter + sort
        └── Transactions.jsx    ← Riwayat semua transaksi + filter
```

---

## ⚡ Stack Teknologi

| Teknologi | Fungsi |
|-----------|--------|
| **React 18** | Framework UI |
| **React Router v6** | Client-side routing |
| **Vite** | Build tool & dev server (super cepat) |
| **localStorage** | Database (built-in browser, tidak perlu setup) |
| **Recharts** | Grafik bar chart dashboard |
| **Lucide React** | Ikon |
| **date-fns** | Format tanggal |
| **uuid** | Generate ID unik |

> **Kenapa localStorage?** Untuk tugas kuliah, ini ideal — tidak perlu install MySQL/MongoDB, langsung jalan di browser. Kalau mau ke production, cukup ganti `src/utils/db.js` dengan Supabase/Firebase/REST API.

---

## 🚀 Cara Setup & Menjalankan

### Prasyarat
- **Node.js** versi 18 atau lebih baru → [nodejs.org](https://nodejs.org)
- **npm** (sudah termasuk saat install Node.js)

### Langkah 1: Download/Clone proyek
```bash
# Jika dari ZIP: ekstrak folder, buka terminal di dalam folder itu
# Atau jika pakai git:
git clone <url-repo>
cd petshop-inventory
```

### Langkah 2: Install dependencies
```bash
npm install
```
Tunggu beberapa menit hingga folder `node_modules` terbuat.

### Langkah 3: Jalankan development server
```bash
npm run dev
```

### Langkah 4: Buka di browser
```
http://localhost:5173
```

---

## 🔑 Akun Demo

| Role | Username | Password | Akses |
|------|----------|----------|-------|
| Admin | `admin` | `admin123` | Semua fitur |
| Staff | `staff` | `staff123` | Semua fitur |

---

## ✨ Fitur Lengkap

### 1. 🔐 Autentikasi
- Halaman login dengan validasi
- Session disimpan di localStorage
- Protected routes (tidak bisa akses halaman lain sebelum login)
- Tombol logout di sidebar

### 2. 📊 Dashboard
- **4 Stat Card**: Total produk, barang masuk hari ini, barang keluar hari ini, jumlah stok menipis
- **Bar Chart**: Perbandingan barang masuk/keluar 7 hari terakhir
- **Low Stock Alert**: Daftar produk yang stoknya di bawah minimum
- **Transaksi Terbaru**: 8 transaksi terakhir

### 3. 📦 Manajemen Produk
- **Tambah produk** dengan form validasi (Nama, SKU, Kategori, Stok, Harga, Rak, Stok Minimum)
- **Edit produk** — perubahan stok otomatis tercatat di transaksi
- **Hapus produk** dengan konfirmasi
- **Sesuaikan stok** (barang masuk/keluar) dengan keterangan
- **Filter** berdasarkan kategori
- **Pencarian** berdasarkan nama atau SKU
- **Sort** semua kolom (klik header)
- **Low stock indicator** di baris produk yang menipis

### 4. 📋 Riwayat Transaksi
- **Log otomatis** setiap kali ada perubahan stok
- **Filter** berdasarkan tipe (masuk/keluar) dan tanggal
- **Pencarian** berdasarkan nama produk atau SKU
- Menampilkan: waktu, produk, SKU, tipe, jumlah, keterangan, user

---

## 🗃️ Cara Kerja Database (db.js)

File `src/utils/db.js` adalah jantung aplikasi. Ia mengatur semua operasi data:

```
localStorage Keys:
├── pawstock_users        → Data user (admin & staff)
├── pawstock_products     → Data semua produk
├── pawstock_transactions → Log semua transaksi
└── pawstock_session      → Session user yang sedang login
```

### Mengganti ke Database Real (Opsional)

Untuk upgrade ke Supabase misalnya, cukup ganti isi fungsi di `db.js`:

```js
// Contoh: ganti productsDB.getAll() dari localStorage ke Supabase
export const productsDB = {
  async getAll() {
    const { data } = await supabase.from('products').select('*');
    return data;
  },
  // ... dst
}
```

---

## 🎨 Kustomisasi Tampilan

Edit CSS variables di `src/styles/global.css`:

```css
:root {
  --bg: #0f1117;        /* warna background utama */
  --accent: #4f8ef7;    /* warna biru aksen */
  --accent2: #7c6af7;   /* warna ungu aksen */
  --green: #34d399;     /* warna sukses */
  --red: #f87171;       /* warna error */
  --amber: #fbbf24;     /* warna peringatan */
}
```

---

## 📱 Responsif

- **Desktop (>768px)**: Sidebar selalu terlihat di kiri
- **Mobile (≤768px)**: Sidebar menjadi drawer (geser dari kiri), ada hamburger menu di atas

---

## 🔧 Build untuk Production

```bash
npm run build
```
Hasil build ada di folder `dist/` — bisa di-deploy ke Netlify, Vercel, dll secara gratis.

---

**Dibuat untuk tugas kuliah Sistem Manajemen Inventaris 🐾**
