const cron = require('node-cron');
const db = require('../config/db');

const checkSlaBreaches = async () => {
  console.log(`[${new Date().toISOString()}] Running SLA breach check job...`);
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Tìm và cập nhật các vi phạm về THỜI GIAN PHẢN HỒI
    // Điều kiện: Quá hạn phản hồi, chưa bị đánh dấu vi phạm, và chưa có phản hồi đầu tiên
    const [responseBreaches] = await connection.query(`
      UPDATE ticket_sla ts
      JOIN tickets t ON ts.ticket_id = t.ticket_id
      SET ts.is_response_breached = TRUE
      WHERE 
        ts.response_due < NOW() 
        AND ts.is_response_breached = FALSE 
        AND ts.first_response_at IS NULL
        AND t.closed_at IS NULL
    `);

    if (responseBreaches.affectedRows > 0) {
      console.log(`SLA: Marked ${responseBreaches.affectedRows} tickets as response-breached.`);
    }

    // Tìm và cập nhật các vi phạm về THỜI GIAN GIẢI QUYẾT
    // Điều kiện: Quá hạn giải quyết, chưa bị đánh dấu vi phạm, và ticket chưa được đóng
    const [resolutionBreaches] = await connection.query(`
      UPDATE ticket_sla ts
      JOIN tickets t ON ts.ticket_id = t.ticket_id
      SET ts.is_resolution_breached = TRUE
      WHERE 
        ts.resolution_due < NOW() 
        AND ts.is_resolution_breached = FALSE
        AND t.closed_at IS NULL
    `);

    if (resolutionBreaches.affectedRows > 0) {
      console.log(`SLA: Marked ${resolutionBreaches.affectedRows} tickets as resolution-breached.`);
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    console.error('Error during SLA breach check:', error);
  } finally {
    connection.release();
  }
};

// Lên lịch chạy tác vụ mỗi 5 phút
const startSlaCheckJob = () => {
  cron.schedule('*/5 * * * *', checkSlaBreaches);
  console.log('✅ SLA breach check job scheduled to run every 5 minutes.');
};

module.exports = { startSlaCheckJob };