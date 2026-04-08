const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};
const fmtDate = (d) => {
  const date = new Date(d);
  const today = new Date(); today.setHours(0,0,0,0);
  const diff  = date - today;
  if (diff < 86400000)  return '📅 Today';
  if (diff < 172800000) return '📅 Tomorrow';
  return `📅 ${date.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}`;
};

export default function LangarCard({ langar, onVerify, showVerify = false }) {
  const statusMap = {
    pending:  { bg:'#FEF3C7', color:'#92400E', label:'⏳ Pending' },
    approved: { bg:'#D1FAE5', color:'#065F46', label:'✅ Active'  },
    rejected: { bg:'#FEE2E2', color:'#991B1B', label:'❌ Rejected'},
  };
  const s = statusMap[langar.status] || statusMap.pending;
  const myVote = langar.my_verdict;

  return (
    <div className="card" style={{ overflow:'hidden', transition:'transform .2s, box-shadow .2s' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(255,107,0,.13)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>

      {/* Photo */}
      {langar.photo_url && (
        <div style={{ height:150, overflow:'hidden' }}>
          <img src={langar.photo_url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
        </div>
      )}

      <div style={{ padding:16 }}>
        {/* Title + status */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8, gap:8 }}>
          <h3 style={{ fontSize:16, fontWeight:700, flex:1 }}>{langar.title}</h3>
          <span style={{ ...{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700, whiteSpace:'nowrap' }, background:s.bg, color:s.color }}>{s.label}</span>
        </div>

        {/* Date + time */}
        <div style={{ display:'flex', gap:14, marginBottom:6, flexWrap:'wrap' }}>
          <span style={{ fontSize:13, color:'#FF6B00', fontWeight:600 }}>{fmtDate(langar.langar_date)}</span>
          <span style={{ fontSize:13, color:'var(--text2)' }}>🕐 {fmt12(langar.time_start)} – {fmt12(langar.time_end)}</span>
        </div>

        {/* Address */}
        <p style={{ fontSize:13, color:'var(--text2)', marginBottom:6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          📍 {langar.address}
        </p>

        {/* Distance */}
        {langar.distance_km !== undefined && (
          <p style={{ fontSize:12, color:'#FF6B00', fontWeight:600, marginBottom:6 }}>
            📏 {langar.distance_km.toFixed(1)} km away
          </p>
        )}

        {/* Description */}
        {langar.description && (
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:8, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
            {langar.description}
          </p>
        )}

        {/* Organizer */}
        {langar.organizer_name && (
          <p style={{ fontSize:12, color:'var(--text3)' }}>
            🙏 {langar.organizer_name}
            {langar.contact_phone && ` · 📞 ${langar.contact_phone}`}
          </p>
        )}

        {/* Vote counts for pending */}
        {langar.status === 'pending' && (
          <div style={{ display:'flex', gap:16, marginTop:10, padding:'8px 12px', background:'#FFF8F0', borderRadius:8 }}>
            <span style={{ fontSize:12, color:'#065F46', fontWeight:700 }}>✅ {langar.confirm_count || 0} / 2 confirmed</span>
            <span style={{ fontSize:12, color:'#991B1B', fontWeight:700 }}>🚩 {langar.report_count || 0} reported</span>
          </div>
        )}

        {/* ── Verify actions (confirm / report) ── */}
        {showVerify && langar.status === 'pending' && onVerify && (
          <div style={{ marginTop:12 }}>
            {myVote ? (
              <div style={{ padding:'9px 14px', background:'#F3F4F6', borderRadius:8, textAlign:'center', fontSize:13, color:'var(--text2)' }}>
                You voted: <strong>{myVote === 'confirm' ? '✅ Confirmed' : '🚩 Reported'}</strong>
              </div>
            ) : (
              <div style={{ display:'flex', gap:8 }}>
                {/* Confirm */}
                <button
                  onClick={() => onVerify(langar.id, 'confirm')}
                  style={{
                    flex:1, padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                    background:'#D1FAE5', color:'#065F46', border:'1.5px solid #6EE7B7', cursor:'pointer',
                    transition:'all .15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background='#059669'; e.currentTarget.style.color='#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='#D1FAE5'; e.currentTarget.style.color='#065F46'; }}>
                  ✅ Real Langar
                </button>

                {/* Report */}
                <button
                  onClick={() => onVerify(langar.id, 'report')}
                  style={{
                    flex:1, padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                    background:'#FEE2E2', color:'#991B1B', border:'1.5px solid #FCA5A5', cursor:'pointer',
                    transition:'all .15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background='#DC2626'; e.currentTarget.style.color='#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='#FEE2E2'; e.currentTarget.style.color='#991B1B'; }}>
                  🚩 Report Fake
                </button>
              </div>
            )}
          </div>
        )}

        {/* Report button on approved langars too */}
        {showVerify && langar.status === 'approved' && onVerify && (
          <div style={{ marginTop:12 }}>
            {myVote === 'report' ? (
              <div style={{ padding:'9px 14px', background:'#FEF2F2', borderRadius:8, textAlign:'center', fontSize:12, color:'#991B1B', fontWeight:600 }}>
                🚩 You already reported this langar
              </div>
            ) : (
              <button
                onClick={() => onVerify(langar.id, 'report')}
                style={{
                  width:'100%', padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                  background:'#FEE2E2', color:'#991B1B', border:'1.5px solid #FCA5A5', cursor:'pointer',
                }}>
                🚩 Report this Langar as Fake
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
