const cron    = require('node-cron');
const { execute } = require('../db');

// Midnight: delete expired langars
cron.schedule('1 0 * * *', async () => {
  try {
    const r = await execute('DELETE FROM langars WHERE langar_date < CURDATE()');
    console.log(`[CRON] Deleted ${r.affectedRows} expired langars`);
  } catch (e) { console.error('[CRON] delete expired:', e.message); }
});

// Every 6h: reject pending langars older than 12h (nobody confirmed)
cron.schedule('0 */6 * * *', async () => {
  try {
    const r = await execute(
      `UPDATE langars SET status = 'rejected'
       WHERE status = 'pending' AND created_at < DATE_SUB(NOW(), INTERVAL 12 HOUR)`
    );
    console.log(`[CRON] Rejected ${r.affectedRows} stale pending langars`);
  } catch (e) { console.error('[CRON] stale pending:', e.message); }
});

// Every 2h: clean old OTP attempt windows
cron.schedule('0 */2 * * *', async () => {
  try {
    await execute('DELETE FROM otp_attempts WHERE window_start < DATE_SUB(NOW(), INTERVAL 2 HOUR)');
  } catch (e) { console.error('[CRON] otp cleanup:', e.message); }
});

console.log('[CRON] Scheduled jobs started');
