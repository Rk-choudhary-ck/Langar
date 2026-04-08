import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import toast from 'react-hot-toast';
import LangarCard from '../components/LangarCard';
import { useAuth } from '../context/AuthContext';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const langarIcon = new L.DivIcon({
  html: `<div style="background:#FF6B00;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);font-size:15px;">🪷</span></div>`,
  iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -36], className: '',
});
const meIcon = new L.DivIcon({
  html: `<div style="background:#1A1A2E;width:18px;height:18px;border-radius:50%;border:3px solid #FF6B00;box-shadow:0 2px 8px rgba(0,0,0,.3);"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9], className: '',
});

function FlyTo({ coords }) {
  const map = useMap();
  useEffect(() => { if (coords) map.flyTo(coords, 14, { duration: 1.5 }); }, [coords]);
  return null;
}

const DEFAULT_CENTER = [30.7333, 76.7794]; // Chandigarh

export default function MapView() {
  const { isLoggedIn } = useAuth();
  const [langars,      setLangars]      = useState([]);
  const [userCoords,   setUserCoords]   = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [locating,     setLocating]     = useState(false);
  const [radiusKm,     setRadiusKm]     = useState(5);
  const [dateFilter,   setDateFilter]   = useState('all');  // all | today | tomorrow
  const [selected,     setSelected]     = useState(null);

  // Load all approved langars on mount
  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const r = await axios.get('/api/langars');
      setLangars(r.data.langars);
    } catch { toast.error('Failed to load langars'); }
    finally  { setLoading(false); }
  };

  const fetchNearby = async (lat, lng) => {
    setLoading(true);
    try {
      const r = await axios.get('/api/langars/nearby', { params: { lat, lng, radius: radiusKm } });
      setLangars(r.data.langars);
    } catch { toast.error('Failed to load nearby langars'); }
    finally  { setLoading(false); }
  };

  const locateMe = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserCoords([lat, lng]);
        fetchNearby(lat, lng);
        setLocating(false);
      },
      () => { toast.error('Could not get your location'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Date filter
  const todayStr    = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const displayed   = langars.filter(l => {
    const d = (l.langar_date || '').split('T')[0];
    if (dateFilter === 'today')    return d === todayStr;
    if (dateFilter === 'tomorrow') return d === tomorrowStr;
    return true;
  });

  // Handle verify (report button on map sidebar)
  const handleVerify = async (id, verdict) => {
    if (!isLoggedIn) return toast.error('Login to verify langars');
    try {
      const r = await axios.post(`/api/langars/${id}/verify`, { verdict });
      toast.success(verdict === 'confirm' ? `✅ Confirmed (${r.data.confirms}/2)` : '🚩 Reported');
      if (r.data.status === 'approved') toast.success('🎉 Langar is now live!');
      if (r.data.status === 'rejected') toast('🚫 Langar removed after reports', { icon: '⚠️' });
      setLangars(prev => prev.map(l => l.id === id
        ? { ...l, my_verdict: verdict, confirm_count: r.data.confirms, report_count: r.data.reports, status: r.data.status }
        : l
      ));
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const fmt12 = (t) => { if (!t) return ''; const [h,m]=t.split(':'); const hr=parseInt(h); return `${hr>12?hr-12:hr||12}:${m} ${hr>=12?'PM':'AM'}`; };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 62px)', overflow: 'hidden' }}>

      {/* ── Sidebar ── */}
      <div style={{ width: 360, background: '#fff', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>

        {/* Controls */}
        <div style={{ padding: 14, borderBottom: '1px solid var(--border)', background: '#fff' }}>
          <button onClick={locateMe} disabled={locating} className="btn-primary"
            style={{ width: '100%', marginBottom: 12, padding: 10, fontSize: 14 }}>
            {locating ? '📍 Detecting...' : '📍 Find Near Me'}
          </button>

          {/* Radius */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginBottom: 4 }}>
              <span>Radius</span><strong style={{ color: 'var(--saffron)' }}>{radiusKm} km</strong>
            </div>
            <input type="range" min={1} max={20} value={radiusKm}
              onChange={e => setRadiusKm(Number(e.target.value))}
              style={{ width: '100%' }} />
          </div>

          {/* Date filter */}
          <div style={{ display: 'flex', gap: 6 }}>
            {['all','today','tomorrow'].map(f => (
              <button key={f} onClick={() => setDateFilter(f)}
                style={{ flex: 1, padding: '6px 0', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  border: 'none', cursor: 'pointer', transition: 'all .15s',
                  background: dateFilter === f ? '#FF6B00' : 'var(--cream2)',
                  color: dateFilter === f ? '#fff' : 'var(--text2)',
                }}>
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Results list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '10px 14px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{displayed.length} langar{displayed.length !== 1 ? 's' : ''}</span>
            {loading && <div className="spinner" style={{ width: 20, height: 20 }}/>}
          </div>

          {!loading && displayed.length === 0 && (
            <div style={{ padding: 32, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🙏</div>
              <p style={{ color: 'var(--text2)', fontSize: 14 }}>No langars found here.<br/>Be the first to add one!</p>
            </div>
          )}

          <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {displayed.map(l => (
              <div key={l.id} onClick={() => setSelected(l)}
                style={{ cursor: 'pointer', outline: selected?.id === l.id ? '2px solid #FF6B00' : 'none', borderRadius: 20 }}>
                <LangarCard langar={l} showVerify={isLoggedIn} onVerify={handleVerify} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Map ── */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {userCoords && <FlyTo coords={userCoords}/>}
          {userCoords && (
            <>
              <Marker position={userCoords} icon={meIcon}>
                <Popup><strong>You are here</strong></Popup>
              </Marker>
              <Circle center={userCoords} radius={radiusKm * 1000}
                pathOptions={{ color: '#FF6B00', fillColor: '#FF6B00', fillOpacity: 0.05, weight: 1.5 }}/>
            </>
          )}
          {displayed.map(l => (
            <Marker key={l.id} position={[parseFloat(l.lat), parseFloat(l.lng)]} icon={langarIcon}
              eventHandlers={{ click: () => setSelected(l) }}>
              <Popup maxWidth={260}>
                <div style={{ fontFamily: 'Mukta,sans-serif' }}>
                  <strong style={{ fontSize: 14 }}>{l.title}</strong><br/>
                  <span style={{ color: '#5C5C7A', fontSize: 13 }}>📍 {l.address}</span><br/>
                  <span style={{ color: '#FF6B00', fontSize: 13, fontWeight: 600 }}>
                    🕐 {fmt12(l.time_start)} – {fmt12(l.time_end)}
                  </span>
                  {l.distance_km !== undefined && (
                    <><br/><span style={{ fontSize: 12, color: '#9B9BB0' }}>{l.distance_km.toFixed(1)} km away</span></>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Count badge */}
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1000, background: '#fff', borderRadius: 12, padding: '10px 16px', boxShadow: '0 2px 16px rgba(0,0,0,.15)' }}>
          <div style={{ fontSize: 11, color: 'var(--text2)' }}>Active langars</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#FF6B00' }}>{displayed.length}</div>
        </div>
      </div>
    </div>
  );
}
