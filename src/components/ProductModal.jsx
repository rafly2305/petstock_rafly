// src/components/ProductModal.jsx
import { useState, useEffect } from 'react';
import { X, Save, Package } from 'lucide-react';

const CATEGORIES = ['Makanan Kucing', 'Makanan Anjing', 'Vitamin', 'Aksesori', 'Grooming', 'Mainan', 'Obat-obatan', 'Lainnya'];

const empty = { name: '', sku: '', category: 'Makanan Kucing', stock: '', price: '', rack: '', minStock: '' };

export default function ProductModal({ product, onSave, onClose }) {
  const isEdit = !!product?.id;
  const [form, setForm] = useState(isEdit ? { ...product, price: product.price, stock: product.stock, minStock: product.minStock } : empty);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Nama wajib diisi';
    if (!form.sku.trim()) e.sku = 'SKU wajib diisi';
    if (!form.rack.trim()) e.rack = 'Lokasi rak wajib diisi';
    if (isNaN(+form.stock) || +form.stock < 0) e.stock = 'Stok tidak valid';
    if (isNaN(+form.price) || +form.price < 0) e.price = 'Harga tidak valid';
    if (isNaN(+form.minStock) || +form.minStock < 0) e.minStock = 'Stok minimum tidak valid';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ ...form, stock: +form.stock, price: +form.price, minStock: +form.minStock });
  };

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.header}>
          <div style={s.headerLeft}>
            <div style={s.headerIcon}><Package size={18} color="#4f8ef7" /></div>
            <div>
              <h2 style={s.title}>{isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
              <p style={s.sub}>{isEdit ? `SKU: ${product.sku}` : 'Isi semua field yang wajib'}</p>
            </div>
          </div>
          <button style={s.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        <div style={s.body}>
          <div style={s.grid2}>
            <Field label="Nama Produk *" error={errors.name}>
              <input style={inp(errors.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="cth: Royal Canin Adult Cat 2kg" />
            </Field>
            <Field label="SKU *" error={errors.sku}>
              <input style={inp(errors.sku)} value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="cth: FD-001" />
            </Field>
          </div>

          <div style={s.grid2}>
            <Field label="Kategori">
              <select style={inp()} value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Lokasi Rak *" error={errors.rack}>
              <input style={inp(errors.rack)} value={form.rack} onChange={e => set('rack', e.target.value)} placeholder="cth: A-01" />
            </Field>
          </div>

          <div style={s.grid3}>
            <Field label="Stok Saat Ini *" error={errors.stock}>
              <input style={inp(errors.stock)} type="number" min="0" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="0" />
            </Field>
            <Field label="Stok Minimum *" error={errors.minStock}>
              <input style={inp(errors.minStock)} type="number" min="0" value={form.minStock} onChange={e => set('minStock', e.target.value)} placeholder="10" />
            </Field>
            <Field label="Harga (Rp) *" error={errors.price}>
              <input style={inp(errors.price)} type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0" />
            </Field>
          </div>

          {form.price > 0 && (
            <div style={s.preview}>
              Harga: <strong>Rp {Number(form.price).toLocaleString('id-ID')}</strong>
              {form.stock > 0 && <> &nbsp;·&nbsp; Total nilai: <strong>Rp {(form.price * form.stock).toLocaleString('id-ID')}</strong></>}
            </div>
          )}
        </div>

        <div style={s.footer}>
          <button style={s.cancelBtn} onClick={onClose}>Batal</button>
          <button style={s.saveBtn} onClick={handleSubmit}>
            <Save size={15} /> {isEdit ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: '0.76rem', color: 'var(--red)' }}>{error}</span>}
    </div>
  );
}

const inp = (err) => ({
  background: 'var(--bg)', border: `1px solid ${err ? 'var(--red)' : 'var(--border)'}`,
  borderRadius: 'var(--radius-sm)', padding: '10px 13px', color: 'var(--text)',
  fontSize: '0.9rem', outline: 'none', width: '100%',
});

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' },
  modal: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', width: '100%', maxWidth: '560px', boxShadow: 'var(--shadow)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--border)' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  headerIcon: { width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: '1rem', fontWeight: '700' },
  sub: { fontSize: '0.78rem', color: 'var(--muted)', marginTop: '2px' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: '4px', display: 'flex' },
  body: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' },
  preview: { background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '0.82rem', color: 'var(--muted)' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '16px 24px', borderTop: '1px solid var(--border)' },
  cancelBtn: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 18px', color: 'var(--muted)', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer' },
  saveBtn: { background: 'linear-gradient(135deg,#4f8ef7,#7c6af7)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '10px 20px', color: '#fff', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px' },
};
