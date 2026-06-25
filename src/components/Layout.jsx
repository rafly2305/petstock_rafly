// src/components/Layout.jsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Bell } from 'lucide-react';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={s.root}>
      {/* Sidebar desktop: always visible; mobile: drawer */}
      <div style={s.sidebarWrap}>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>

      <div style={s.main}>
        {/* Mobile topbar */}
        <header style={s.mobileBar}>
          <button style={s.menuBtn} onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <span style={s.mobileTitle}>PawStock</span>
          <Bell size={20} color="var(--muted)" />
        </header>

        <div style={s.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

const s = {
  root: { display: 'flex', minHeight: '100vh' },
  sidebarWrap: { flexShrink: 0 },
  main: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' },
  mobileBar: {
    display: 'none',
    alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 18px', borderBottom: '1px solid var(--border)',
    background: 'var(--surface)', position: 'sticky', top: 0, zIndex: 30,
  },
  menuBtn: { background: 'none', border: 'none', color: 'var(--text)', display: 'flex', padding: '4px', cursor: 'pointer' },
  mobileTitle: { fontWeight: '700', fontSize: '1rem' },
  content: { flex: 1, padding: '28px 24px', overflowY: 'auto' },
};

// Inject responsive CSS
const style = document.createElement('style');
style.textContent = `
  @media (max-width: 768px) {
    [data-sidebar] { position: fixed !important; left: 0; top: 0; z-index: 50; transform: translateX(-100%); }
    [data-sidebar-open] { transform: translateX(0) !important; }
    [data-overlay] { display: block !important; }
    [data-mobile-bar] { display: flex !important; }
    [data-content] { padding: 16px !important; }
  }
  @media (max-width: 768px) {
    header[class] { display: flex !important; }
  }
`;
document.head.appendChild(style);
