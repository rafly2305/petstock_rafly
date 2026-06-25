// src/pages/Products.jsx
import { useState, useMemo } from 'react';
import { productsDB } from '../utils/db';
import { useAuth } from '../context/AuthContext';
import ProductModal from '../components/ProductModal';
import StockModal from '../components/StockModal';
import { Plus, Search, Edit2, Trash2, ArrowUpDown, AlertTriangle, Filter } from 'lucide-react';

const CATS = ['Semua', 'Makanan Kucing', 'Makanan Anjing', 'Vitamin', 'Aksesori', 'Grooming', 'Mainan', 'Obat-obatan', 'Lainnya'];

export default function Products() {
  const { user } = useAuth();
  const [, refresh] = useState(0);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Semua');
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const [modal, setModal] = useState(null); // {type:'add'|'edit'|'stock', product?}
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const products = useMemo(() => {
    let list = productsDB.getAll();
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));
    if (catFilter !== 'Semua') list = list.filter(p => p.category === catFilter);
    list.sort((a, b) => {
      let va = a[sort.key]; let vb = b[sort.key];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      return (va < vb ? -1 : va > vb ? 1 : 0) * (sort.dir === 'asc' ? 1 : -1);
    });
    return list;
  }, [search, catFilter, sort, modal, deleteConfirm]);

  const toggleSort = (key) => setSort(s => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  const handleSaveProduct = (data) => {
    if (modal.type === 'edit') productsDB.update(modal.product.id, data, user?.name);
    else productsDB.create(data, user?.name);
    setModal(null);
    refresh(n => n + 1);
    showToast(modal.type === 'edit' ? 'Produk berhasil diperbarui!' : 'Produk baru ditambahkan!');
  };

  const handleStock = (data) => {
    productsDB.adjustStock(modal.product.id, data.qty, data.type, data.note, user?.name);
    setModal(null);
    refresh(n => n + 1);
    showToast(`Stok ${data.type === 'masuk' ? 'masuk' : 'keluar'} berhasil dicatat!`);
  };

  const handleDelete = () => {
    productsDB.delete(deleteConfirm.id, user?.name);
    setDeleteConfirm(null);
    refresh(n => n + 1);
    showToast('Produk dihapus.', 'error');
  };

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ ...s.toast, background: toast.type === 'error' ? 'rgba(248,113,113,0.15)' : 'rgba(52,211,153,0.15)', borderColor: toast.type === 'error' ? 'rgba(248,113,113,0.3)' : 'rgba(52,211,153,0.3)', color: toast.type === 'error' ? 'var(--red)' : 'var(--green)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Manajemen Produk</h1>
          <p style={s.pageSubtitle}>{products.length} produk ditemukan</p>
        </div>
        <button style={s.addBtn} onClick={() => setModal({ type: 'add' })}>
          <Plus size={17} /> Tambah Produk
        </button>
      </div>

      {/* Filters */}
      <div style={s.filterBar}>
        <div style={s.searchWrap}>
          <Search size={16} color="var(--muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input style={s.searchInput} placeholder="Cari nama atau SKU..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={s.catScroll}>
          {CATS.map(c => (
            <button key={c} style={{ ...s.catBtn, ...(catFilter === c ? s.catActive : {}) }} onClick={() => setCatFilter(c)}>{c}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr style={s.thead}>
              {[['name','Nama Produk'],['sku','SKU'],['category','Kategori'],['stock','Stok'],['price','Harga'],['rack','Rak']].map(([key, label]) => (
                <th key={key} style={s.th} onClick={() => toggleSort(key)}>
                  <span style={s.thInner}>{label} <ArrowUpDown size={12} style={{ opacity: sort.key === key ? 1 : 0.3 }} /></span>
                </th>
              ))}
              <th style={s.th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan={7} style={s.empty}>Tidak ada produk yang cocok.</td></tr>
            ) : products.map(p => {
              const isLow = p.stock <= p.minStock;
              return (
                <tr key={p.id} style={s.tr}>
                  <td style={s.td}>
                    <div style={s.prodName}>{p.name}</div>
                    {isLow && <div style={s.lowTag}><AlertTriangle size={11} /> Stok menipis</div>}
                  </td>
                  <td style={s.td}><span style={s.skuBadge}>{p.sku}</span></td>
                  <td style={s.td}><span style={s.catBadge}>{p.category}</span></td>
                  <td style={s.td}>
                    <span style={{ ...s.stockNum, color: isLow ? (p.stock === 0 ? 'var(--red)' : 'var(--amber)') : 'var(--green)' }}>
                      {p.stock}
                    </span>
                    <span style={s.stockUnit}> unit</span>
                  </td>
                  <td style={s.td}>Rp {p.price.toLocaleString('id-ID')}</td>
                  <td style={s.td}><span style={s.rackBadge}>{p.rack}</span></td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <button style={s.actionBtn} title="Sesuaikan stok" onClick={() => setModal({ type: 'stock', product: p })}>
                        <ArrowUpDown size={14} />
                      </button>
                      <button style={s.actionBtn} title="Edit produk" onClick={() => setModal({ type: 'edit', product: p })}>
                        <Edit2 size={14} />
                      </button>
                      <button style={{ ...s.actionBtn, color: 'var(--red)' }} title="Hapus" onClick={() => setDeleteConfirm(p)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {(modal?.type === 'add' || modal?.type === 'edit') && (
        <ProductModal product={modal.product} onSave={handleSaveProduct} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'stock' && (
        <StockModal product={modal.product} onSave={handleStock} onClose={() => setModal(null)} />
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={s.overlay}>
          <div style={s.confirmBox}>
            <div style={s.confirmIcon}><Trash2 size={22} color="var(--red)" /></div>
            <h3 style={s.confirmTitle}>Hapus Produk?</h3>
            <p style={s.confirmText}>Produk <strong>{deleteConfirm.name}</strong> akan dihapus permanen dan tidak bisa dikembalikan.</p>
            <div style={s.confirmActions}>
              <button style={s.cancelBtn} onClick={() => setDeleteConfirm(null)}>Batal</button>
              <button style={s.deleteBtn} onClick={handleDelete}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '700', letterSpacing: '-0.5px' },
  pageSubtitle: { fontSize: '0.83rem', color: 'var(--muted)', marginTop: '4px' },
  addBtn: { display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#4f8ef7,#7c6af7)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '11px 18px', color: '#fff', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer' },
  filterBar: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' },
  searchWrap: { position: 'relative', maxWidth: '360px' },
  searchInput: { width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 14px 10px 38px', color: 'var(--text)', fontSize: '0.88rem', outline: 'none' },
  catScroll: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  catBtn: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '5px 13px', fontSize: '0.78rem', color: 'var(--muted)', cursor: 'pointer', whiteSpace: 'nowrap' },
  catActive: { background: 'rgba(79,142,247,0.12)', borderColor: 'rgba(79,142,247,0.35)', color: 'var(--accent)' },
  tableWrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },
  thead: { borderBottom: '1px solid var(--border)' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '0.73rem', fontWeight: '700', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', userSelect: 'none' },
  thInner: { display: 'flex', alignItems: 'center', gap: '5px' },
  tr: { borderBottom: '1px solid rgba(42,48,80,0.5)', transition: 'background 0.1s' },
  td: { padding: '12px 16px', fontSize: '0.88rem', verticalAlign: 'middle' },
  prodName: { fontWeight: '600', color: 'var(--text)' },
  lowTag: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--amber)', marginTop: '3px' },
  skuBadge: { fontFamily: "'Space Grotesk', monospace", fontSize: '0.78rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '4px', padding: '2px 7px', color: 'var(--muted)' },
  catBadge: { fontSize: '0.75rem', background: 'rgba(124,106,247,0.1)', border: '1px solid rgba(124,106,247,0.25)', borderRadius: '20px', padding: '3px 9px', color: 'var(--accent2)', whiteSpace: 'nowrap' },
  stockNum: { fontSize: '1rem', fontWeight: '700' },
  stockUnit: { fontSize: '0.75rem', color: 'var(--muted)' },
  rackBadge: { fontFamily: "'Space Grotesk', monospace", fontSize: '0.78rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '4px', padding: '2px 7px', color: 'var(--muted)' },
  actions: { display: 'flex', gap: '6px' },
  actionBtn: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '6px', padding: '7px', color: 'var(--muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.15s' },
  empty: { textAlign: 'center', padding: '48px', color: 'var(--muted)', fontSize: '0.88rem' },
  toast: { position: 'fixed', top: '20px', right: '20px', zIndex: 200, border: '1px solid', borderRadius: 'var(--radius-sm)', padding: '12px 20px', fontWeight: '600', fontSize: '0.88rem', backdropFilter: 'blur(8px)' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' },
  confirmBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '32px', maxWidth: '360px', width: '100%', textAlign: 'center', boxShadow: 'var(--shadow)' },
  confirmIcon: { width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  confirmTitle: { fontSize: '1.1rem', fontWeight: '700', marginBottom: '8px' },
  confirmText: { fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 },
  confirmActions: { display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'center' },
  cancelBtn: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 20px', color: 'var(--muted)', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer' },
  deleteBtn: { background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.35)', borderRadius: 'var(--radius-sm)', padding: '10px 20px', color: 'var(--red)', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer' },
};
