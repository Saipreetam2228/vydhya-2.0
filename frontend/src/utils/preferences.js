// Small personal preferences, saved in this browser only (localStorage).
const ROWS_KEY = "vydhya_rows_per_page";
const TIME_KEY = "vydhya_time_format";

export const ROWS_OPTIONS = [5, 10, 20, 50];
export const DEFAULT_ROWS = 10;

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // private mode etc.
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    /* ignore: the preference just will not persist */
  }
}

export function getRowsPerPage() {
  const n = parseInt(read(ROWS_KEY), 10);
  return ROWS_OPTIONS.includes(n) ? n : DEFAULT_ROWS;
}
export function setRowsPerPage(n) {
  write(ROWS_KEY, n);
}

// "12h" (10:30 AM) or "24h" (10:30)
export function getTimeFormat() {
  return read(TIME_KEY) === "24h" ? "24h" : "12h";
}
export function setTimeFormat(format) {
  write(TIME_KEY, format === "24h" ? "24h" : "12h");
}
