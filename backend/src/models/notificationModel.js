const db = require('../config/db');

const NotificationModel = {
  /**
   * Lists notifications for a specific employee, newest first.
   */
  async findByEmployee(employeeId) {
    const { rows } = await db.query(
      `SELECT notification_id, employee_id, request_id, message, is_read, created_at
       FROM notification
       WHERE employee_id = $1
       ORDER BY created_at DESC, notification_id DESC`,
      [employeeId]
    );
    return rows;
  },

  /**
   * Marks a single notification owned by the employee as read.
   */
  async markAsRead(notificationId, employeeId) {
    const { rows } = await db.query(
      `UPDATE notification
       SET is_read = TRUE
       WHERE notification_id = $1 AND employee_id = $2
       RETURNING notification_id, employee_id, request_id, message, is_read, created_at`,
      [notificationId, employeeId]
    );
    return rows[0] || null;
  },
};

module.exports = NotificationModel;
