import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  // redirect if already logged in
  useEffect(() => { if (isLoggedIn) navigate('/'); }, [isLoggedIn]);

  const [step,       setStep]       = useState('form');   // form | otp
  const [loginType,  setLoginType]  = useState('phone');  // phone | email
  const [identifier, setIdentifier] = useState('');       // phone number or email
  const [otp,        setOtp]        = useState('');
  const [loading,    setLoading]    = useState(false);
  const [countdown,  setCountdown]  = useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const t = setInterval(() => setCountdown(p => { if (p <= 1) { clearInterval(t); return 0; } return p - 1; }), 1000);
  };

  const validate = () => {
    if (loginType === 'phone' && !/^[6-9]\d{9}$/.test(identifier))
      return 'Enter a valid 10-digit mobile number';
    if (loginType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier))
      return 'Enter a valid email address';
    return null;
  };

  const sendOTP = async () => {
    const err = validate();
    if (err) return toast.error(err);
    setLoading(true);
    try {
      await axios.post('/api/auth/send-otp', {
        login_type: loginType,
        [loginType]: identifier,
      });
      toast.success(`OTP sent to your ${loginType === 'phone' ? 'mobile' : 'email'}!`);
      setStep('otp');
      setOtp('');
      startCountdown();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) return toast.error('Enter the 6-digit OTP');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/verify-otp', {
        login_type: loginType,
        [loginType]: identifier,
        otp,
      });
      login(res.data.token, res.data.user);
      toast.success(`Welcome, ${res.data.user.name}! 🙏`);
      navigate('/');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  const inpStyle = {
    width: '100%', padding: '11px 14px', borderRadius: 10,
    border: '1.5px solid var(--border)', fontSize: 15, background: '#fff',
    color: 'var(--text1)', transition: 'border-color .2s',
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: 36 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 44, marginBottom: 10 }}>🪷</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>
            {step === 'form' ? 'Login' : 'Enter OTP'}
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            {step === 'form'
              ? 'Login to add and verify langars'
              : `OTP sent to ${loginType === 'phone' ? '+91 ' : ''}${identifier}`}
          </p>
        </div>

        {/* ── STEP 1: choose type + enter identifier ── */}
        {step === 'form' && (
          <>
            {/* Toggle */}
            <div style={{ marginBottom: 16 }}>
              <label className="label">Login with</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                {['phone', 'email'].map(t => (
                  <button type="button" key={t}
                    onClick={() => { setLoginType(t); setIdentifier(''); }}
                    style={{
                      flex: 1, padding: '10px 0', borderRadius: 10, fontSize: 14, fontWeight: 600,
                      border: `1.5px solid ${loginType === t ? 'var(--saffron)' : 'var(--border)'}`,
                      background: loginType === t ? 'rgba(255,107,0,.08)' : '#fff',
                      color: loginType === t ? 'var(--saffron)' : 'var(--text2)',
                      cursor: 'pointer', transition: 'all .15s',
                    }}>
                    {t === 'phone' ? '📱 Mobile' : '📧 Email'}
                  </button>
                ))}
              </div>

              {/* Input */}
              {loginType === 'phone' ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ padding: '11px 12px', background: 'var(--cream2)', borderRadius: 10, fontSize: 14, color: 'var(--text2)', border: '1.5px solid var(--border)', whiteSpace: 'nowrap' }}>
                    🇮🇳 +91
                  </div>
                  <input style={inpStyle} type="tel" placeholder="9876543210" maxLength={10}
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={e => e.key === 'Enter' && sendOTP()} />
                </div>
              ) : (
                <input style={inpStyle} type="email" placeholder="you@example.com"
                  value={identifier} onChange={e => setIdentifier(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendOTP()} />
              )}
            </div>

            <button className="btn-primary" onClick={sendOTP} disabled={loading}
              style={{ width: '100%', padding: 14, fontSize: 16 }}>
              {loading ? 'Sending OTP...' : 'Send OTP →'}
            </button>

            <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text2)' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: 'var(--saffron)', fontWeight: 700 }}>Register</Link>
            </p>
          </>
        )}

        {/* ── STEP 2: enter OTP ── */}
        {step === 'otp' && (
          <>
            {/* OTP boxes */}
            <div style={{ marginBottom: 20 }}>
              <label className="label">6-Digit OTP</label>
              <input
                type="tel" maxLength={6} placeholder="• • • • • •"
                value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                onKeyDown={e => e.key === 'Enter' && verifyOTP()}
                style={{
                  ...inpStyle,
                  fontSize: 28, textAlign: 'center', letterSpacing: 12,
                  padding: '14px', border: '2px solid var(--saffron)',
                }}
                autoFocus
              />
            </div>

            <button className="btn-primary" onClick={verifyOTP} disabled={loading}
              style={{ width: '100%', padding: 14, fontSize: 16, marginBottom: 14 }}>
              {loading ? 'Verifying...' : '✅ Verify & Login'}
            </button>

            {/* Resend + back */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={() => { setStep('form'); setOtp(''); }}
                style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: 13, cursor: 'pointer' }}>
                ← Change {loginType}
              </button>
              {countdown > 0 ? (
                <span style={{ fontSize: 13, color: 'var(--text3)' }}>Resend in {countdown}s</span>
              ) : (
                <button onClick={sendOTP}
                  style={{ background: 'none', border: 'none', color: 'var(--saffron)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                  Resend OTP
                </button>
              )}
            </div>

            {/* Dev hint */}
            <div style={{ marginTop: 16, padding: '10px 14px', background: '#FEF3C7', borderRadius: 8, fontSize: 12, color: '#92400E' }}>
              💡 <strong>Dev mode:</strong> If no SMS/email provider is configured, check the server console for the OTP.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
