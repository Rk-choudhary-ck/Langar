import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const act = (p) => pathname === p;

  const navLink = (to, label) => (
    <Link key={to} to={to} style={{
      padding: '6px 13px', borderRadius: 8, fontSize: 14,
      fontWeight: act(to) ? 700 : 400,
      color:      act(to) ? '#FF6B00' : '#C8C8D8',
      background: act(to) ? 'rgba(255,107,0,.12)' : 'transparent',
      transition: 'all .15s',
    }}>{label}</Link>
  );

  return (
    <nav style={{
      background: 'linear-gradient(135deg,#1A1A2E,#16213E)',
      padding: '0 20px', position: 'sticky', top: 0, zIndex: 1000,
      boxShadow: '0 2px 20px rgba(0,0,0,.3)',
    }}>
      <div style={{ maxWidth:1100, margin:'0 auto', height:62, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:26 }}>🪷</span>
          <div>
            <div style={{ color:'#FF6B00', fontWeight:800, fontSize:16, lineHeight:1.1 }}>Guru ka Langar</div>
            <div style={{ color:'#9B9BB0', fontSize:11 }}>ਗੁਰੂ ਕਾ ਲੰਗਰ</div>
          </div>
        </Link>

        <div style={{ display:'flex', alignItems:'center', gap:4 }}>
          {navLink('/', 'Home')}
          {navLink('/map', '🗺️ Map')}
          {isLoggedIn && navLink('/add', '+ Add Langar')}
          {isLoggedIn && navLink('/verify', '✅ Verify')}
          {isLoggedIn && navLink('/my-langars', 'My Langars')}

          {isLoggedIn ? (
            <div style={{ display:'flex', alignItems:'center', gap:10, marginLeft:10 }}>
              <span style={{ color:'#9B9BB0', fontSize:13 }}>{user?.name}</span>
              <button onClick={() => { logout(); toast.success('Logged out'); navigate('/'); }}
                className="btn-ghost" style={{ padding:'6px 14px', fontSize:13 }}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display:'flex', gap:8, marginLeft:10 }}>
              <Link to="/register" className="btn-ghost" style={{ padding:'7px 14px', fontSize:13, borderColor:'#9B9BB0', color:'#C8C8D8' }}>Register</Link>
              <Link to="/login"    className="btn-primary" style={{ padding:'7px 16px', fontSize:13 }}>Login</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
