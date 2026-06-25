// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, PawPrint, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400)); // simulasi network
    const result = login(form.username, form.password);
    setLoading(false);
    if (result.ok) navigate('/dashboard');
    else setError(result.message);
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Logo */}
        <div style={s.brand}>
          <div style={s.logoWrap}>
            <PawPrint size={28} color="#4f8ef7" />
          </div>
          <h1 style={s.title}>PawStock</h1>
          <p style={s.subtitle}>Sistem Manajemen Inventaris Pet Shop</p>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          {error && (
            <div style={s.errorBox}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div style={s.field}>
            <label style={s.label}>Username</label>
            <input
              style={s.input}
              type="text"
              placeholder="admin / staff"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Password</label>
            <div style={s.passWrap}>
              <input
                style={{ ...s.input, paddingRight: '44px' }}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="button" style={s.eyeBtn} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button style={{ ...s.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>

        <div style={s.hint}>
          <p style={s.hintText}>Demo: <strong>admin</strong> / admin123 &nbsp;|&nbsp; <strong>staff</strong> / staff123</p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '20px' },
  card: { width: '100%', maxWidth: '400px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '40px 36px', boxShadow: 'var(--shadow)' },
  brand: { textAlign: 'center', marginBottom: '32px' },
  logoWrap: { width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' },
  title: { fontSize: '1.7rem', fontWeight: '700', color: 'var(--text)', letterSpacing: '-0.5px' },
  subtitle: { fontSize: '0.82rem', color: 'var(--muted)', marginTop: '4px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column', gap: '7px' },
  label: { fontSize: '0.82rem', fontWeight: '600', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '11px 14px', color: 'var(--text)', fontSize: '0.95rem', outline: 'none', transition: 'border 0.2s', width: '100%' },
  passWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', display: 'flex', alignItems: 'center' },
  btn: { background: 'linear-gradient(135deg, #4f8ef7, #7c6af7)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '13px', color: '#fff', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', marginTop: '4px', letterSpacing: '0.3px', transition: 'opacity 0.2s' },
  errorBox: { display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', color: 'var(--red)', fontSize: '0.87rem' },
  hint: { marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)', textAlign: 'center' },
  hintText: { fontSize: '0.8rem', color: 'var(--muted)' },
};
