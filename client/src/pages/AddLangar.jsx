import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import toast from 'react-hot-toast';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function ClickPicker({ position, setPosition }) {
  useMapEvents({ click(e) { setPosition([e.latlng.lat, e.latlng.lng]); } });
  return position ? <Marker position={position}/> : null;
}

// Build next-5-days date options
const buildDateOptions = () => {
  const opts = [];
  const days = ['Today','Tomorrow'];
  for (let i = 0; i < 6; i++) {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + i);
    const iso   = d.toISOString().split('T')[0];
    const label = i < 2 ? days[i] : d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' });
    opts.push({ iso, label });
  }
  return opts;
};

export default function AddLangar() {
  const navigate  = useNavigate();
  const fileRef   = useRef();
  const dateOpts  = buildDateOptions();

  const [loading,     setLoading]     = useState(false);
  const [locating,    setLocating]    = useState(false);
  const [position,    setPosition]    = useState(null);
  const [previewUrl,  setPreviewUrl]  = useState(null);
  const [activeCount, setActiveCount] = useState(null); // how many user has now

  const [form, setForm] = useState({
    title: '', description: '', address: '',
    langar_date: dateOpts[0].iso,
    time_start: '06:00', time_end: '14:00',
    organizer_name: '', contact_phone: '',
  });

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  // Load user's active langar count
  useEffect(() => {
    axios.get('/api/langars/my')
      .then(r => setActiveCount(r.data.langars.filter(l => ['pending','approved'].includes(l.status)).length))
      .catch(() => {});
  }, []);

  const autoLocate = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setPosition([lat, lng]);
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const d = await r.json();
          setForm(p => ({ ...p, address: d.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}` }));
        } catch {
          setForm(p => ({ ...p, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` }));
        }
        setLocating(false);
      },
      () => { toast.error('Could not get your location'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be under 5MB'); return; }
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!position)           return toast.error('Please mark the location on the map or use auto-locate');
    if (!form.title.trim())  return toast.error('Title is required');
    if (!form.address.trim()) return toast.error('Address is required');
    if (activeCount >= 5)    return toast.error('You already have 5 active langars. Wait for some to expire or be rejected.');

    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      data.append('lat', position[0]);
      data.append('lng', position[1]);
      if (fileRef.current?.files[0]) data.append('photo', fileRef.current.files[0]);

      await axios.post('/api/langars', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Langar submitted! 🙏 Waiting for 2 confirmations.');
      navigate('/my-langars');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const card = { padding: 22 };
  const label = { fontSize: 13, fontWeight: 600, color: 'var(--text1)', display: 'block', marginBottom: 6 };

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '24px 16px 56px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Add a Langar</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>
        Your langar will appear on the map after <strong>2 nearby users confirm it</strong>. 🙏
      </p>

      {/* Active langar count warning */}
      {activeCount !== null && (
        <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 10,
          background: activeCount >= 5 ? '#FEE2E2' : activeCount >= 4 ? '#FEF3C7' : '#D1FAE5',
          border: `1px solid ${activeCount >= 5 ? '#FCA5A5' : activeCount >= 4 ? '#FCD34D' : '#6EE7B7'}`,
          color: activeCount >= 5 ? '#991B1B' : activeCount >= 4 ? '#92400E' : '#065F46',
          fontSize: 13, fontWeight: 600,
        }}>
          {activeCount >= 5
            ? '🚫 You have reached the maximum of 5 active langars. You cannot add more until some expire or are rejected.'
            : `📊 You have ${activeCount}/5 active langars. You can add ${5 - activeCount} more.`
          }
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gap: 20 }}>

          {/* ── Basic Info ── */}
          <div className="card" style={card}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Basic Info</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={label}>Langar Name *</label>
                <input className="input" placeholder="e.g. Gurudwara Singh Sabha — Daily Langar"
                  value={form.title} onChange={set('title')} required/>
              </div>
              <div>
                <label style={label}>Description</label>
                <textarea className="input" style={{ height: 80, resize: 'vertical' }}
                  placeholder="What's being served? Any special occasion?"
                  value={form.description} onChange={set('description')}/>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={label}>Organizer / Gurudwara Name</label>
                  <input className="input" placeholder="Optional" value={form.organizer_name} onChange={set('organizer_name')}/>
                </div>
                <div>
                  <label style={label}>Contact Number</label>
                  <input className="input" type="tel" placeholder="Optional" maxLength={10} value={form.contact_phone} onChange={set('contact_phone')}/>
                </div>
              </div>
            </div>
          </div>

          {/* ── Date & Time ── */}
          <div className="card" style={card}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Date & Time</h3>

            {/* Date chips */}
            <div style={{ marginBottom: 16 }}>
              <label style={label}>Date * (next 5 days)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {dateOpts.map(({ iso, label: lbl }) => (
                  <button type="button" key={iso}
                    onClick={() => setForm(p => ({ ...p, langar_date: iso }))}
                    style={{
                      padding: '7px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
                      border: `1.5px solid ${form.langar_date === iso ? 'var(--saffron)' : 'var(--border)'}`,
                      background: form.langar_date === iso ? 'rgba(255,107,0,.1)' : '#fff',
                      color: form.langar_date === iso ? 'var(--saffron)' : 'var(--text2)',
                      cursor: 'pointer', transition: 'all .15s',
                    }}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={label}>Start Time *</label>
                <input className="input" type="time" value={form.time_start} onChange={set('time_start')} required/>
              </div>
              <div>
                <label style={label}>End Time *</label>
                <input className="input" type="time" value={form.time_end} onChange={set('time_end')} required/>
              </div>
            </div>
          </div>

          {/* ── Location ── */}
          <div className="card" style={card}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Location *</h3>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
              Click on the map to pin the exact location, or use auto-detect.
            </p>
            <button type="button" onClick={autoLocate} disabled={locating}
              style={{ marginBottom: 12, padding: '8px 18px', borderRadius: 8, background: '#1A1A2E', color: '#fff', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer' }}>
              {locating ? '📍 Detecting...' : '📍 Auto-detect my location'}
            </button>

            <div style={{ height: 300, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', marginBottom: 12 }}>
              <MapContainer center={[30.7333, 76.7794]} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                <ClickPicker position={position} setPosition={setPosition}/>
              </MapContainer>
            </div>

            {position && (
              <p style={{ fontSize: 12, color: 'var(--saffron)', fontWeight: 600, marginBottom: 10 }}>
                📍 Pinned: {parseFloat(position[0]).toFixed(5)}, {parseFloat(position[1]).toFixed(5)}
              </p>
            )}

            <div>
              <label style={label}>Full Address *</label>
              <textarea className="input" style={{ height: 72, resize: 'vertical' }}
                placeholder="Street, locality, city, landmark"
                value={form.address} onChange={set('address')} required/>
            </div>
          </div>

          {/* ── Photo ── */}
          <div className="card" style={card}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Photo</h3>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 12 }}>A photo helps others verify the langar is real.</p>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto}/>
            <button type="button" onClick={() => fileRef.current.click()}
              style={{ padding: '10px 20px', borderRadius: 10, border: '1.5px dashed var(--border)', background: 'var(--cream)', color: 'var(--text2)', fontSize: 14, cursor: 'pointer', width: '100%' }}>
              📷 Upload Photo (max 5MB)
            </button>
            {previewUrl && (
              <img src={previewUrl} alt="Preview"
                style={{ marginTop: 12, width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 10 }}/>
            )}
          </div>

          {/* Warning */}
          <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 12, padding: '14px 18px' }}>
            <p style={{ fontSize: 13, color: '#92400E', lineHeight: 1.6 }}>
              ⚠️ <strong>Important:</strong> Only add real, verifiable langars.
              If 2+ users report your langar as fake → it will be removed and you'll receive a <strong>strike</strong>.
              Three strikes will suspend your account.
            </p>
          </div>

          <button type="submit" className="btn-primary" disabled={loading || activeCount >= 5}
            style={{ padding: 16, fontSize: 16 }}>
            {loading ? 'Submitting...' : '🙏 Submit for Verification'}
          </button>
        </div>
      </form>
    </div>
  );
}
