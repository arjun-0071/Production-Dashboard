/* ================================================================
   DATE PARSING UTILITIES
   ================================================================ */

const MONTH_NAMES_MAP = {
  january: 0, february: 1, march: 2, april: 3,
  may: 4, june: 5, july: 6, august: 7,
  september: 8, october: 9, november: 10, december: 11,
};

const DISPLAY_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function parseExcelDate(val, monthHint) {
  if (!val) return null;

  if (typeof val === 'number') {
    return new Date((val - 25569) * 86400000);
  }

  const str = String(val).trim();

  // "28-Apr-2026"
  const m1 = str.match(/^(\d{1,2})-([A-Za-z]+)-(\d{4})$/);
  if (m1) {
    const d = new Date(`${m1[2]} ${m1[1]}, ${m1[3]}`);
    if (!isNaN(d)) return d;
  }

  // "DD-MM-YYYY" or "MM-DD-YYYY" — use monthHint to disambiguate
  const m2 = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m2) {
    const a = parseInt(m2[1]);
    const b = parseInt(m2[2]);
    const year = parseInt(m2[3]);

    const hintMonth = monthHint
      ? MONTH_NAMES_MAP[String(monthHint).toLowerCase()]
      : undefined;

    if (hintMonth !== undefined) {
      if ((b - 1) === hintMonth) return new Date(year, b - 1, a);
      if ((a - 1) === hintMonth) return new Date(year, a - 1, b);
    }

    // Default: DD-MM-YYYY
    return new Date(year, b - 1, a);
  }

  const d = new Date(str);
  return isNaN(d) ? null : d;
}

export function formatDate(d) {
  if (!d) return '—';
  return `${d.getDate().toString().padStart(2, '0')}-${DISPLAY_MONTHS[d.getMonth()]}-${d.getFullYear()}`;
}

export function toISODate(d) {
  if (!d) return '';
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
}

export function dateKey(d) {
  return toISODate(d);
}

/* ================================================================
   NUMBER PARSING
   ================================================================ */

export function parseNum(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return val;
  const cleaned = String(val).replace(/,/g, '').trim();
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

export function formatQty(n) {
  if (n === 0) return '0';
  return n.toLocaleString('en-IN');
}

/* ================================================================
   DATA CLASSIFICATION
   ================================================================ */

export function getVarianceClass(variance, planned) {
  if (!planned || planned === 0) return '';
  const pct = Math.abs(variance) / planned * 100;
  if (pct <= 10) return 'variance-low';
  if (pct <= 25) return 'variance-medium';
  return 'variance-high';
}

export function getStatusClass(status) {
  if (!status) return 'not-updated';
  const s = status.toUpperCase();
  if (s === 'COMPLETED') return 'completed';
  if (s === 'RUNNING') return 'running';
  if (s === 'NOT UPDATED') return 'not-updated';
  if (s === 'COLLECTION') return 'collection';
  if (s.includes('COMPLETED') && s.includes('RUNNING')) return 'running';
  return 'not-updated';
}

export function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
