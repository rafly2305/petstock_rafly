// src/components/StockModal.jsx
import { useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle, X } from 'lucide-react';

export default function StockModal({ product, onSave, onClose }) {
  const [type, setType] = useState('masuk');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const q = +qty;
    if (!q || q <= 0) { setError('Jumlah harus lebih dari 0'); return; }
    if (type === 'keluar' && q > product.stock) { setError(`Stok tidak cukup (tersedia: ${product.stock})`); return; }
    onSave({ type, qty: q, note });
  };

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.header}>
          <div>
            <h2 style={s.title}>Sesuaikan Stok</h2>
            <p style={s.sub}>{product.name} · Stok saat ini: <strong style={{ color: 'var(--text)' }}>{product.stock} unit</strong></p>
          </div>
          <button style={s.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        <div style={s.body}>
          <div style={s.typeRow}>
            <TypeBtn active={type === 'masuk'} onClick={() => setType('masuk')} color="#34d399" icon={<ArrowUpCircle size={18} />} label="Barang Masuk" />
            <TypeBtn active={type === 'keluar'} onClick={() => setType('keluar')} color="#f87171" icon={<ArrowDownCircle size={18} />} label="Barang Keluar" />
          </div>

          <div style={s.field}>
            <label style={s.label}>Jumlah Unit</label>
            <input
              style={{ ...s.input, borderColor: error ? 'var(--red)' : 'var(--border)' }}
              type="number" min="1" value={qty}
              onChange={e => { setQty(e.target.value); setError(''); }}
              placeholder="Masukkan jumlah..."
            />
            {error && <span style={s.errText}>{error}</span>}
          </div>

          {qty > 0 && (
            <div style={{ ...s.preview, color: type === 'masuk' ? '#34d399' : '#f87171' }}>
              Stok setelah perubahan: <strong>{type === 'masuk' ? product.stock + +qty : product.stock - +qty} unit</strong>
            </div>
          )}

          <div style={s.field}>
            <label style={s.label}>Keterangan (opsional)</label>
            <input style={s.input} value={note} onChange={e => setNote(e.target.value)} placeholder="cth: Restock dari supplier, Penjualan..." />
          </div>
        </div>

        <div style={s.footer}>
          <button style={s.cancelBtn} onClick={onClose}>Batal</button>
          <button style={{ ...s.saveBtn, background: type === 'masuk' ? 'linear-gradient(135deg,#34d399,#059669)' : 'linear-gradient(135deg,#f87171,#dc2626)' }} onClick={handleSubmit}>
            {type === 'masuk' ? <ArrowUpCircle size={15} /> : <ArrowDownCircle size={15} />}
            Konfirmasi {type === 'masuk' ? 'Masuk' : 'Keluar'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TypeBtn({ active, onClick, color, icon, label }) {
  return (
    <button onClick={onClick} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: 'var(--radius-sm)', border: `1px solid ${active ? color + '50' : 'var(--border)'}`, background: active ? color + '15' : 'var(--surface2)', color: active ? color : 'var(--muted)', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer', transition: 'all 0.15s' }}>
      {icon} {label}
    </button>
  );
}

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' },
  modal: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', width: '100%', maxWidth: '440px', boxShadow: 'var(--shadow)' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--border)' },
  title: { fontSize: '1rem', fontWeight: '700' },
  sub: { fontSize: '0.8rem', color: 'var(--muted)', marginTop: '3px' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', padding: '4px' },
  body: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  typeRow: { display: 'flex', gap: '10px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '0.78rem', fontWeight: '700', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '11px 13px', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', width: '100%' },
  errText: { fontSize: '0.76rem', color: 'var(--red)' },
  preview: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '0.83rem' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '16px 24px', borderTop: '1px solid var(--border)' },
  cancelBtn: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 18px', color: 'var(--muted)', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer' },
  saveBtn: { border: 'none', borderRadius: 'var(--radius-sm)', padding: '10px 20px', color: '#fff', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px' },
};
