// src/pages/Transactions.jsx
import { useState, useMemo } from 'react';
import { transactionsDB } from '../utils/db';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Search, ArrowUpCircle, ArrowDownCircle, ClipboardList, Filter } from 'lucide-react';

export default function Transactions() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('semua');
  const [dateFilter, setDateFilter] = useState('');

  const allTx = transactionsDB.getAll();

  const filtered = useMemo(() => {
    return allTx.filter(tx => {
      const matchSearch = !search || tx.productName.toLowerCase().includes(search.toLowerCase()) || tx.sku.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'semua' || tx.type === typeFilter;
      const matchDate = !dateFilter || tx.createdAt.startsWith(dateFilter);
      return matchSearch && matchType && matchDate;
    });
  }, [allTx, search, typeFilter, dateFilter]);

  const totalIn = filtered.filter(t => t.type === 'masuk').reduce((a, b) => a + b.qty, 0);
  const totalOut = filtered.filter(t => t.type === 'keluar').reduce((a, b) => a + b.qty, 0);

  return (
    <div>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Riwayat Transaksi</h1>
          <p style={s.pageSubtitle}>{filtered.length} transaksi · Log otomatis setiap perubahan stok</p>
        </div>
      </div>

      {/* Summary */}
      <div style={s.summaryRow}>
        <div style={s.summaryCard}>
          <ArrowUpCircle size={20} color="#34d399" />
          <div>
            <div style={s.sumVal}>{totalIn.toLocaleString('id-ID')}</div>
            <div style={s.sumLabel}>Total Unit Masuk</div>
          </div>
        </div>
        <div style={s.summaryCard}>
          <ArrowDownCircle size={20} color="#f87171" />
          <div>
            <div style={s.sumVal}>{totalOut.toLocaleString('id-ID')}</div>
            <div style={s.sumLabel}>Total Unit Keluar</div>
          </div>
        </div>
        <div style={s.summaryCard}>
          <ClipboardList size={20} color="#4f8ef7" />
          <div>
            <div style={s.sumVal}>{filtered.length}</div>
            <div style={s.sumLabel}>Total Transaksi</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={s.filterBar}>
        <div style={s.searchWrap}>
          <Search size={15} color="var(--muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input style={s.searchInput} placeholder="Cari produk atau SKU..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={s.filterGroup}>
          {[['semua','Semua'],['masuk','Masuk'],['keluar','Keluar']].map(([v, l]) => (
            <button key={v} style={{ ...s.filterBtn, ...(typeFilter === v ? s.filterActive : {}) }} onClick={() => setTypeFilter(v)}>{l}</button>
          ))}
        </div>
        <input
          style={s.dateInput}
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
        />
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr style={s.thead}>
              <th style={s.th}>Waktu</th>
              <th style={s.th}>Produk</th>
              <th style={s.th}>SKU</th>
              <th style={s.th}>Tipe</th>
              <th style={s.th}>Jumlah</th>
              <th style={s.th}>Keterangan</th>
              <th style={s.th}>Oleh</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={s.empty}>Tidak ada transaksi yang cocok dengan filter ini.</td></tr>
            ) : filtered.map(tx => (
              <tr key={tx.id} style={s.tr}>
                <td style={s.td}>
                  <div style={s.dateMain}>{format(new Date(tx.createdAt), 'dd MMM yyyy', { locale: idLocale })}</div>
                  <div style={s.dateTime}>{format(new Date(tx.createdAt), 'HH:mm:ss')}</div>
                </td>
                <td style={{ ...s.td, fontWeight: '600', maxWidth: '180px' }}>{tx.productName}</td>
                <td style={s.td}><span style={s.skuBadge}>{tx.sku}</span></td>
                <td style={s.td}>
                  <span style={{ ...s.typeBadge, background: tx.type === 'masuk' ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', color: tx.type === 'masuk' ? '#34d399' : '#f87171', border: `1px solid ${tx.type === 'masuk' ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)'}` }}>
                    {tx.type === 'masuk' ? '▲ Masuk' : '▼ Keluar'}
                  </span>
                </td>
                <td style={{ ...s.td, fontWeight: '700', fontSize: '1rem', color: tx.type === 'masuk' ? '#34d399' : '#f87171' }}>
                  {tx.type === 'masuk' ? '+' : '-'}{tx.qty}
                </td>
                <td style={{ ...s.td, color: 'var(--muted)', fontSize: '0.82rem', maxWidth: '160px' }}>{tx.note || '—'}</td>
                <td style={s.td}>
                  <span style={s.userBadge}>{tx.user}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const s = {
  pageHeader: { marginBottom: '20px' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '700', letterSpacing: '-0.5px' },
  pageSubtitle: { fontSize: '0.83rem', color: 'var(--muted)', marginTop: '4px' },
  summaryRow: { display: 'flex', gap: '12px', marginBottom: '18px', flexWrap: 'wrap' },
  summaryCard: { flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 18px' },
  sumVal: { fontSize: '1.4rem', fontWeight: '700' },
  sumLabel: { fontSize: '0.75rem', color: 'var(--muted)', marginTop: '2px' },
  filterBar: { display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap', alignItems: 'center' },
  searchWrap: { position: 'relative', flex: 1, minWidth: '200px' },
  searchInput: { width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '9px 14px 9px 36px', color: 'var(--text)', fontSize: '0.88rem', outline: 'none' },
  filterGroup: { display: 'flex', gap: '6px' },
  filterBtn: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '6px 14px', fontSize: '0.78rem', color: 'var(--muted)', cursor: 'pointer' },
  filterActive: { background: 'rgba(79,142,247,0.12)', borderColor: 'rgba(79,142,247,0.35)', color: 'var(--accent)' },
  dateInput: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', color: 'var(--muted)', fontSize: '0.82rem', outline: 'none' },
  tableWrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },
  thead: { borderBottom: '1px solid var(--border)' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '0.73rem', fontWeight: '700', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid rgba(42,48,80,0.5)' },
  td: { padding: '11px 16px', fontSize: '0.85rem', verticalAlign: 'middle' },
  dateMain: { fontWeight: '600', fontSize: '0.83rem' },
  dateTime: { fontSize: '0.73rem', color: 'var(--muted)', marginTop: '2px' },
  skuBadge: { fontFamily: "'Space Grotesk', monospace", fontSize: '0.75rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '4px', padding: '2px 7px', color: 'var(--muted)' },
  typeBadge: { fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '20px', whiteSpace: 'nowrap' },
  userBadge: { fontSize: '0.75rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '4px', padding: '3px 8px', color: 'var(--muted)' },
  empty: { textAlign: 'center', padding: '48px', color: 'var(--muted)', fontSize: '0.88rem' },
};
