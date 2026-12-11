export const formats = [
  { value: 'standard', label: '标准日期时间' },
  { value: 'millis', label: '含毫秒' },
  { value: 'slash', label: '年/月/日' },
  { value: 'euro', label: '日/月/年' },
  { value: 'us', label: '月-日-年' },
  { value: 'cn', label: '中文日期' },
  { value: 'en', label: '英文日期' },
  { value: 'full', label: '英文日期（含星期）' },
];

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const maxDateMs = 8640000000000000;
const pad = (value, width = 2) => String(value).padStart(width, '0');

export function parseStamp(text, unit = 'auto') {
  const value = String(text).trim();
  if (!/^[+-]?\d+$/.test(value)) return null;

  let detectedUnit = unit;
  if (unit === 'auto') {
    const digits = value.replace(/^[+-]/, '').length;
    detectedUnit = digits <= 10 ? 's' : 'ms';
  }
  if (detectedUnit !== 's' && detectedUnit !== 'ms') return null;
  const ms = Number(value) * (detectedUnit === 's' ? 1000 : 1);
  if (!Number.isSafeInteger(ms) || Math.abs(ms) > maxDateMs) return null;
  return { ms, unit: detectedUnit };
}

function parseCalendar(text) {
  const iso = /^([+-]?\d{4,6})([-/])(\d{1,2})\2(\d{1,2})$/.exec(text);
  if (iso) return [Number(iso[1]), Number(iso[3]), Number(iso[4])];

  const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(text);
  const chinese = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/.exec(text);
  if (compact || chinese) return (compact || chinese).slice(1).map(Number);

  const numeric = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4})$/.exec(text);
  if (numeric) {
    const [, left, separator, right, year] = numeric;
    // Match the displayed DD/MM/YYYY and MM-DD-YYYY formats. Also accept
    // US-style slashes when the day in the second position is unambiguous.
    const dayFirst = separator === '/' && Number(right) <= 12;
    return dayFirst ? [+year, +right, +left] : [+year, +left, +right];
  }

  const english = /^(?:[a-z]+,\s*)?([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(text);
  if (!english) return null;
  const name = english[1].toLowerCase();
  const month = months.findIndex(m => [m.toLowerCase(), m.slice(0, 3).toLowerCase()].includes(name));
  return month < 0 ? null : [Number(english[3]), month + 1, Number(english[2])];
}

export function parseDate(text, zone = 'local') {
  const input = String(text).trim();
  // Keep the clock optional for date-only input. An explicit offset always
  // takes precedence over the selected display zone.
  const clock = /[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(?:\s*(Z|([+-])(\d{2}):?(\d{2})))?$/i.exec(input);
  const calendar = parseCalendar(clock ? input.slice(0, clock.index).trimEnd() : input);
  if (!calendar) return null;
  const [year, month, day] = calendar;
  const hour = Number(clock?.[1] || 0);
  const minute = Number(clock?.[2] || 0);
  const second = Number(clock?.[3] || 0);
  const ms = Number((clock?.[4] || '').slice(0, 3).padEnd(3, '0'));
  if (hour > 23 || minute > 59 || second > 59) return null;

  const local = zone === 'local' && !clock?.[5];
  const date = new Date(0);
  // FullYear preserves years 0000–0099 that the Date constructor remaps.
  if (local) {
    date.setHours(12, 0, 0, 0);
    date.setFullYear(year, month - 1, day);
    date.setHours(hour, minute, second, ms);
    if (date.getFullYear() !== year || date.getMonth() + 1 !== month ||
        date.getDate() !== day || date.getHours() !== hour || date.getMinutes() !== minute) return null;
    return date.getTime();
  }

  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second, ms);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return null;
  let offset = zone === 'cst' && !clock?.[5] ? 480 : 0;
  if (clock?.[6]) {
    const offsetHours = Number(clock[7]), offsetMinutes = Number(clock[8]);
    if (offsetHours > 23 || offsetMinutes > 59) return null;
    offset = (offsetHours * 60 + offsetMinutes) * (clock[6] === '-' ? -1 : 1);
  }
  const instant = date.getTime() - offset * 60000;
  return Math.abs(instant) <= maxDateMs ? instant : null;
}

export function formatDate(ms, zone = 'local', format = 'standard') {
  if (!Number.isFinite(ms)) return '';
  const date = new Date(ms + (zone === 'cst' ? 8 * 3600000 : 0));
  if (!Number.isFinite(date.getTime())) return '';
  const read = part => date[(zone === 'local' ? 'get' : 'getUTC') + part]();
  const rawYear = read('FullYear');
  const year = (rawYear < 0 ? '-' : '') + pad(Math.abs(rawYear), 4);
  const monthIndex = read('Month');
  const month = pad(monthIndex + 1);
  const day = pad(read('Date'));
  const time = [read('Hours'), read('Minutes'), read('Seconds')].map(n => pad(n)).join(':');
  const standard = year + '-' + month + '-' + day + ' ' + time;
  switch (format) {
    case 'millis': return standard + '.' + pad(read('Milliseconds'), 3);
    case 'slash': return [year, month, day].join('/') + ' ' + time;
    case 'euro': return [day, month, year].join('/') + ' ' + time;
    case 'us': return [month, day, year].join('-') + ' ' + time;
    case 'cn': return year + '年' + month + '月' + day + '日 ' + time;
    case 'en':
    case 'full': {
      const prefix = format === 'full' ? weekdays[read('Day')] + ', ' : '';
      return prefix + months[monthIndex] + ' ' + day + ', ' + year + ' ' + time;
    }
    default: return standard;
  }
}
