import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import LangarCard from '../components/LangarCard';

export default function MyLangars() {
  const [langars, setLangars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/langars/my')
      .then(r  => setLangars(r.data.langars))
      .catch(() => toast.error('Failed to load your langars'))
      .finally(() => setLoading(false));
  }, []);

  const approved = langars.filter(l => l.status === 'approved');
  const pending  = langars.filter(l => l.status === 'pending');
  const rejected = langars.filter(l => l.status === 'rejected');
  const active   = approved.length + pending.length;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 16px 56px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>My Langars</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>Track all your submissions</p>
        </div>
        <Link to="/add" className="btn-primary" style={{ fontSize: 14, padding: '10px 18px' }}>+ Add New</Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 28 }}>
        {[
          { count: active,         label: 'Active',   bg:'#DBEAFE', color:'#1E40AF' },
          { count: approved.length, label: 'Live',    bg:'#D1FAE5', color:'#065F46' },
          { count: pending.length,  label: 'Pending', bg:'#FEF3C7', color:'#92400E' },
          { count: rejected.length, label: 'Rejected',bg:'#FEE2E2', color:'#991B1B' },
        ].map(({ count, label, bg, color }) => (
          <div key={label} style={{ background: bg, borderRadius: 12, padding: '14px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 26, fontWeight: 800, color }}>{count}</div>
            <div style={{ fontSize: 11, color, fontWeight: 700 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Limit note */}
      <div style={{ marginBottom: 24, padding: '10px 14px', background: active >= 5 ? '#FEE2E2' : 'var(--cream2)', borderRadius: 10, fontSize: 13,
        color: active >= 5 ? '#991B1B' : 'var(--text2)', fontWeight: 600 }}>
        {active >= 5
          ? '🚫 Limit reached: 5/5 active langars. Cannot add more until some expire or are rejected.'
          : `📊 ${active}/5 active langars used. You can add ${5 - active} more.`
        }
      </div>

      {loading && <div style={{ textAlign:'center', padding:40 }}><div className="spinner" style={{ margin:'0 auto' }}/></div>}

      {!loading && langars.length === 0 && (
        <div style={{ textAlign:'center', padding:60 }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🪷</div>
          <h3 style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>No langars yet</h3>
          <p style={{ color:'var(--text2)', marginBottom:20 }}>Add your first langar to help the community</p>
          <Link to="/add" className="btn-primary">+ Add a Langar</Link>
        </div>
      )}

      {/* Pending */}
      {pending.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#92400E' }}>
            ⏳ Awaiting Verification ({pending.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {pending.map(l => (
              <div key={l.id}>
                <LangarCard langar={l}/>
                <div style={{ marginTop: 8, padding: '10px 14px', background: '#FFF8F0', borderRadius: 8, fontSize: 13, color: 'var(--text2)' }}>
                  💡 Needs <strong>{Math.max(0, 2 - (l.confirm_count || 0))} more confirmation(s)</strong> to go live.
                  Share the location with people nearby to confirm faster.
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Approved */}
      {approved.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#065F46' }}>
            ✅ Live on Map ({approved.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {approved.map(l => <LangarCard key={l.id} langar={l}/>)}
          </div>
        </section>
      )}

      {/* Rejected */}
      {rejected.length > 0 && (
        <section>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#991B1B' }}>
            ❌ Rejected ({rejected.length})
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
            These were removed after 2+ fake reports. Each rejection adds a strike to your account.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {rejected.map(l => <LangarCard key={l.id} langar={l}/>)}
          </div>
        </section>
      )}
    </div>
  );
}
