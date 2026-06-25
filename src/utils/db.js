// src/utils/db.js
// =====================================================
// DATABASE LAYER — menggunakan localStorage sebagai
// "database" sederhana yang cocok untuk tugas kuliah.
// Di production, ganti dengan Supabase/MySQL/PostgreSQL.
// =====================================================

import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

const KEYS = {
  USERS: 'pawstock_users',
  PRODUCTS: 'pawstock_products',
  TRANSACTIONS: 'pawstock_transactions',
  SESSION: 'pawstock_session',
};

// ── SEED DATA ──────────────────────────────────────────
const SEED_USERS = [
  { id: 'u1', username: 'admin', password: 'admin123', role: 'Admin', name: 'Administrator' },
  { id: 'u2', username: 'staff', password: 'staff123', role: 'Staff', name: 'Staff Toko' },
];

const SEED_PRODUCTS = [
  { id: uuidv4(), sku: 'FD-001', name: 'Royal Canin Adult Cat 2kg', category: 'Makanan Kucing', stock: 45, price: 185000, rack: 'A-01', minStock: 10, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'FD-002', name: 'Pedigree Dog Food Beef 3kg', category: 'Makanan Anjing', stock: 32, price: 95000, rack: 'A-02', minStock: 10, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'FD-003', name: 'Whiskas Tuna Pouch 85g', category: 'Makanan Kucing', stock: 7, price: 8500, rack: 'A-03', minStock: 15, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'ACC-001', name: 'Kandang Kucing Medium', category: 'Aksesori', stock: 5, price: 350000, rack: 'C-01', minStock: 3, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'VIT-001', name: 'Vitamin Kucing Combo', category: 'Vitamin', stock: 3, price: 65000, rack: 'B-01', minStock: 5, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'GRM-001', name: 'Shampo Anjing HiPet 250ml', category: 'Grooming', stock: 18, price: 55000, rack: 'B-02', minStock: 8, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'TOY-001', name: 'Mainan Laser Kucing', category: 'Mainan', stock: 24, price: 35000, rack: 'D-01', minStock: 5, createdAt: new Date().toISOString() },
  { id: uuidv4(), sku: 'FD-004', name: 'Purina Pro Plan Puppy 1.5kg', category: 'Makanan Anjing', stock: 4, price: 210000, rack: 'A-04', minStock: 8, createdAt: new Date().toISOString() },
];

// ── INIT ───────────────────────────────────────────────
export function initDB() {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
    // Buat transaksi awal (stok awal)
    const txs = SEED_PRODUCTS.map(p => ({
      id: uuidv4(),
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      type: 'masuk',
      qty: p.stock,
      note: 'Stok awal',
      user: 'Administrator',
      createdAt: new Date().toISOString(),
    }));
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  }
}

// ── AUTH ───────────────────────────────────────────────
export const auth = {
  login(username, password) {
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      const session = { ...user, loginAt: new Date().toISOString() };
      delete session.password;
      localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
      return { ok: true, user: session };
    }
    return { ok: false, message: 'Username atau password salah.' };
  },
  logout() {
    localStorage.removeItem(KEYS.SESSION);
  },
  getSession() {
    const s = localStorage.getItem(KEYS.SESSION);
    return s ? JSON.parse(s) : null;
  },
};

// ── PRODUCTS CRUD ──────────────────────────────────────
export const productsDB = {
  getAll() {
    return JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]');
  },
  getById(id) {
    return this.getAll().find(p => p.id === id) || null;
  },
  create(data, user) {
    const products = this.getAll();
    const newProduct = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
    products.push(newProduct);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    transactionsDB.log({ productId: newProduct.id, productName: newProduct.name, sku: newProduct.sku, type: 'masuk', qty: newProduct.stock, note: 'Produk baru ditambahkan', user });
    return newProduct;
  },
  update(id, data, user) {
    const products = this.getAll();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const old = products[idx];
    products[idx] = { ...old, ...data, id, updatedAt: new Date().toISOString() };
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    // Log perubahan stok
    const diff = (data.stock ?? old.stock) - old.stock;
    if (diff !== 0) {
      transactionsDB.log({
        productId: id, productName: products[idx].name, sku: products[idx].sku,
        type: diff > 0 ? 'masuk' : 'keluar', qty: Math.abs(diff),
        note: 'Penyesuaian stok via edit produk', user,
      });
    }
    return products[idx];
  },
  delete(id, user) {
    const products = this.getAll();
    const product = products.find(p => p.id === id);
    const filtered = products.filter(p => p.id !== id);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(filtered));
    if (product) {
      transactionsDB.log({ productId: id, productName: product.name, sku: product.sku, type: 'keluar', qty: product.stock, note: 'Produk dihapus dari sistem', user });
    }
  },
  adjustStock(id, qty, type, note, user) {
    const products = this.getAll();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const before = products[idx].stock;
    products[idx].stock = type === 'masuk' ? before + qty : Math.max(0, before - qty);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    transactionsDB.log({ productId: id, productName: products[idx].name, sku: products[idx].sku, type, qty, note, user });
    return products[idx];
  },
};

// ── TRANSACTIONS ───────────────────────────────────────
export const transactionsDB = {
  getAll() {
    return JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  log({ productId, productName, sku, type, qty, note, user }) {
    const txs = JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
    txs.push({ id: uuidv4(), productId, productName, sku, type, qty, note: note || '', user: user || 'System', createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  },
  getToday() {
    const today = format(new Date(), 'yyyy-MM-dd');
    return this.getAll().filter(t => t.createdAt.startsWith(today));
  },
};
