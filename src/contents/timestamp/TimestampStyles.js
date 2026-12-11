export default `
.timestamp-tool {
  --panel: #fff;
  --subtle: #f7f8fc;
  --input: #fcfcff;
  --line: #dce0e9;
  --text: #191a29;
  --muted: #586173;
  --accent: #5146bb;
  --tint: #efedff;
  --result: #f0effc;
  --ink: #453b9a;
  --green: #167559;
  --error: #a53739;
  --mono: Consolas, "SFMono-Regular", "Microsoft YaHei", monospace;
  position: relative;
  container: timestamp / inline-size;
  max-width: 1000px;
  margin-inline: auto;
  color-scheme: light;
  color: var(--text);
  font: 14px/1.5 Inter, "Segoe UI", "Microsoft YaHei", sans-serif;
}

.timestamp-tool[data-theme="dark"] {
  --panel: #191a22;
  --subtle: #13141a;
  --input: #101117;
  --line: #363744;
  --text: #f0f1fa;
  --muted: #b2b6c7;
  --accent: #bbb2ff;
  --tint: #302b4b;
  --result: #242238;
  --ink: #d6d0ff;
  --green: #73d6b0;
  --error: #ffaaa9;
  color-scheme: dark;
}

.timestamp-tool :is(button, input, select) {
  min-width: 0;
  font: inherit;
  color: inherit;
}

.timestamp-tool button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

.timestamp-tool button:disabled {
  opacity: .45;
  cursor: default;
}

.timestamp-tool :focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.timestamp-tool svg {
  width: 16px;
  height: 16px;
  flex: none;
}

.timestamp-tool :is(.heading, .fieldhead, .answerhead, .result-foot, .liveheading, .epochrow) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.timestamp-tool .heading { margin-bottom: 20px; }

.timestamp-tool .heading h1 {
  font-size: clamp(24px, 3.4cqw, 32px);
  font-weight: 650;
  letter-spacing: -.045em;
}

.timestamp-tool .zone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
  color: var(--muted);
}

.timestamp-tool select {
  max-width: 100%;
  padding: 4px 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
}

.timestamp-tool option { color: var(--text); background: var(--panel); }

.timestamp-tool :is(.desk, .livepanel) {
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
}

.timestamp-tool .columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.timestamp-tool .converter {
  display: grid;
  grid-template-rows: auto auto 1fr;
  align-content: start;
  min-width: 0;
  gap: 16px;
  padding: clamp(16px, 2.4cqw, 25px);
}

.timestamp-tool .converter + .converter { border-left: 1px solid var(--line); }

.timestamp-tool h2 {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 18px;
  font-weight: 600;
}

.timestamp-tool .section-icon {
  display: grid;
  place-items: center;
  width: 29px;
  height: 29px;
  color: var(--accent);
  border-radius: 8px;
  background: var(--tint);
}

.timestamp-tool .entry { min-width: 0; }
.timestamp-tool .fieldhead label, .timestamp-tool .answerhead { font-weight: 600; }

.timestamp-tool .nowbtn {
  color: var(--accent);
  padding: 5px;
  font-size: 12px;
}

.timestamp-tool :is(.nowbtn, .copy-secondary, .livegrid button, .calendar-trigger):hover {
  background: var(--tint);
  color: var(--accent);
}

.timestamp-tool .inputwrap {
  position: relative;
  margin-top: 7px;
}

.timestamp-tool .textinput {
  width: 100%;
  height: 47px;
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--input);
  font: 500 clamp(16px, 1.9cqw, 19px)/1.4 var(--mono);
}

.timestamp-tool .textinput[aria-invalid="true"] { border-color: var(--error); }
.timestamp-tool .stampinput { padding-right: 90px; }
.timestamp-tool .dateinput { padding-right: 41px; }

.timestamp-tool .unit-select, .timestamp-tool .calendar-trigger {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
}

.timestamp-tool .unit-select {
  max-width: 84px;
  border-left: 1px solid var(--line);
  padding-left: 8px;
  color: var(--muted);
}

.timestamp-tool .calendar-trigger {
  display: grid;
  place-items: center;
  width: 34px;
  height: 36px;
  border-radius: 7px;
  color: var(--accent);
}

.timestamp-tool .calendar-trigger[aria-expanded="true"] { background: var(--tint); }

.timestamp-tool .datetime-popover {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 2;
  display: grid;
  gap: 12px;
  width: min(100%, 320px);
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel);
  box-shadow: 0 8px 28px rgb(0 0 0 / 18%);
}

.timestamp-tool .month-nav {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) 36px;
  align-items: center;
  gap: 6px;
}

.timestamp-tool .month-nav input, .timestamp-tool .time-selectors select {
  width: 100%;
  min-height: 32px;
  padding: 3px 7px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--input);
  color: var(--text);
  font: inherit;
  font-variant-numeric: tabular-nums;
}

.timestamp-tool .month-nav button { min-height: 32px; color: var(--accent); }

.timestamp-tool .month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  text-align: center;
}

.timestamp-tool .month-grid small { padding-block: 3px; }

.timestamp-tool .month-grid button {
  min-height: 32px;
  font-variant-numeric: tabular-nums;
}

.timestamp-tool .month-grid button[aria-current="date"] {
  box-shadow: inset 0 0 0 1px var(--accent);
}

.timestamp-tool :is(.month-nav, .month-grid, .picker-actions) button:hover:enabled {
  background: var(--tint);
  color: var(--accent);
}

.timestamp-tool .month-grid button[aria-pressed="true"],
.timestamp-tool .month-grid button[aria-pressed="true"]:hover {
  background: var(--ink);
  color: var(--result);
}

.timestamp-tool .time-selectors {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.timestamp-tool .time-selectors label {
  display: grid;
  gap: 4px;
  min-width: 0;
  color: var(--muted);
  font-size: 12px;
}

.timestamp-tool .picker-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.timestamp-tool .picker-actions button { min-width: 54px; min-height: 32px; }

@media (pointer: coarse) {
  .timestamp-tool .datetime-popover .month-grid button { min-height: 36px; }
}

.timestamp-tool .help {
  margin-top: 6px;
  min-height: 18px;
  color: var(--muted);
  font-size: 12px;
}

.timestamp-tool .help.error { color: var(--error); }

.timestamp-tool .answer {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 16px clamp(14px, 2cqw, 23px);
  border-radius: 11px;
  background: var(--result);
  color: var(--ink);
}

.timestamp-tool .answerhead { min-height: 26px; }
.timestamp-tool .answerhead select { font-weight: 400; }

.timestamp-tool .readout {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-block: 16px;
}

.timestamp-tool .readout > div:first-child { min-width: 0; }

.timestamp-tool :is(.result-date, .result-time, .livevalue, .livegrid button, .epochrow strong) {
  font-family: var(--mono);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.timestamp-tool .result-date { font-size: 17px; }

.timestamp-tool .result-time {
  color: var(--text);
  font-size: clamp(26px, 4cqw, 40px);
  font-weight: 600;
  letter-spacing: -.045em;
  line-height: 1.18;
}

.timestamp-tool .dial {
  position: relative;
  width: 51px;
  height: 51px;
  flex: none;
  border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  border-radius: 50%;
  color: var(--accent);
}

.timestamp-tool .ticks {
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: repeating-conic-gradient(from -1deg, currentColor 0deg 2deg, transparent 2deg 30deg);
  mask: radial-gradient(circle, transparent 59%, #000 60%);
}

.timestamp-tool .hand {
  position: absolute;
  bottom: 50%;
  left: calc(50% - 1px);
  width: 2px;
  border-radius: 3px;
  transform-origin: 50% 100%;
  background: currentColor;
}

.timestamp-tool .hour { height: 24%; }
.timestamp-tool .minute { height: 35%; }

.timestamp-tool .pin {
  position: absolute;
  top: calc(50% - 2.5px);
  left: calc(50% - 2.5px);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.timestamp-tool .result-foot {
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
}

.timestamp-tool .context, .timestamp-tool small {
  color: var(--muted);
  font-size: 12px;
  font-weight: 400;
}

.timestamp-tool small { display: block; }

.timestamp-tool .copy {
  padding: 6px 10px;
  background: var(--ink);
  color: var(--result);
  font-size: 12px;
  font-weight: 600;
}

.timestamp-tool .copy:hover:enabled { filter: brightness(1.08); }
.timestamp-tool .epochanswer { background: var(--subtle); color: var(--muted); }

.timestamp-tool .epochrow {
  flex: 1;
  gap: 5px;
  padding-block: 10px;
}

.timestamp-tool .epochrow + .epochrow { border-top: 1px solid var(--line); }
.timestamp-tool .epochrow > div { min-width: 0; }

.timestamp-tool .epochrow strong {
  display: block;
  color: var(--text);
  font-size: clamp(18px, 2.8cqw, 26px);
  line-height: 1.2;
}

.timestamp-tool .copy-secondary {
  padding: 5px 9px;
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 12px;
}

.timestamp-tool .livepanel {
  margin-top: 16px;
  padding: 16px clamp(14px, 2.4cqw, 25px) 18px;
}

.timestamp-tool .liveheading h2 { font-size: 15px; }
.timestamp-tool .liveheading svg { color: var(--muted); }

.timestamp-tool .liveheading > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--muted);
}

.timestamp-tool .liveheading b {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--green);
}

.timestamp-tool .livegrid {
  display: grid;
  grid-template-columns: 1.18fr 1fr 1fr;
  gap: 12px;
  margin-top: 15px;
}

.timestamp-tool .livegrid > div { min-width: 0; }

.timestamp-tool .livegrid > div + div {
  padding-left: clamp(10px, 2.5cqw, 26px);
  border-left: 1px solid var(--line);
}

.timestamp-tool .livevalue, .timestamp-tool .livegrid button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding-block: 2px;
  margin-top: 2px;
  font-size: clamp(14px, 1.7cqw, 17px);
}

.timestamp-tool .livegrid svg { width: 13px; height: 13px; color: var(--muted); }

.timestamp-tool .notice {
  position: fixed;
  z-index: 3;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 95%;
  padding: 7px 14px;
  border-radius: 8px;
  background: var(--text);
  color: var(--panel);
  font-size: 13px;
}

.timestamp-tool .manual-copy {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.timestamp-tool .manual-copy input {
  flex: 1 1 200px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--input);
}

@media (max-width: 760px) {
  .timestamp-tool { max-width: 700px; }
}

@container timestamp (max-width: 700px) {
  .timestamp-tool .columns { grid-template-columns: minmax(0, 1fr); }
  .timestamp-tool .converter + .converter { border-left: 0; border-top: 1px solid var(--line); }
  .timestamp-tool .result-time { font-size: 32px; }
  .timestamp-tool .livegrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .timestamp-tool .livegrid > div:first-child { grid-column: 1 / -1; }
  .timestamp-tool .livegrid > div:nth-child(2) { padding-left: 0; border-left: 0; }
}

@container timestamp (max-width: 410px) {
  .timestamp-tool .converter { padding: 16px 12px; gap: 14px; }
  .timestamp-tool .dial { width: 41px; height: 41px; }
  .timestamp-tool .precise .dial { display: none; }
  .timestamp-tool .livegrid { gap: 8px; }
  .timestamp-tool .livegrid > div + div { padding-left: 8px; }
}

@container timestamp (max-width: 310px) {
  .timestamp-tool .livegrid { grid-template-columns: minmax(0, 1fr); }
  .timestamp-tool .livegrid > div + div { padding-left: 0; border-left: 0; }
}

@media (pointer: coarse) {
  .timestamp-tool :is(button, select, .calendar-trigger) { min-height: 44px; }
}
`;
