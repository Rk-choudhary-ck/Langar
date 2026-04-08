import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', login_type: 'phone', email: '', phone: '',
  });

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (form.login_type === 'phone' && !/^[6-9]\d{9}$/.test(form.phone))
      return toast.error('Enter a valid 10-digit mobile number');
    if (form.login_type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return toast.error('Enter a valid email address');

    setLoading(true);
    try {
      await axios.post('/api/auth/register', {
        name:       form.name.trim(),
        login_type: form.login_type,
        email:      form.login_type === 'email' ? form.email : undefined,
        phone:      form.login_type === 'phone' ? form.phone : undefined,
      });
      toast.success('Account created! Please login now.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%', padding: '11px 14px', borderRadius: 10,
    border: '1.5px solid var(--border)', fontSize: 15, background: '#fff',
    color: 'var(--text1)', transition: 'border-color .2s',
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 44, marginBottom: 10 }}>🪷</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Create Account</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>Register to add and verify langars</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">Full Name *</label>
            <input className="input" placeholder="e.g. Harpreet Singh" value={form.name} onChange={set('name')} required />
          </div>

          {/* Login type toggle */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">Register with</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['phone', 'email'].map(t => (
                <button type="button" key={t} onClick={() => setForm(p => ({ ...p, login_type: t }))}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 10, fontSize: 14, fontWeight: 600,
                    border: `1.5px solid ${form.login_type === t ? 'var(--saffron)' : 'var(--border)'}`,
                    background: form.login_type === t ? 'rgba(255,107,0,.08)' : '#fff',
                    color: form.login_type === t ? 'var(--saffron)' : 'var(--text2)',
                    cursor: 'pointer', transition: 'all .15s',
                  }}>
                  {t === 'phone' ? '📱 Mobile Number' : '📧 Email Address'}
                </button>
              ))}
            </div>
          </div>

          {/* Phone field */}
          {form.login_type === 'phone' && (
            <div style={{ marginBottom: 20 }}>
              <label className="label">Mobile Number *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ padding: '11px 12px', background: 'var(--cream2)', borderRadius: 10, fontSize: 14, color: 'var(--text2)', border: '1.5px solid var(--border)', whiteSpace: 'nowrap' }}>
                  🇮🇳 +91
                </div>
                <input style={inp} type="tel" placeholder="9876543210" maxLength={10}
                  value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))} />
              </div>
            </div>
          )}

          {/* Email field */}
          {form.login_type === 'email' && (
            <div style={{ marginBottom: 20 }}>
              <label className="label">Email Address *</label>
              <input className="input" type="email" placeholder="you@example.com"
                value={form.email} onChange={set('email')} />
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: 14, fontSize: 16 }}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text2)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--saffron)', fontWeight: 700 }}>Login</Link>
        </p>
      </div>
    </div>
  );
}
