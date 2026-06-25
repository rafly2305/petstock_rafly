// src/pages/Dashboard.jsx
import { useMemo, useState, useEffect } from 'react';
import { productsDB, transactionsDB } from '../utils/db';
import { useAuth } from '../context/AuthContext';
import { Package, TrendingUp, TrendingDown, AlertTriangle, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, subDays } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default function Dashboard() {
  const { user } = useAuth();
  const [, refresh] = useState(0);

  const products = productsDB.getAll();
  const allTx = transactionsDB.getAll();
  const todayTx = transactionsDB.getToday();

  const stats = useMemo(() => {
    const lowStock = products.filter(p => p.stock <= p.minStock);
    const todayIn = todayTx.filter(t => t.type === 'masuk').reduce((a, b) => a + b.qty, 0);
    const todayOut = todayTx.filter(t => t.type === 'keluar').reduce((a, b) => a + b.qty, 0);
    const totalValue = products.reduce((a, b) => a + b.price * b.stock, 0);
    return { totalProducts: products.length, lowStock, todayIn, todayOut, totalValue };
  }, [products, todayTx]);

  // Chart: 7 hari terakhir
  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const day = subDays(new Date(), 6 - i);
      const dateStr = format(day, 'yyyy-MM-dd');
      const txDay = allTx.filter(t => t.createdAt.startsWith(dateStr));
      return {
        day: format(day, 'EEE', { locale: idLocale }),
        masuk: txDay.filter(t => t.type === 'masuk').reduce((a, b) => a + b.qty, 0),
        keluar: txDay.filter(t => t.type === 'keluar').reduce((a, b) => a + b.qty, 0),
      };
    });
  }, [allTx]);

  return (
    <div>
      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Dashboard</h1>
          <p style={s.pageSubtitle}>Selamat datang, {user?.name} — {format(new Date(), 'EEEE, d MMMM yyyy', { locale: idLocale })}</p>
        </div>
        <button style={s.refreshBtn} onClick={() => refresh(n => n + 1)}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div style={s.statsGrid}>
        <StatCard icon={<Package size={22} />} label="Total Produk" value={stats.totalProducts} color="#4f8ef7" sub="jenis produk" />
        <StatCard icon={<TrendingUp size={22} />} label="Barang Masuk Hari Ini" value={stats.todayIn} color="#34d399" sub="unit masuk" />
        <StatCard icon={<TrendingDown size={22} />} label="Barang Keluar Hari Ini" value={stats.todayOut} color="#f87171" sub="unit keluar" />
        <StatCard icon={<AlertTriangle size={22} />} label="Stok Menipis" value={stats.lowStock.length} color="#fbbf24" sub="produk perlu restok" alert />
      </div>

      {/* Charts + Low stock */}
      <div style={s.row2}>
        {/* Bar chart */}
        <div style={s.chartCard}>
          <h2 style={s.cardTitle}>Aktivitas 7 Hari Terakhir</h2>
          <p style={s.cardSub}>Perbandingan barang masuk dan keluar</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barGap={4}>
              <XAxis dataKey="day" tick={{ fill: '#8891ab', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8891ab', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1e2436', border: '1px solid #2a3050', borderRadius: '8px', color: '#e8eaf0', fontSize: '13px' }}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              />
              <Bar dataKey="masuk" name="Masuk" fill="#34d399" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="keluar" name="Keluar" fill="#f87171" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Low stock alert */}
        <div style={s.alertCard}>
          <div style={s.alertHeader}>
            <AlertTriangle size={18} color="#fbbf24" />
            <h2 style={s.cardTitle}>Peringatan Stok Menipis</h2>
          </div>
          {stats.lowStock.length === 0 ? (
            <div style={s.emptyAlert}>
              <span style={{ fontSize: '2rem' }}>✅</span>
              <p>Semua stok dalam kondisi aman</p>
            </div>
          ) : (
            <div style={s.alertList}>
              {stats.lowStock.map(p => (
                <div key={p.id} style={s.alertItem}>
                  <div>
                    <div style={s.alertName}>{p.name}</div>
                    <div style={s.alertSku}>{p.sku} · {p.rack}</div>
                  </div>
                  <div style={s.stockBadge}>
                    <span style={{ ...s.badge, background: p.stock === 0 ? 'rgba(248,113,113,0.15)' : 'rgba(251,191,36,0.12)', color: p.stock === 0 ? '#f87171' : '#fbbf24', border: `1px solid ${p.stock === 0 ? 'rgba(248,113,113,0.3)' : 'rgba(251,191,36,0.25)'}` }}>
                      {p.stock === 0 ? 'HABIS' : `${p.stock} unit`}
                    </span>
                    <div style={s.minNote}>Min: {p.minStock}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div style={s.recentCard}>
        <h2 style={s.cardTitle}>Transaksi Terbaru</h2>
        <div style={s.txTable}>
          <div style={s.txHeader}>
            <span>Produk</span><span>Tipe</span><span>Qty</span><span>Waktu</span>
          </div>
          {allTx.slice(0, 8).map(tx => (
            <div key={tx.id} style={s.txRow}>
              <div>
                <div style={s.txName}>{tx.productName}</div>
                <div style={s.txSku}>{tx.sku}</div>
              </div>
              <span style={{ ...s.typeBadge, background: tx.type === 'masuk' ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', color: tx.type === 'masuk' ? '#34d399' : '#f87171', border: `1px solid ${tx.type === 'masuk' ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)'}` }}>
                {tx.type === 'masuk' ? '▲ Masuk' : '▼ Keluar'}
              </span>
              <span style={s.txQty}>{tx.qty} unit</span>
              <span style={s.txTime}>{format(new Date(tx.createdAt), 'dd/MM HH:mm')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, sub, alert }) {
  return (
    <div style={{ ...s.statCard, borderColor: alert && value > 0 ? 'rgba(251,191,36,0.3)' : 'var(--border)' }}>
      <div style={{ ...s.statIcon, background: `${color}18`, border: `1px solid ${color}30`, color }}>
        {icon}
      </div>
      <div>
        <div style={s.statValue}>{value.toLocaleString('id-ID')}</div>
        <div style={s.statLabel}>{label}</div>
        <div style={s.statSub}>{sub}</div>
      </div>
    </div>
  );
}

const s = {
  pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '700', letterSpacing: '-0.5px' },
  pageSubtitle: { color: 'var(--muted)', fontSize: '0.85rem', marginTop: '4px' },
  refreshBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 14px', color: 'var(--muted)', fontSize: '0.83rem', cursor: 'pointer' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '14px', marginBottom: '20px' },
  statCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', display: 'flex', gap: '16px', alignItems: 'flex-start' },
  statIcon: { width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '1.8rem', fontWeight: '700', lineHeight: 1, letterSpacing: '-1px' },
  statLabel: { fontSize: '0.82rem', fontWeight: '600', color: 'var(--muted)', marginTop: '4px' },
  statSub: { fontSize: '0.75rem', color: 'var(--muted)', opacity: 0.6, marginTop: '2px' },
  row2: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '14px', marginBottom: '20px' },
  chartCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px' },
  alertCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', overflow: 'hidden' },
  alertHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' },
  cardTitle: { fontSize: '0.95rem', fontWeight: '700' },
  cardSub: { fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '16px', marginTop: '2px' },
  emptyAlert: { textAlign: 'center', padding: '32px 0', color: 'var(--muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', fontSize: '0.85rem' },
  alertList: { display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' },
  alertItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--surface2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' },
  alertName: { fontSize: '0.83rem', fontWeight: '600' },
  alertSku: { fontSize: '0.73rem', color: 'var(--muted)', marginTop: '2px' },
  stockBadge: { textAlign: 'right' },
  badge: { fontSize: '0.73rem', fontWeight: '700', padding: '3px 8px', borderRadius: '20px', display: 'inline-block' },
  minNote: { fontSize: '0.68rem', color: 'var(--muted)', marginTop: '3px' },
  recentCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px' },
  txTable: { marginTop: '14px' },
  txHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '12px', padding: '8px 12px', fontSize: '0.73rem', color: 'var(--muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', marginBottom: '4px' },
  txRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '12px', padding: '10px 12px', alignItems: 'center', borderBottom: '1px solid rgba(42,48,80,0.5)', fontSize: '0.85rem' },
  txName: { fontWeight: '600', fontSize: '0.85rem' },
  txSku: { fontSize: '0.73rem', color: 'var(--muted)' },
  typeBadge: { fontSize: '0.72rem', fontWeight: '700', padding: '3px 9px', borderRadius: '20px', textAlign: 'center', whiteSpace: 'nowrap' },
  txQty: { color: 'var(--text)', fontWeight: '600' },
  txTime: { color: 'var(--muted)', fontSize: '0.78rem' },
};
