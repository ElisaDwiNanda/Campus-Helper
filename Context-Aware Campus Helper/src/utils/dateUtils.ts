/**
 * Formats a Date object to YYYY-MM-DD string format without timezone issues
 * @param date - Date object to format
 * @returns String in YYYY-MM-DD format
 */
export const formatDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Gets today's date in YYYY-MM-DD format
 * @returns String in YYYY-MM-DD format
 */
export const getTodayString = (): string => {
  return formatDateString(new Date());
};

/**
 * Parses a date string (YYYY-MM-DD) to Date object
 * @param dateString - Date string in YYYY-MM-DD format
 * @returns Date object
 */
export const parseDateString = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};