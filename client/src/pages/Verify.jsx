import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import LangarCard from '../components/LangarCard';

export default function Verify() {
  const [langars,    setLangars]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [geoError,   setGeoError]   = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        axios.get('/api/langars/pending', { params: { lat, lng } })
          .then(r => setLangars(r.data.langars))
          .catch(() => toast.error('Failed to load pending langars'))
          .finally(() => setLoading(false));
      },
      () => {
        setGeoError(true);
        axios.get('/api/langars/pending')
          .then(r => setLangars(r.data.langars))
          .catch(() => toast.error('Failed to load pending langars'))
          .finally(() => setLoading(false));
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const handleVerify = async (id, verdict) => {
    try {
      const r = await axios.post(`/api/langars/${id}/verify`, { verdict });
      const { confirms, reports, status } = r.data;

      if (verdict === 'confirm') toast.success(`✅ Confirmed! (${confirms}/2)`);
      else                       toast.success('🚩 Reported as fake');

      if (status === 'approved') toast.success('🎉 Langar is now live on the map!');
      if (status === 'rejected') toast('🚫 Langar removed. Poster received a strike.', { icon: '⚠️' });

      setLangars(prev =>
        prev.map(l => l.id === id
          ? { ...l, my_verdict: verdict, confirm_count: confirms, report_count: reports, status }
          : l
        )
      );
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to submit');
    }
  };

  const pending = langars.filter(l => l.status === 'pending');

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 16px 56px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Verify Langars</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 20, fontSize: 14 }}>
        Help the community by confirming real langars or reporting fake ones.
      </p>

      {/* Info banner */}
      <div style={{ background: '#1A1A2E', borderRadius: 14, padding: '18px 22px', marginBottom: 28, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 28 }}>🛡️</span>
        <div>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 6 }}>How it works</p>
          <p style={{ color: '#9B9BB0', fontSize: 13, lineHeight: 1.6 }}>
            ✅ <span style={{ color: '#6EE7B7' }}>2 confirmations</span> → Langar goes live on the map<br/>
            🚩 <span style={{ color: '#FCA5A5' }}>2 reports</span> → Langar removed + poster gets a strike<br/>
            ⚖️ <span style={{ color: '#FCD34D' }}>3 strikes</span> on a user's account → suspended
          </p>
        </div>
      </div>

      {geoError && (
        <div style={{ marginBottom: 16, padding: '10px 14px', background: '#FEF3C7', borderRadius: 8, fontSize: 13, color: '#92400E' }}>
          📍 Location not available — showing all pending langars.
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }}/>
          <p style={{ color: 'var(--text2)' }}>Finding nearby langars...</p>
        </div>
      )}

      {!loading && pending.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🙏</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>All caught up!</h3>
          <p style={{ color: 'var(--text2)' }}>No pending langars to verify right now.<br/>Check back later or add one yourself.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {pending.map(l => (
          <LangarCard key={l.id} langar={l} showVerify onVerify={handleVerify}/>
        ))}
      </div>
    </div>
  );
}
