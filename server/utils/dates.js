/**
 * Return 00:00:00.000 UTC for the current day.
 * Due dates are stored as UTC midnight, so a task is overdue only after its due day ends.
 */
export const getStartOfTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

/**
 * Add days to a UTC date and return a new Date.
 */
export const addDaysUTC = (date, days) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};
