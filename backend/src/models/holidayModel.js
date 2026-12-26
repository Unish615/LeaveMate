const db = require('../config/db');

const HolidayModel = {
  async findAll({ year } = {}) {
    const params = [];
    const filter = year ? 'WHERE EXTRACT(YEAR FROM holiday_date) = $1' : '';
    if (year) params.push(year);
    const { rows } = await db.query(
      `SELECT holiday_id, holiday_name,
              TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date,
              description, created_at
       FROM holiday ${filter}
       ORDER BY holiday_date ASC, holiday_name ASC`,
      params
    );
    return rows;
  },

  async create({ holiday_name, holiday_date, description = null }) {
    const { rows } = await db.query(
      `INSERT INTO holiday (holiday_name, holiday_date, description)
       VALUES ($1, $2, $3)
       RETURNING holiday_id, holiday_name,
                 TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date,
                 description, created_at`,
      [holiday_name, holiday_date, description]
    );
    return rows[0];
  },

  async update(holidayId, { holiday_name, holiday_date, description }) {
    const { rows } = await db.query(
      `UPDATE holiday
       SET holiday_name = COALESCE($1, holiday_name),
           holiday_date = COALESCE($2::date, holiday_date),
           description = CASE WHEN $3::boolean THEN $4 ELSE description END
       WHERE holiday_id = $5
       RETURNING holiday_id, holiday_name,
                 TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date,
                 description, created_at`,
      [holiday_name ?? null, holiday_date ?? null, description !== undefined, description ?? null, holidayId]
    );
    return rows[0] || null;
  },

  async delete(holidayId) {
    const { rowCount } = await db.query('DELETE FROM holiday WHERE holiday_id = $1', [holidayId]);
    return rowCount > 0;
  },
};

module.exports = HolidayModel;
