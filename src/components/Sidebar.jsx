// src/components/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, ClipboardList, LogOut, PawPrint, X, ChevronRight } from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Produk' },
  { to: '/transactions', icon: ClipboardList, label: 'Riwayat Transaksi' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay mobile */}
      {open && <div style={s.overlay} onClick={onClose} />}

      <aside style={{ ...s.sidebar, transform: open ? 'translateX(0)' : undefined }}>
        {/* Header */}
        <div style={s.header}>
          <div style={s.logoRow}>
            <div style={s.logoIcon}><PawPrint size={20} color="#4f8ef7" /></div>
            <span style={s.logoText}>PawStock</span>
          </div>
          <button style={s.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        {/* User badge */}
        <div style={s.userBadge}>
          <div style={s.avatar}>{user?.name?.[0] || 'U'}</div>
          <div>
            <div style={s.userName}>{user?.name}</div>
            <div style={s.userRole}>{user?.role}</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={s.nav}>
          <div style={s.navLabel}>MENU UTAMA</div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              style={({ isActive }) => ({ ...s.navItem, ...(isActive ? s.navActive : {}) })}
            >
              <Icon size={18} />
              <span style={s.navLabel2}>{label}</span>
              <ChevronRight size={14} style={s.chevron} />
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={s.footer}>
          <button style={s.logoutBtn} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40, display: 'none', '@media(maxWidth:768px)': { display: 'block' } },
  sidebar: {
    width: '240px', minHeight: '100vh', background: 'var(--surface)',
    borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
    flexShrink: 0, position: 'sticky', top: 0, height: '100vh',
    transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 18px 16px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoIcon: { width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: '1.1rem', fontWeight: '700', letterSpacing: '-0.3px' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--muted)', display: 'none', padding: '4px' },
  userBadge: { display: 'flex', alignItems: 'center', gap: '10px', margin: '0 14px 20px', padding: '10px 12px', background: 'var(--surface2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#4f8ef7,#7c6af7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem', flexShrink: 0 },
  userName: { fontSize: '0.85rem', fontWeight: '600' },
  userRole: { fontSize: '0.75rem', color: 'var(--accent)', marginTop: '1px' },
  nav: { flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', gap: '2px' },
  navLabel: { fontSize: '0.68rem', fontWeight: '700', color: 'var(--muted)', letterSpacing: '1px', padding: '0 8px 8px', marginTop: '4px' },
  navLabel2: { flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '11px', padding: '10px 12px', borderRadius: 'var(--radius-sm)', color: 'var(--muted)', fontSize: '0.88rem', fontWeight: '500', transition: 'all 0.15s' },
  navActive: { background: 'rgba(79,142,247,0.12)', color: 'var(--accent)', border: '1px solid rgba(79,142,247,0.2)' },
  chevron: { opacity: 0.4 },
  footer: { padding: '14px', borderTop: '1px solid var(--border)' },
  logoutBtn: { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 'var(--radius-sm)', color: 'var(--red)', fontSize: '0.88rem', fontWeight: '600', cursor: 'pointer', justifyContent: 'center', transition: 'all 0.15s' },
};
