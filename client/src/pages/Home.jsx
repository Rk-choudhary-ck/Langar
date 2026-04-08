import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Step = ({ n, icon, title, desc }) => (
  <div style={{ textAlign: 'center', flex: '1 1 200px' }}>
    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,107,0,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, margin: '0 auto 12px' }}>{icon}</div>
    <div style={{ color: '#FF8C35', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>STEP {n}</div>
    <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{title}</div>
    <div style={{ color: '#9B9BB0', fontSize: 13, lineHeight: 1.5 }}>{desc}</div>
  </div>
);

export default function Home() {
  const { isLoggedIn } = useAuth();

  const features = [
    { icon: '🛡️', title: 'Community verified',   desc: '2 nearby users must confirm every langar before it appears on the map.' },
    { icon: '🚩', title: 'Report fake langars',   desc: 'Anyone can report a fake langar. 2 reports removes it immediately.' },
    { icon: '📅', title: 'Up to 5 days ahead',    desc: 'Plan ahead — add langars for today or up to 5 days in the future.' },
    { icon: '🗺️', title: 'Nearby 5 km',           desc: 'Find langars within 5 km of your current location instantly.' },
    { icon: '📱', title: 'Phone or Email login',  desc: 'Register with your mobile number or email — your choice.' },
    { icon: '⚖️', title: 'Fair limit',            desc: 'Each user can post up to 5 active langars at different places.' },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#1A1A2E 0%,#16213E 60%,#0F3460 100%)', padding: '80px 20px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, left: -80, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,107,0,.06)' }}/>
        <div style={{ position: 'absolute', bottom: -100, right: -60, width: 320, height: 320, borderRadius: '50%', background: 'rgba(244,168,0,.06)' }}/>
        <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🪷</div>
          <h1 style={{ color: '#fff', fontSize: 'clamp(28px,5vw,50px)', fontWeight: 800, lineHeight: 1.2, marginBottom: 10 }}>
            Guru ka Langar
          </h1>
          <p style={{ color: '#FF8C35', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>ਗੁਰੂ ਕਾ ਲੰਗਰ</p>
          <p style={{ color: '#A0A0C0', fontSize: 'clamp(14px,2.5vw,18px)', lineHeight: 1.7, marginBottom: 36 }}>
            Find free langar near you — verified by the community, for the community.
            In the true spirit of Sewa. 🙏
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/map" className="btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>🗺️ Find Nearby Langar</Link>
            {isLoggedIn
              ? <Link to="/add" className="btn-ghost" style={{ fontSize: 16, padding: '14px 32px', borderColor: '#FF8C35', color: '#FF8C35' }}>+ Add a Langar</Link>
              : <Link to="/register" className="btn-ghost" style={{ fontSize: 16, padding: '14px 32px', borderColor: '#FF8C35', color: '#FF8C35' }}>Register Free</Link>
            }
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ background: '#FF6B00', padding: '18px 20px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}>
          {[['Free','Always 100% free'],['5 km','Nearby radius'],['5 days','Plan ahead'],['2 confirms','Auto-verify']].map(([n, l]) => (
            <div key={l} style={{ textAlign: 'center', color: '#fff' }}>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{n}</div>
              <div style={{ fontSize: 11, opacity: .85 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features grid */}
      <div style={{ maxWidth: 1100, margin: '60px auto', padding: '0 20px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Why Guru ka Langar?</h2>
        <p style={{ textAlign: 'center', color: 'var(--text2)', marginBottom: 40 }}>Simple · Trusted · Community-powered</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: 20 }}>
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="card" style={{ padding: 24 }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How verification works */}
      <div style={{ background: '#1A1A2E', padding: '60px 20px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ color: '#fff', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Verification — No Admin Needed</h2>
          <p style={{ color: '#9B9BB0', marginBottom: 44 }}>The community keeps it honest</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
            <Step n="1" icon="📝" title="User submits" desc="Exact GPS location required" />
            <div style={{ color: '#FF6B00', fontSize: 22 }}>→</div>
            <Step n="2" icon="👥" title="2 users confirm" desc="Nearby people verify it's real" />
            <div style={{ color: '#FF6B00', fontSize: 22 }}>→</div>
            <Step n="3" icon="✅" title="Goes live" desc="Visible to everyone on map" />
          </div>
          <div style={{ marginTop: 32, padding: '14px 20px', background: 'rgba(220,38,38,.12)', border: '1px solid rgba(220,38,38,.25)', borderRadius: 12, display: 'inline-block' }}>
            <p style={{ color: '#FCA5A5', fontSize: 13 }}>
              🚩 <strong>2 reports</strong> = langar removed · <strong>3 strikes</strong> on your account = suspended
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>Know a Langar happening nearby?</h2>
        <p style={{ color: 'var(--text2)', marginBottom: 24 }}>Help the community. It takes 2 minutes to add one.</p>
        <Link to={isLoggedIn ? '/add' : '/register'} className="btn-primary" style={{ fontSize: 16, padding: '14px 36px' }}>
          🙏 Add a Langar
        </Link>
      </div>

      <footer style={{ background: '#1A1A2E', padding: '20px', textAlign: 'center' }}>
        <p style={{ color: '#5C5C7A', fontSize: 13 }}>
          Guru ka Langar — ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ 🙏
        </p>
      </footer>
    </div>
  );
}
