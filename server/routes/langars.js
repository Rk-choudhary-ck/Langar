const express = require('express');
const router  = express.Router();
const path    = require('path');
const multer  = require('multer');
const { queryOne, queryAll, execute, pool } = require('../db');
const authMiddleware = require('../middleware/auth');

// ── Multer config ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2,9)}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, /jpeg|jpg|png|webp/.test(file.mimetype)),
});

// ── Haversine distance (km) ────────────────────────────────
const haversine = (lat1, lng1, lat2, lng2) => {
  const R  = 6371;
  const dL = ((lat2 - lat1) * Math.PI) / 180;
  const dN = ((lng2 - lng1) * Math.PI) / 180;
  const a  = Math.sin(dL/2)**2 +
             Math.cos((lat1*Math.PI)/180)*Math.cos((lat2*Math.PI)/180)*Math.sin(dN/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

// ============================================================
// GET /api/langars          — approved, today→tomorrow (all)
// GET /api/langars?lat=&lng= — also adds distance_km field
// ============================================================
router.get('/', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const rows = await queryAll(
      `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.contact_phone, l.photo_url,
              l.status, l.confirm_count, l.report_count,
              u.name AS posted_by
       FROM langars l
       JOIN users u ON l.user_id = u.id
       WHERE l.status = 'approved'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 1 DAY)
       ORDER BY l.langar_date, l.time_start`
    );
    if (lat && lng) {
      rows.forEach(r => {
        r.distance_km = haversine(parseFloat(lat), parseFloat(lng), parseFloat(r.lat), parseFloat(r.lng));
      });
    }
    res.json({ langars: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// GET /api/langars/nearby?lat=&lng=&radius=5
// ============================================================
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const rows = await queryAll(
      `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.contact_phone, l.photo_url,
              l.status, l.confirm_count, l.report_count,
              u.name AS posted_by
       FROM langars l
       JOIN users u ON l.user_id = u.id
       WHERE l.status = 'approved'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 1 DAY)`
    );

    const maxKm = parseFloat(radius);
    const nearby = rows
      .map(r => ({
        ...r,
        distance_km: haversine(parseFloat(lat), parseFloat(lng), parseFloat(r.lat), parseFloat(r.lng)),
      }))
      .filter(r => r.distance_km <= maxKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    res.json({ langars: nearby });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// GET /api/langars/pending — pending langars for verification
// ============================================================
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const rows = await queryAll(
      `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.photo_url, l.status,
              l.confirm_count, l.report_count,
              u.name AS posted_by,
              v.verdict AS my_verdict
       FROM langars l
       JOIN users u ON l.user_id = u.id
       LEFT JOIN verifications v ON v.langar_id = l.id AND v.user_id = ?
       WHERE l.status = 'pending'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 5 DAY)
         AND l.user_id != ?
       ORDER BY l.created_at DESC
       LIMIT 30`,
      [req.user.id, req.user.id]
    );

    let result = rows;
    if (lat && lng) {
      result = rows.map(r => ({
        ...r,
        distance_km: haversine(parseFloat(lat), parseFloat(lng), parseFloat(r.lat), parseFloat(r.lng)),
      }));
    }
    res.json({ langars: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// GET /api/langars/my
// ============================================================
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT id, title, address, lat, lng, langar_date, time_start, time_end,
              status, confirm_count, report_count, photo_url, created_at
       FROM langars WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json({ langars: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// POST /api/langars — submit new langar
// Rules: max 5 active langars per user; date within next 5 days
// ============================================================
router.post('/', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    const {
      title, description, address, lat, lng,
      langar_date, time_start, time_end,
      organizer_name, contact_phone,
    } = req.body;

    // Basic validation
    if (!title || !address || !lat || !lng || !langar_date || !time_start || !time_end)
      return res.status(400).json({ error: 'title, address, location, date, and times are required' });

    // Date must be today → +5 days
    const inputDate = new Date(langar_date);
    inputDate.setHours(0, 0, 0, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const maxDate = new Date(today); maxDate.setDate(today.getDate() + 5);
    if (inputDate < today || inputDate > maxDate)
      return res.status(400).json({ error: 'Langar date must be within the next 5 days' });

    // Max 5 active (pending + approved) langars per user
    const countRow = await queryOne(
      `SELECT COUNT(*) AS cnt FROM langars
       WHERE user_id = ? AND status IN ('pending','approved') AND langar_date >= CURDATE()`,
      [req.user.id]
    );
    if (countRow.cnt >= 5)
      return res.status(400).json({ error: 'You can have at most 5 active langars at a time.' });

    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    await execute(
      `INSERT INTO langars
        (id, user_id, title, description, address, lat, lng,
         langar_date, time_start, time_end, organizer_name, contact_phone, photo_url, status)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, title, description || null, address,
       parseFloat(lat), parseFloat(lng),
       langar_date, time_start, time_end,
       organizer_name || null, contact_phone || null, photo_url]
    );

    res.status(201).json({
      success: true,
      message: 'Langar submitted! It will be visible after 2 nearby users confirm it.',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// POST /api/langars/:id/verify
// Body: { verdict: 'confirm' | 'report' }
// Logic:
//   confirm_count >= 2 → status = approved
//   report_count  >= 2 → status = rejected + poster gets strike
//                        3 strikes → account suspended
// ============================================================
router.post('/:id/verify', authMiddleware, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id }     = req.params;
    const { verdict } = req.body;

    if (!['confirm', 'report'].includes(verdict))
      return res.status(400).json({ error: 'verdict must be confirm or report' });

    await conn.beginTransaction();

    // Fetch langar
    const [langRows] = await conn.execute(
      'SELECT * FROM langars WHERE id = ?', [id]
    );
    const langar = langRows[0];
    if (!langar) {
      await conn.rollback();
      return res.status(404).json({ error: 'Langar not found' });
    }
    if (langar.status !== 'pending') {
      await conn.rollback();
      return res.status(400).json({ error: `Langar is already ${langar.status}` });
    }
    if (langar.user_id === req.user.id) {
      await conn.rollback();
      return res.status(403).json({ error: 'You cannot verify your own langar' });
    }

    // Upsert vote
    await conn.execute(
      `INSERT INTO verifications (id, langar_id, user_id, verdict)
       VALUES (UUID(), ?, ?, ?)
       ON DUPLICATE KEY UPDATE verdict = VALUES(verdict)`,
      [id, req.user.id, verdict]
    );

    // Recount
    const [[counts]] = await conn.execute(
      `SELECT
         SUM(verdict = 'confirm') AS confirms,
         SUM(verdict = 'report')  AS reports
       FROM verifications WHERE langar_id = ?`,
      [id]
    );
    const confirms = parseInt(counts.confirms || 0);
    const reports  = parseInt(counts.reports  || 0);

    await conn.execute(
      'UPDATE langars SET confirm_count = ?, report_count = ? WHERE id = ?',
      [confirms, reports, id]
    );

    let newStatus = 'pending';

    // Auto-approve
    if (confirms >= 2) {
      newStatus = 'approved';
      await conn.execute("UPDATE langars SET status = 'approved' WHERE id = ?", [id]);
    }

    // Auto-reject + strike system
    if (reports >= 2 && newStatus === 'pending') {
      newStatus = 'rejected';
      await conn.execute("UPDATE langars SET status = 'rejected' WHERE id = ?", [id]);

      // Add strike to poster
      await conn.execute(
        'UPDATE users SET fake_strike = fake_strike + 1 WHERE id = ?',
        [langar.user_id]
      );

      // 3 strikes → suspend account
      await conn.execute(
        `UPDATE users SET is_suspended = 1,
         suspend_reason = 'Suspended after 3 fake langar strikes'
         WHERE id = ? AND fake_strike >= 3`,
        [langar.user_id]
      );
    }

    await conn.commit();
    res.json({ success: true, verdict, confirms, reports, status: newStatus });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// ============================================================
// GET /api/langars/:id  — single langar details
// ============================================================
router.get('/:id', async (req, res) => {
  try {
    const row = await queryOne(
      `SELECT l.*, u.name AS posted_by
       FROM langars l JOIN users u ON l.user_id = u.id
       WHERE l.id = ?`,
      [req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ langar: row });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
