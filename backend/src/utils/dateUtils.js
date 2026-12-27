const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a YYYY-MM-DD string into a UTC Date at midnight and validates calendar accuracy.
 */
function parseIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !ISO_DATE_REGEX.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Computes inclusive leave days between startDate and endDate (YYYY-MM-DD).
 * Returns null if dates are invalid or endDate precedes startDate.
 */
function calculateLeaveDays(startDateStr, endDateStr) {
  const start = parseIsoDate(startDateStr);
  const end = parseIsoDate(endDateStr);
  if (!start || !end || end < start) {
    return null;
  }
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((end - start) / msPerDay) + 1;
}

module.exports = {
  parseIsoDate,
  calculateLeaveDays,
};
