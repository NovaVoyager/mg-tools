import { useEffect, useRef, useState } from 'react';
import { formatDate, parseDate } from './timestampUtils';

const twoDigits = number => String(number).padStart(2, '0');
const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
const timeFields = ['时', '分', '秒'];
const hours = Array.from({ length: 24 }, (_, i) => twoDigits(i));
const minutes = Array.from({ length: 60 }, (_, i) => twoDigits(i));

function monthText(year, month) {
  return String(year).padStart(4, '0') + '-' + twoDigits(month);
}

function CalendarPanel({ initial, zone, today, onApply, onClose }) {
  const [initialDate, initialTime] = initial.split(' ');
  const [date, setDate] = useState(initialDate);
  const [month, setMonth] = useState(initialDate.slice(0, -3));
  const [time, setTime] = useState(initialTime.split(':'));
  const grid = useRef(null);
  const [year, monthNumber] = month.split('-').map(Number);
  // Gregorian weekdays repeat every 400 years, including for years below 100.
  const cycleYear = 2000 + year % 400;
  const firstDay = new Date(Date.UTC(cycleYear, monthNumber - 1, 1)).getUTCDay();
  const offset = (firstDay + 6) % 7;
  const days = new Date(Date.UTC(cycleYear, monthNumber, 0)).getUTCDate();
  const candidate = date + ' ' + time.join(':');
  const valid = parseDate(candidate, zone) !== null;

  useEffect(() => {
    grid.current.querySelector('[aria-pressed="true"]')?.focus();
  }, []);

  function moveMonth(delta) {
    const next = new Date(Date.UTC(cycleYear, monthNumber - 1 + delta, 1));
    setMonth(monthText(year + next.getUTCFullYear() - cycleYear, next.getUTCMonth() + 1));
  }

  function moveFocus(event) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!Object.hasOwn(steps, event.key)) return;
    const buttons = Array.from(grid.current.querySelectorAll('button'));
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(days - 1, index + steps[event.key]))].focus();
  }

  return (
    <div className="datetime-popover" id="timestamp-picker" role="dialog" aria-label="选择日期和时间">
      <div className="month-nav">
        <button type="button" aria-label="上个月" disabled={year === 1 && monthNumber === 1} onClick={() => moveMonth(-1)}>‹</button>
        <input type="month" aria-label="选择年月" value={month} min="0001-01" max="275760-09" onChange={e => {
          if (e.target.value && e.target.validity.valid) setMonth(e.target.value);
        }} />
        <button type="button" aria-label="下个月" disabled={year === 275760 && monthNumber === 9} onClick={() => moveMonth(1)}>›</button>
      </div>
      <div className="month-grid" ref={grid} onKeyDown={moveFocus}>
        {weekdays.map(day => <small key={day} aria-hidden="true">{day}</small>)}
        {Array.from({ length: offset }, (_, i) => <span key={'blank' + i} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const day = month + '-' + twoDigits(i + 1);
          const selected = day === date;
          return <button key={day} type="button" aria-label={day} aria-current={day === today ? 'date' : undefined}
            aria-pressed={selected} tabIndex={selected || (!date.startsWith(month + '-') && i === 0) ? 0 : -1}
            onClick={() => setDate(day)}>{i + 1}</button>;
        })}
      </div>
      <div className="time-selectors">
        {timeFields.map((label, index) => (
          <label key={label}>{label}
            <select aria-label={label} value={time[index]} onChange={e => {
              const next = [...time];
              next[index] = e.target.value;
              setTime(next);
            }}>
              {(index === 0 ? hours : minutes).map(number => <option key={number}>{number}</option>)}
            </select>
          </label>
        ))}
      </div>
      {!valid && <p className="help error" role="status">所选日期时间在当前时区无效。</p>}
      <div className="picker-actions">
        <button type="button" onClick={onClose}>取消</button>
        <button type="button" className="copy" disabled={!valid} onClick={() => onApply(candidate)}>确定</button>
      </div>
    </div>
  );
}

export default function DateTimePicker({ ms, zone, onChange, children }) {
  const [initial, setInitial] = useState(null);
  const container = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!initial) return;
    function dismiss(event) {
      if (!container.current.contains(event.target)) setInitial(null);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [initial]);

  function close() {
    setInitial(null);
    trigger.current.focus();
  }

  function toggle() {
    if (initial) { close(); return; }
    const now = Date.now();
    const today = formatDate(now, zone);
    const current = formatDate(ms ?? now, zone);
    const selectable = /^\d{4,}-/.test(current) && !current.startsWith('0000-');
    setInitial({ value: selectable ? current : today, today: today.split(' ')[0] });
  }

  return (
    <div ref={container} onKeyDown={event => {
      if (initial && event.key === 'Escape') { event.stopPropagation(); close(); }
    }}>
      <button ref={trigger} type="button" className="calendar-trigger" title="选择日期和时间"
        aria-label="选择日期和时间" aria-haspopup="dialog" aria-expanded={Boolean(initial)}
        aria-controls={initial ? 'timestamp-picker' : undefined} onClick={toggle}>{children}</button>
      {initial && <CalendarPanel initial={initial.value} today={initial.today} zone={zone}
        onClose={close} onApply={value => { onChange(value); close(); }} />}
    </div>
  );
}
