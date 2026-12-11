import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { formats, formatDate, parseDate, parseStamp } from './timestampUtils';
import timestampStyles from './TimestampStyles';
import DateTimePicker from './DateTimePicker';

const zones = { cst: '北京时间', utc: '协调世界时', local: '设备本地时间' };

const icons = {
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18m-13 5h3" /></>,
  binary: <><path d="M4 7h2v10M3 17h6" /><rect x="13" y="7" width="6" height="10" rx="3" /></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
  radio: <><circle cx="12" cy="12" r="1.5" /><path d="M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></>,
};

function Icon({ name }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function FieldHeader({ id, label, onFill }) {
  return (
    <div className="fieldhead">
      <label htmlFor={id}>{label}</label>
      <button type="button" className="nowbtn" onClick={onFill}><Icon name="clock" />填入当前时间</button>
    </div>
  );
}

function ClockFace({ time }) {
  const [hour, minute, second] = time.split(':').map(Number);
  return (
    <div className="dial" aria-hidden="true">
      <div className="ticks" />
      <div className="hand hour" style={{ transform: `rotate(${hour * 30 + minute / 2}deg)` }} />
      <div className="hand minute" style={{ transform: `rotate(${minute * 6 + second / 10}deg)` }} />
      <div className="pin" />
    </div>
  );
}

function StampToDate({ zone, initialTime, onCopy }) {
  const [value, setValue] = useState(() => String(initialTime / 1000));
  const [unit, setUnit] = useState('auto');
  const [format, setFormat] = useState('standard');
  const parsed = parseStamp(value, unit);
  const result = parsed ? formatDate(parsed.ms, zone, format) : '';
  const invalid = Boolean(value.trim() && !result);
  const boundary = result.lastIndexOf(' ');
  const timeText = result.slice(boundary + 1);
  let hint = '粘贴时间戳即可转换。';
  if (invalid) hint = '请输入有效的整数时间戳，并检查单位。';
  else if (parsed) {
    const unitName = parsed.unit === 's' ? '秒' : '毫秒';
    hint = unit === 'auto' ? `已识别为${unitName}级时间戳` : `按${unitName}转换`;
  }
  const weekday = result && new Intl.DateTimeFormat('zh-CN', {
    weekday: 'long', timeZone: { cst: 'Etc/GMT-8', utc: 'UTC' }[zone],
  }).format(parsed.ms);
  function fillCurrent() {
    const now = Date.now();
    setValue(String(unit === 's' ? Math.floor(now / 1000) : now));
  }

  return (
    <section className="converter" aria-labelledby="stamp-heading">
      <h2 id="stamp-heading"><span className="section-icon"><Icon name="calendar" /></span>时间戳转日期</h2>
      <div className="entry">
        <FieldHeader id="timestamp-value" label="输入时间戳" onFill={fillCurrent} />
        <div className="inputwrap">
          <input id="timestamp-value" className="textinput stampinput" value={value} onChange={e => setValue(e.target.value)} inputMode="numeric" placeholder="输入秒或毫秒时间戳" spellCheck={false} autoComplete="off" aria-invalid={invalid} aria-describedby="stamp-hint" />
          <select className="unit-select" aria-label="时间戳单位" value={unit} onChange={e => setUnit(e.target.value)}>
            <option value="auto">自动识别</option><option value="s">秒</option><option value="ms">毫秒</option>
          </select>
        </div>
        <p className={invalid ? 'help error' : 'help'} id="stamp-hint">{hint}</p>
      </div>
      <div className="answer">
        <div className="answerhead"><span>日期时间</span>
          <select aria-label="日期输出格式" value={format} onChange={e => setFormat(e.target.value)}>
            {formats.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={format === 'millis' ? 'readout precise' : 'readout'} aria-live="polite">
          <div>
            <div className="result-date">{result ? result.slice(0, boundary) : invalid ? '请检查输入' : '等待输入'}</div>
            <div className="result-time">{result ? timeText : '—'}</div>
          </div>
          {result && <ClockFace time={timeText} />}
        </div>
        <div className="result-foot">
          <span className="context">{zones[zone]}{weekday && ' · ' + weekday}</span>
          <button type="button" className="copy" disabled={!result} onClick={() => onCopy(result)}><Icon name="copy" />复制结果</button>
        </div>
      </div>
    </section>
  );
}

function DateToStamp({ zone, initialTime, onCopy }) {
  const [value, setValue] = useState(() => formatDate(initialTime, zone));
  const ms = parseDate(value, zone);
  const invalid = Boolean(value.trim() && ms === null);

  return (
    <section className="converter" aria-labelledby="date-heading">
      <h2 id="date-heading"><span className="section-icon"><Icon name="binary" /></span>日期转时间戳</h2>
      <div className="entry">
        <FieldHeader id="date-value" label="输入日期时间" onFill={() => setValue(formatDate(Date.now(), zone, 'millis'))} />
        <div className="inputwrap">
          <input id="date-value" className="textinput dateinput" value={value} onChange={e => setValue(e.target.value)} placeholder="YYYY-MM-DD HH:mm:ss" autoComplete="off" spellCheck={false} aria-invalid={invalid} aria-describedby="date-hint" />
          <DateTimePicker key={zone} ms={ms} zone={zone} onChange={setValue}>
            <Icon name="calendar" />
          </DateTimePicker>
        </div>
        <p className={invalid ? 'help error' : 'help'} id="date-hint">{invalid ? '请检查日期和时间，例如 2027-01-18 16:45:18。' : '支持短横线、斜杠或 ISO 8601 日期，可带毫秒。'}</p>
      </div>
      <div className="answer epochanswer">
        <div className="answerhead"><span>Unix 时间戳</span></div>
        <div aria-live="polite">
          {[['秒', ms === null ? null : Math.floor(ms / 1000)], ['毫秒', ms]].map(([label, number]) => (
            <div className="epochrow" key={label}>
              <div><small>{label}</small><strong>{number ?? '—'}</strong></div>
              <button type="button" className="copy-secondary" disabled={number === null} aria-label={`复制${label}级时间戳`} onClick={() => onCopy(String(number))}><Icon name="copy" />复制</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CurrentTime({ zone, onCopy }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="livepanel" aria-labelledby="current-heading">
      <div className="liveheading"><h2 id="current-heading"><Icon name="radio" />当前时间</h2><span><b />实时</span></div>
      <div className="livegrid">
        <div><small>{zones[zone]}</small><span className="livevalue">{formatDate(now, zone)}</span></div>
        {[['秒', Math.floor(now / 1000)], ['毫秒', now]].map(([label, number]) => (
          <div key={label}>
            <small>时间戳（{label}）</small>
            <button type="button" aria-label={`复制当前${label}级时间戳`} onClick={() => onCopy(String(number))}>{number}<Icon name="copy" /></button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function TimestampConverter() {
  const { theme } = useTheme();
  const [zone, setZone] = useState('cst');
  const [initialTime] = useState(() => Math.floor(Date.now() / 1000) * 1000);
  const [notice, setNotice] = useState('');
  const [manualCopy, setManualCopy] = useState('');
  const manualInput = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (manualCopy) { manualInput.current.focus(); manualInput.current.select(); }
  }, [manualCopy]);

  async function copy(value) {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setManualCopy('');
      setNotice('已复制');
      timer.current = setTimeout(() => setNotice(''), 1800);
    } catch {
      setNotice('');
      setManualCopy(value);
    }
  }

  return (
    <div className="timestamp-tool" data-theme={theme}>
      <style>{timestampStyles}</style>
      <header className="heading">
        <h1>时间戳转换</h1>
        <label className="zone"><Icon name="globe" />
          <select aria-label="转换时区" value={zone} onChange={e => setZone(e.target.value)}>
            <option value="cst">北京时间 · UTC+08:00</option>
            <option value="utc">协调世界时 · UTC</option>
            <option value="local">设备本地时区</option>
          </select>
        </label>
      </header>
      <div className="desk"><div className="columns">
        <StampToDate zone={zone} initialTime={initialTime} onCopy={copy} />
        <DateToStamp zone={zone} initialTime={initialTime} onCopy={copy} />
      </div></div>
      <CurrentTime zone={zone} onCopy={copy} />
      {manualCopy && <div className="manual-copy"><label htmlFor="manual-value">请复制已选中的结果</label><input id="manual-value" ref={manualInput} value={manualCopy} readOnly /><button type="button" onClick={() => setManualCopy('')}>关闭</button></div>}
      <div role="status" className="notice" hidden={!notice}>{notice}</div>
    </div>
  );
}
