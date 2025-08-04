const db = require('../config/db');

const SlaPolicy = {
  getAll: async () => {
    const [rows] = await db.query('SELECT * FROM sla_policies ORDER BY sla_id DESC');
    return rows;
  },
  create: async (policy) => {
    const { policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active } = policy;
    const [result] = await db.query(
      'INSERT INTO sla_policies (policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active]
    );
    return result.insertId;
  },
  update: async (id, policy) => {
    const { policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active } = policy;
    await db.query(
      'UPDATE sla_policies SET policy_name=?, customer_type=?, priority=?, response_time_hours=?, resolution_time_hours=?, is_active=? WHERE sla_id=?',
      [policy_name, customer_type, priority, response_time_hours, resolution_time_hours, is_active, id]
    );
  },
  delete: async (id) => {
    await db.query('DELETE FROM sla_policies WHERE sla_id=?', [id]);
  }
};

module.exports = SlaPolicy;