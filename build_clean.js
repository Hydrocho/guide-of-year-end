const fs = require('fs');

const currentHtml = fs.readFileSync('index.html', 'utf-8');
const match = currentHtml.match(/(const weeks\s*=\s*\[[\s\S]*?\];)\s*const dow\s*=/);
if (!match) {
  console.error('Could not extract weeks array!');
  process.exit(1);
}
const weeksBlock = match[1];
const olympicRules = JSON.parse(fs.readFileSync('olympic-rules.json', 'utf8'));
const snapshot = JSON.parse(fs.readFileSync('year-end-snapshot.json', 'utf8'));

const cleanHtml = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>학년말 프로그램 · 일일 시간표 &amp; 상품 배분 계획</title>
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>
:root {
  --bg-page: #f8fafc;
  --bg-card: #ffffff;
  --border-subtle: #e2e8f0;
  --border-hover: #cbd5e1;
  --text-main: #0f172a;
  --text-sub: #475569;
  --text-muted: #94a3b8;
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --primary-light: #eff6ff;
  --primary-border: #bfdbfe;
  --creative-bg: #faf5ff;
  --creative-text: #6b21a8;
  --creative-border: #e9d5ff;
  --creative-active: #7c3aed;
  --event-bg: #f0fdf4;
  --event-text: #15803d;
  --event-border: #bbf7d0;
  --event-active: #16a34a;
  --shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04);
  --shadow-lg: 0 10px 25px -3px rgba(15, 23, 42, 0.1), 0 4px 10px -4px rgba(15, 23, 42, 0.05);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  color: var(--text-main);
  background: var(--bg-page);
  font-family: "Pretendard", -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Page Shell & View Tabs */
.page-shell {
  max-width: 1600px;
  margin: 0 auto;
  padding: 16px clamp(16px, 3vw, 32px) 64px;
}
.view-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 6px 12px;
  border-bottom: 1px solid #cbd5e1;
  margin-bottom: 12px;
}
#graduation iframe { width:100%; height:calc(100dvh - 116px); min-height:480px; border:0; display:block; }
.view-toolbar:has(#graduation-tab[aria-selected="true"]) .save-controls { display:none; }
.view-toolbar .save-controls { margin: 0 0 4px auto; }
.view-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.view-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: -1px;
  padding: 8px 14px;
  font: inherit;
  color: #475569;
  border: 1px solid #cbd5e1;
  border-radius: 12px 12px 0 0;
  background: #f1f5f9;
  cursor: pointer;
}
.view-tab[aria-selected="true"] {
  font-weight: 700;
  color: #075985;
  background: white;
  border-bottom-color: white;
  box-shadow: inset 0 3px #0284c7;
}
[role="tabpanel"][hidden] {
  display: none !important;
}
#memoText {
  display: block;
  width: 100%;
  height: 68vh;
  min-height: 16rem;
  padding: 16px;
  border: 1px solid #b6c4d4;
  border-radius: 6px;
  background: white;
  color: var(--text-main);
  font: inherit;
  line-height: 1.7;
  resize: vertical;
}
#memoText:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
@media (max-width: 480px) {
  .view-tab { padding-inline: 8px; }
}

/* Tab 1: Workspace (일일 시간표) */
.workspace {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* Calendar Card */
.calendar {
  width: min(100%, 232px);
  align-self: center;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 8px;
  box-shadow: var(--shadow-sm);
  position: static;
}
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  text-align: center;
}
.cal-dow {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
  padding: 2px 0 4px;
}
.cal-dow.sun { color: #ef4444; }
.cal-dow.sat { color: #3b82f6; }
.cal-day {
  height: 26px;
  min-width: 0;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  font-size: 0.76rem;
  white-space: nowrap;
  font-weight: 500;
  color: var(--text-muted);
  cursor: default;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 0;
}
.cal-day:disabled {
  cursor: default;
  color: #000;
  opacity: 1;
}
.cal-day.has-event {
  color: var(--text-main);
  font-weight: 600;
  background: #f8fafc;
  border-color: var(--border-subtle);
  cursor: pointer;
}
.cal-day.has-event:hover {
  background: var(--primary-light);
  color: var(--primary);
  border-color: var(--primary-border);
  transform: translateY(-1px);
}
.cal-day.sun { color: #dc2626; }
.cal-day.has-event.sat { color: #2563eb; }
.cal-day.selected,
.cal-day[aria-pressed="true"] {
  background: linear-gradient(135deg, #2563eb, #1d4ed8) !important;
  color: white !important;
  border-color: #1d4ed8 !important;
  box-shadow: 0 3px 10px rgba(37, 99, 235, 0.35);
  font-weight: 700 !important;
  transform: translateY(-1px);
}

/* Agenda Head & Bar */
.agenda {
  width: 100%;
  min-width: 0;
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.schedule-mode { display:inline-flex; flex:none; padding:2px; border:1px solid var(--border-subtle); border-radius:7px; background:#eef2f6; }
.schedule-mode label { position:relative; cursor:pointer; }
.schedule-mode input { position:absolute; width:1px; height:1px; opacity:0; }
.schedule-mode span { display:block; padding:4px 8px; border-radius:4px; color:var(--text-sub); font-size:.82rem; font-weight:600; }
.schedule-mode input:checked + span { background:#fff; color:#075985; box-shadow:0 1px 3px #bbc5ce; }
.schedule-mode input:focus-visible + span { outline:2px solid var(--primary); }
#grid.weekly { min-width:680px; }
#grid.weekly tr > th:first-child { width:76px; position:sticky; left:0; background:#f8fafc; z-index:1; }
#grid.weekly tbody th { font-size:.85rem; white-space:nowrap; }
.week-date { display:block; width:100%; min-height:28px; padding:2px; border:0; background:transparent; color:inherit; font:inherit; cursor:pointer; }
.week-date:hover { text-decoration:underline; }
.week-date:focus-visible { outline:2px solid var(--primary); outline-offset:-2px; }
#grid thead th { padding:4px 5px; }
#grid tbody td { height:auto; padding:2px; vertical-align:middle; }
#grid:not(.weekly) thead th { padding-block:5px; }
#grid:not(.weekly) .slot { min-height:30px; padding-block:4px; }
#grid.weekly tbody tr + tr > * { border-top:1px solid var(--border-subtle); }
#grid.weekly .chosen-day { outline:3px solid #245388; outline-offset:-3px; }
#grid.weekly .chosen-day > th:first-child {
  background:#dcecff; color:#174991;
  box-shadow:inset 3px 0 #245388, inset 0 3px #245388, inset 0 -3px #245388;
}
#grid.weekly tr:not(.chosen-day) .slot {
  background:white;
  color:var(--text-sub);
  border-color:hsl(var(--hue) 48% calc(var(--light) - 24%));
}
#grid.weekly tr:not(.chosen-day) .slot:hover {
  border-color:hsl(var(--hue) 58% 40%);
}
.date-header-group {
  flex-wrap:wrap;
  display: flex;
  align-items: center;
  gap: 10px;
}
.calendar-icon-chip {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.bar h2 {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin: 0;
  color: var(--text-main);
}
.save-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
#changeStatus {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-sub);
  background: #f1f5f9;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}
#changeStatus[data-changed="true"] {
  background: #fffbeb;
  color: #b45309;
  border-color: #fde68a;
  box-shadow: 0 1px 3px rgba(245, 158, 11, 0.15);
}
.action {
  padding: 7px 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  background: var(--bg-card);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-main);
  cursor: pointer;
  transition: all 0.15s ease;
}
.action:hover {
  background: #f8fafc;
  border-color: var(--border-hover);
}

/* Timetable Card */
.scroll {
  overflow-x: auto;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}
table {
  border-spacing: 0;
  width: 100%;
  min-width: 580px;
  table-layout: fixed;
}
thead th {
  background: #f8fafc;
  color: var(--text-sub);
  font-size: 0.82rem;
  font-weight: 700;
  padding: 12px 6px;
  border-bottom: 1px solid var(--border-subtle);
  border-right: 1px solid #f1f5f9;
  letter-spacing: -0.02em;
}
thead th:last-child {
  border-right: none;
}
tbody td {
  height: 72px;
  padding: 5px;
  border-right: 1px solid #f1f5f9;
  vertical-align: stretch;
}
tbody td:last-child {
  border-right: none;
}
.slot {
  width: 100%;
  min-height: 26px;
  border-radius: 4px;
  border: 1px solid transparent;
  padding: 2px 4px;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.35;
  word-break: keep-all;
  cursor: pointer;
  transition: all 0.16s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.slot {
  --hue:209;
  --light:95%;
  background:hsl(var(--hue) 66% var(--light));
  color:hsl(var(--hue) 59% 24%);
  border-color:hsl(var(--hue) 42% 76%);
  flex-wrap:wrap;
  column-gap:6px;
}
.slot.reading { --hue:170; }
.slot.screening { --hue:38; }
.slot.creative { --hue:268; }
.slot.event { --hue:148; }
.slot.sport { --hue:19; }
.slot.holiday { --hue:343; }
.slot.tone-1 { --light:84%; }
.slot.tone-2 { --light:90%; }
.slot:hover { border-color:currentColor; }
.slot[aria-pressed="true"] {
  background:hsl(var(--hue) 55% 33%);
  color:white;
  border-color:hsl(var(--hue) 65% 16%);
  box-shadow:inset 0 0 0 2px hsl(var(--hue) 65% 16%);
}
.slot.empty, td.empty {
  color: #cbd5e1;
  font-size: 1.1rem;
  font-weight: 400;
}

/* Details Section */
.details {
  width: 100%;
  min-width: 0;
  margin-top: 0;
  scroll-margin-top: 16px;
}
.details-top {
  margin-bottom: 6px;
}
.details-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.details-icon-chip {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f1f5f9;
  color: #334155;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.details-title-wrap h2 {
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.03em;
  margin: 0;
}
#details > .overview-editor { margin-bottom:16px; }
.date-header-group, .notice-actions { flex-wrap:wrap; }
.notice-actions { display:flex; align-items:center; gap:8px; }
.notice-copy { background:#1d4ed8; color:white; border-color:#1d4ed8; }
.notice-copy:hover { background:#1e40af; border-color:#1e40af; }
#noticePreview { width:900px; max-width:94vw; max-height:86vh; padding:0; border:1px solid var(--border-subtle); border-radius:14px; color:var(--text-main); }
#noticePreview::backdrop { background:rgb(15 23 42 / 52%); }
.preview-head { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 20px; background:#eff6ff; }
.preview-head h2 { font-size:1.2rem; margin:0; }
.preview-tools { margin:16px 20px 0; }
.preview-body { padding:0 20px 20px; }
.preview-body [hidden] { display:none; }
#noticeSite { overflow-wrap:anywhere; }
#previewStatus { font-size:.85rem; color:var(--text-sub); }
#copyNoticeStatus:not(:empty) { margin-bottom:10px; }
#copyNoticeStatus { font-size: .85rem; color: var(--text-sub); }
#activityDialog { width:1040px; max-width:94vw; max-height:85vh; padding:0; border:0; border-radius:14px; color:#0f172a; }
#activityDialog::backdrop { background:rgb(15 23 42 / 52%); }
.activity-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:18px 22px; background:#eff6ff; border-bottom:1px solid #bfdbfe; }
.activity-heading p,.activity-heading h2 { margin:0; }
.activity-heading > div { min-width:0; overflow-wrap:anywhere; }
.activity-heading form { flex:none; }
.activity-heading p { color:#1e40af; font-size:clamp(1.375rem,3vw,1.875rem); line-height:1.3; font-weight:700; margin-bottom:6px; }
.activity-heading h2 { font-size:clamp(2rem,4vw,3rem); line-height:1.2; }
#activityContent { padding:18px 22px; overflow-wrap:anywhere; }
#activityContent p { white-space:pre-wrap; margin:4px 0 16px; line-height:1.55; }
#dailyNotices .row-title { color: #1e40af; }
/* Activity and message rows */
.overview-editor { display: grid; gap: 4px; padding: 6px 8px; }
.overview-editor textarea { field-sizing: content; min-height: 3em; width: 100%; padding: 6px; font: inherit; color: inherit; border: 1px solid var(--border-subtle); resize: vertical; }
.notice-body { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.message-periods { list-style: none; margin: 0; padding: 0; }
@media (min-width: 769px) {
  .message-periods .notice-body { grid-column: 2 / -1; }
}
.detail-rows {
  border: 1px solid var(--border-subtle);
  background: var(--bg-card);
}
.row {
  display: grid;
  grid-template-columns: 76px minmax(0, 1.35fr) minmax(220px, 1fr);
  gap: 8px;
  align-items: start;
  padding: 4px 8px;
  scroll-margin: 12px;
}
.detail-rows > .row + .row { border-top: 2px solid #b6c4d4; }
.row.selected {
  background: #f5f9ff;
  box-shadow: inset 0 0 0 3px var(--primary);
}
.period {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}
.period-pill {
  width: 100%;
  padding: 2px 5px;
  border-radius: 2px;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.88rem;
  font-weight: 700;
  text-align: center;
  border: 1px solid var(--border-subtle);
}
.row.selected .period-pill {
  background: #eff6ff;
  color: #1e40af;
  border-color: #bfdbfe;
}
.row-main {
  min-width: 0;
}
.guide-download { font-size: .88rem; font-weight: 600; color: #174c90; text-underline-offset: 2px; }
.row-title-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
  flex-wrap: wrap;
}
.row-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

/* Category Badges */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 2px;
  letter-spacing: -0.01em;
}
.tag-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}
.tag-default {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid var(--border-subtle);
}
.tag-default .tag-dot { background: #94a3b8; }
.tag-creative {
  background: #faf5ff;
  color: #7c3aed;
  border: 1px solid #f3e8ff;
}
.tag-creative .tag-dot { background: #7c3aed; }
.tag-event {
  background: #f0fdf4;
  color: #16a34a;
  border: 1px solid #dcfce7;
}
.tag-event .tag-dot { background: #16a34a; }
.tag-holiday {
  background: #fff1f2;
  color: #e11d48;
  border: 1px solid #ffe4e6;
}
.tag-holiday .tag-dot { background: #e11d48; }

/* Textarea styling */
textarea[data-field] {
  display: block;
  width: 100%;
  min-height: 1.65em;
  min-width: 0;
  field-sizing: content;
  resize: none;
  overflow: hidden;
  padding: 1px 3px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: transparent;
  font: inherit;
  font-size: 0.92rem;
  color: var(--text-main);
  line-height: 1.45;
  white-space: pre-line;
  touch-action: manipulation;
  transition: all 0.15s ease;
}
textarea[data-field]::placeholder {
  color: var(--text-muted);
  font-style: italic;
  font-size: 0.86rem;
}
textarea[data-field]:hover {
  border-color: var(--border-hover);
  background: #f8fafc;
}
textarea[data-field]:focus {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}
textarea[data-field]:focus-visible {
  outline: none;
}

/* Supplies column */
.sup {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sup-card {
  background: #f8fafc;
  border: 1px solid var(--border-subtle);
  border-radius: 2px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 4px;
  padding: 2px 4px;
  transition: all 0.15s ease;
}
.sup-card:hover {
  border-color: var(--border-hover);
  background: #ffffff;
}
.sup-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 700;
  margin: 1px 0 0;
  text-transform: uppercase;
  letter-spacing: -0.01em;
}
.school-card .sup-label { color: #2563eb; }
.personal-card .sup-label { color: #d97706; }
.sup textarea[data-field] {
  font-size: 0.86rem;
  line-height: 1.45;
  padding: 0 2px;
}

/* Status Notifications */
.status {
  margin: 10px 0;
  font-size: 0.88rem;
  font-weight: 500;
}
.status:empty { display: none; }
.status:not(:empty) {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  padding: 10px 14px;
  border-radius: 9px;
  animation: fadeIn 0.2s ease-out;
}
#fileStatus:not(:empty) {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1e40af;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Prize plan */
#prizes { display: grid; gap: 24px; }
.prize-section { min-width: 0; }
.prize-section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin-bottom: 8px;
}
.prize-section h2 { margin: 0; font-size: 1.12rem; }
.prize-section-subtitle, .prize-count {
  margin: 2px 0 0;
  font-size: .82rem;
  color: var(--text-sub);
}
.prize-section .scroll { border-radius: 3px; box-shadow: none; }
.prize-table { min-width: 760px; table-layout: auto; font-size: .9rem; }
.prize-table th, .prize-table td {
  padding: 7px 10px;
  text-align: left;
  border-right: 0;
}
.prize-table th { background: #f1f5f9; }
.prize-table td { height: auto; vertical-align: top; white-space: pre-line; }
.prize-table tr + tr td { border-top: 1px solid var(--border-subtle); }
@media (any-hover: hover) {
  .prize-table tbody tr:hover { background-color: #edf5ff; }
}

.prize-table td[contenteditable] { cursor: text; }
.prize-table td[contenteditable]:focus {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
  background: var(--primary-light);
}

#nameDialog, #accessDialog { border: 1px solid var(--border-subtle); border-radius: 8px; padding: 20px; color: var(--text-main); }
#nameDialog::backdrop, #accessDialog::backdrop { background: rgb(15 23 42 / 30%); }
#nameForm, #accessForm { display: grid; gap: 10px; }
#nameTitle, #accessTitle { font-size: 1.1rem; margin: 0; }
#editorName, #savePassword, #accessPassword { font: inherit; padding: 6px; border: 1px solid #94a3b8; border-radius: 4px; }
.dialog-actions { display: flex; justify-content: end; gap: 6px; }
#dbSave, #confirmSave { background: var(--primary); color: white; }
#dbSave:disabled, #confirmSave:disabled { opacity: .55; cursor: default; }
#historyDialog { width: min(660px, 94vw); max-height: 80vh; padding: 16px; border: 1px solid var(--border-subtle); border-radius: 6px; color: var(--text-main); }
#historyDialog::backdrop { background: rgb(15 23 42 / 30%); }
.history-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.history-head h2 { margin:0; font-size:1.15rem; }
.history-entry { width:100%; display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; padding:10px 4px; background:white; border:0; border-bottom:1px solid var(--border-subtle); color:inherit; font:inherit; text-align:left; cursor:pointer; overflow-wrap:anywhere; }
.history-entry:hover { background:var(--primary-light); }
#historyDialog h3 { margin:14px 0 4px; font-size:1rem; }
#historyDialog dl { margin:0; display:grid; grid-template-columns:auto minmax(0,1fr); gap:4px 10px; }
#historyDialog dt { color:var(--text-sub); }
#historyDialog dd { margin:0; white-space:pre-wrap; overflow-wrap:anywhere; }
#rulesDialog { width:min(600px,94vw); max-height:85vh; padding:0; border:1px solid var(--border-subtle); border-radius:12px; color:var(--text-main); }
#rulesDialog::backdrop { background:rgb(15 23 42 / 40%); }
.rules-head { position:sticky; top:0; display:flex; align-items:center; justify-content:space-between; gap:8px; background:white; padding:12px 18px; border-bottom:1px solid var(--border-subtle); }
.rules-head h2 { margin:0; font-size:1.2rem; }
.rules-body { padding:0 18px 16px; }
.rules-goal { border-left:3px solid #317067; padding-left:10px; font-weight:650; }
.rules-body dl { display:grid; grid-template-columns:auto 1fr; gap:4px 12px; background:#f1f6f5; padding:10px 12px; }
.rules-body dt { font-weight:650; color:#315f58; }
.rules-body dd { margin:0; }
.rules-body h3 { font-size:1rem; margin:16px 0 4px; }
.rules-body ol { margin:4px 0; padding-left:1.6em; }
.rules-body li { padding:3px 0; }
.rules-body img { display:block; width:min(100%,360px); height:auto; }
.rule-edit-tip { margin:8px 18px; font-size:.82rem; color:var(--text-sub); }
#rulesDialog [contenteditable] { cursor:text; white-space:pre-wrap; overflow-wrap:anywhere; min-height:1.4em; }
#rulesDialog [contenteditable]:hover { background:#edf4f3; }
#rulesDialog [contenteditable]:focus { outline:2px solid #317067; outline-offset:1px; background:white; }
#ruleName { display:inline-block; min-width:2em; }
.rules-body footer { margin-top:14px; font-size:.8rem; color:var(--text-sub); }
.rules-text { display:block; width:100%; box-sizing:border-box; field-sizing:content; min-height:6em; padding:8px; border:1px solid var(--border-subtle); border-radius:4px; font:inherit; color:inherit; line-height:1.55; resize:vertical; }
.rules-text:focus { outline:2px solid #317067; outline-offset:1px; }
.rules-link {
  display:inline-flex; align-items:center; gap:6px; min-height:32px;
  padding:4px 12px; border:1px solid #20554c; border-radius:5px;
  background:#28665b; color:white; font:inherit; font-size:.85rem;
  font-weight:650; white-space:nowrap; cursor:pointer;
}
.rules-link:hover { background:#20554c; }
.rules-link:active { background:#173e38; }
.rules-link:focus-visible { outline:3px solid #2675ae; outline-offset:2px; }
@media (pointer:coarse) { .rules-link { min-height:44px; } }

.prize-manage { width:7.5rem; min-width:7.5rem; white-space:nowrap; }
.prize-actions { display:inline-flex; align-items:center; gap:4px; white-space:nowrap; }
.prize-move { font:inherit; padding:2px 5px; border:1px solid var(--border-subtle); border-radius:4px; background:white; cursor:pointer; }
.prize-move:disabled { opacity:.35; cursor:default; }
.prize-delete { border:0; padding:4px; background:transparent; color:#884040; cursor:pointer; font:inherit; white-space:nowrap; }
.prize-delete:hover { text-decoration:underline; }
.prize-section-header .prize-count { margin-left:auto; }
.prize-table tr[hidden] { display:none; }
/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

@media (min-width: 960px) {
  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 232px;
    grid-template-areas: "agenda calendar" "details details";
    align-items: end;
    column-gap: 24px;
  }
  .agenda { grid-area: agenda; }
  .calendar { grid-area: calendar; align-self: end; }
  .details { grid-area: details; }
}

/* Responsive */
@media (max-width: 768px) {
  .page-shell {
    padding-top: 12px;
  }
  .workspace {
    gap: 20px;
  }
  .bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  .row {
    grid-template-columns: 1fr;
    gap: 2px;
    padding: 4px 6px;
  }
  .period {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
  }
  .period-pill {
    width: auto;
    padding: 4px 12px;
  }
}
#weeklyPrintSheet { display: none; }
@page weeklySchedule { size: A4 landscape; margin: 12mm; }
@media print {
  body.print-weekly { margin: 0; padding: 0; background: white; }
  body.print-weekly > :not(#weeklyPrintSheet) { display: none !important; }
  body.print-weekly #weeklyPrintSheet {
    display: block; page: weeklySchedule; color: #151515;
    font-family: "Malgun Gothic", sans-serif; print-color-adjust: exact;
  }
  #weeklyPrintSheet header { text-align: center; margin-bottom: 5mm; }
  #weeklyPrintSheet h1 { margin: 0; font-size: 22pt; }
  #weeklyPrintSheet p { margin: 1mm 0 0; font-size: 12pt; }
  #weeklyPrintSheet table { width: 100%; min-width: 0; table-layout: fixed; border-collapse: collapse; border: 1.5pt solid #222; }
  #weeklyPrintSheet :is(th,td) { border: .75pt solid #333; padding: 1.7mm; vertical-align: middle; text-align: center; font-size: 13pt; line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere; }
  #weeklyPrintSheet thead th { background: #e4e7eb; color: #111; height: 11mm; }
  #weeklyPrintSheet tbody th { background: #f5f6f8; }
  #weeklyPrintSheet td { height: 27mm; }
  #weeklyPrintSheet .reading { background: #e6eff9; }
  #weeklyPrintSheet :is(.sport,.creative,.event) { background: #fff4ce; }
  #weeklyPrintSheet .vacant { background: linear-gradient(to bottom right, transparent 49.6%, #999 50%, transparent 50.4%); }
}
.worksheet-links { display:inline-flex; flex-wrap:wrap; gap:4px; margin-right:6px; }
</style>
</head>
<body>
<main class="page-shell">
  <div class="view-toolbar">
  <div class="view-tabs" role="tablist" aria-label="보기 선택">
    <button type="button" class="view-tab" role="tab" id="schedule-tab" aria-controls="schedule" aria-selected="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
      시간표·활동 안내
    </button>
    <button type="button" class="view-tab" role="tab" id="prizes-tab" aria-controls="prizes" aria-selected="false" tabindex="-1">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="8" r="7"></circle>
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
      </svg>
      상품 배분 계획
    </button>
    <button type="button" class="view-tab" role="tab" id="memo-tab" aria-controls="memo" aria-selected="false" tabindex="-1">
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 3h16v12l-6 6H4z M14 21v-6h6 M7 8h10 M7 12h7"/></svg>
      메모
    </button>
    <button type="button" class="view-tab" role="tab" id="graduation-tab" aria-controls="graduation" aria-selected="false" tabindex="-1">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M23 9v8"/></svg>
      졸업식 물품
    </button>
  </div>

        <div class="save-controls">
          <span id="changeStatus" role="status" aria-atomic="true"></span>
          <button class="action" id="dbHistory" aria-haspopup="dialog">DB 수정 확인</button>
          <button class="action" id="discardDraft" hidden>임시 수정 취소</button>
          <button class="action" id="dbSave" disabled>DB 저장</button>
        </div>
  </div>
  <dialog id="accessDialog" aria-labelledby="accessTitle">
    <form id="accessForm">
      <h2 id="accessTitle"></h2>
      <label for="accessPassword">비밀번호</label>
      <input id="accessPassword" type="password" inputmode="numeric" required autocomplete="off" autofocus>
      <small id="accessError" role="alert"></small>
      <div class="dialog-actions">
        <button class="action" id="cancelAccess" type="button">취소</button>
        <button class="action" type="submit">열기</button>
      </div>
    </form>
  </dialog>
  <dialog id="nameDialog" aria-labelledby="nameTitle">
    <form id="nameForm">
      <h2 id="nameTitle">변경 사항 저장</h2>
      <label for="editorName">작성자 이름 (필수)</label>
      <input id="editorName" type="text" required maxlength="60" autofocus>
      <label for="savePassword">저장 암호 (필수)</label>
      <input id="savePassword" type="password" inputmode="numeric" required autocomplete="off" aria-describedby="passwordHint">
      <small id="passwordHint" role="alert" hidden>암호가 틀렸습니다. 힌트: 부장 교사 전화번호</small>
      <div class="dialog-actions">
        <button class="action" id="cancelSave" type="button">취소</button>
        <button class="action" id="confirmSave" type="submit" disabled>저장</button>
      </div>
    </form>
  </dialog>
  <dialog id="activityDialog" aria-labelledby="activityDate activityTitle">
    <header class="activity-heading"><div><p id="activityDate"></p><h2 id="activityTitle"></h2></div><form method="dialog"><button class="action" autofocus>닫기</button></form></header>
    <div id="activityContent"></div>
  </dialog>
  <dialog id="rulesDialog" aria-labelledby="rulesTitle">
    <div class="rules-head"><h2 id="rulesTitle"><span id="ruleName" contenteditable="plaintext-only" aria-label="종목명"></span> 규칙</h2><button id="rulesClose" class="action" autofocus>닫기</button></div>
    <p class="rule-edit-tip">내용을 클릭해 수정한 뒤, 창을 닫고 상단의 DB 저장을 눌러 주세요.</p>
    <div class="rules-body" id="rulesBody"></div>
  </dialog>
  <dialog id="historyDialog" aria-labelledby="historyTitle">
    <div class="history-head"><h2 id="historyTitle">DB 수정 목록</h2><button class="action" id="historyClose">닫기</button></div>
    <p id="historyMessage" role="status"></p>
    <div id="historyList"></div>
    <div id="historyDetail" hidden></div>
    <button class="action" id="historyMore" hidden>이전 기록 더 보기</button>
    <button class="action" id="historyBack" hidden>목록으로</button>
  </dialog>
  <p class="status" id="fileStatus" role="status"></p>

  <!-- Tab 1: Schedule -->
  <div class="workspace" role="tabpanel" id="schedule" aria-labelledby="schedule-tab">
    <aside class="calendar" aria-label="일정 날짜 선택">
      <div class="month-grid" id="calendarDays"></div>
    </aside>

    <div class="agenda">
      <div class="bar">
        <div class="date-header-group">
          <div class="schedule-mode" role="group" aria-label="시간표 보기">
            <label><input type="radio" name="schedule-mode" value="daily" aria-controls="grid"><span>일일</span></label>
            <label><input type="radio" name="schedule-mode" value="weekly" checked aria-controls="grid"><span>주간</span></label>
          </div>
          <h2 id="range" aria-live="polite"></h2>
          <div class="notice-actions">
            <button type="button" class="action notice-copy" id="copyNotices" disabled>안내 메시지 복사</button>
            <button type="button" class="action" id="previewNotices" aria-haspopup="dialog" disabled>메시지 미리보기</button>
          </div>
        </div>
        <button type="button" class="action" id="printWeek">주간 시간표 PDF · 인쇄</button>
      </div>
      <div id="copyNoticeStatus" role="status"></div>
      <div class="scroll"><table aria-label="학년말 프로그램 일일 시간표" id="grid"></table></div>
    </div>

    <section class="details" id="details" tabindex="-1">
      <label class="overview-editor detail-rows">
        <strong class="row-title">오늘의 종합 안내</strong>
        <textarea id="dayOverview" rows="2" maxlength="16000" disabled placeholder="오늘 전체에 해당하는 안내를 입력하세요."></textarea>
      </label>
      <div class="details-top">
        <div class="details-title-wrap">
          <div class="details-icon-chip">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
          </div>
          <h2 id="dayTitle"></h2>
        </div>
      </div>
      <div class="detail-rows" id="rows"></div>
    </section>
  </div>

  <dialog id="noticePreview" aria-labelledby="dailyNoticeTitle">
    <div class="preview-head">
      <h2 id="dailyNoticeTitle"></h2>
      <form method="dialog"><button class="action" autofocus>닫기</button></form>
    </div>
    <div class="preview-tools notice-actions">
      <button type="button" class="action notice-copy" id="copyPreview">안내 메시지 복사</button>
      <button type="button" class="action" id="downloadNotices">서식 파일 받기 (RTF)</button>
      <span id="previewStatus" role="status"></span>
    </div>
    <div class="preview-body">
      <p id="noticeSite"><span>주간 시간표와 교시별 활동 안내는 아래 사이트에서 확인하실 수 있습니다.</span><br><a href="https://hydrocho.github.io/guide-of-year-end/">https://hydrocho.github.io/guide-of-year-end/</a><br><span>아울러 학생들에게는 다음 주 활동 내용을 미리 알려주지 말아주세요.</span></p>
      <div class="overview-editor detail-rows">
        <strong class="row-title">오늘의 종합 안내</strong>
        <div id="noticeOverview" class="notice-body" hidden></div>
      </div>
      <ol id="dailyNotices" class="detail-rows message-periods"></ol>
    </div>
  </dialog>

  <!-- Tab 2: Prizes Plan -->
  <div role="tabpanel" id="prizes" aria-labelledby="prizes-tab" tabindex="0" hidden>
    <!-- 3. 활동별 상품 배분 (Activity Allocation Table) -->
    <section class="prize-section">
      <div class="prize-section-header">
        <div>
          <h2>활동별 상품 배분 계획</h2>
          <p class="prize-section-subtitle">10개 반 · 학년 총 320명 기준 프로그램별 상품 지급 상세</p>
        </div>
        <span class="prize-count">총 12개 항목 집계</span>
      </div>
      <div class="scroll">
        <table class="prize-table" aria-label="활동별 상품 배분">
          <thead>
            <tr>
              <th scope="col" style="width: 110px;">구분</th>
              <th scope="col" style="width: 150px;">활동명</th>
              <th scope="col" style="width: 250px;">수혜 대상</th>
              <th scope="col">지급 상품</th>
              <th scope="col" style="width: 210px;">학년 기준 배분량</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>경쟁 시상</td>
              <td>골든벨</td>
              <td>회당 1~5반 · 6~10반 각각 상위 5명</td>
              <td>수상자당 메달 초콜릿 1개 + 치킨팝 1개</td>
              <td>회당 10명 × 3회 = 연 30명</td>
            </tr>
            <tr>
              <td>경쟁 시상</td>
              <td>미니올림픽</td>
              <td>개인전 5위까지 시상 (단체 제외)</td>
              <td>수상자당 메달 초콜릿 1개 + 치킨팝 1개</td>
              <td>연인원 15명</td>
            </tr>
            <tr>
              <td>경쟁 시상</td>
              <td>학년 마무리 모의고사</td>
              <td>각 반 1등 (1명/반)</td>
              <td>메달 초콜릿 1개씩</td>
              <td>10명 · 총 10개</td>
            </tr>
            <tr>
              <td>채택 시상</td>
              <td>학급송 만들기</td>
              <td>각 반에서 채택된 학생 (2명/반)</td>
              <td>치킨팝 1개씩</td>
              <td>20명 · 총 20개</td>
            </tr>
            <tr>
              <td>작품 시상</td>
              <td>시화 만들기</td>
              <td>각 반 우수 작품 조</td>
              <td>스키틀즈 반당 8개</td>
              <td>총 80개 · 조별 인원 미정</td>
            </tr>
            <tr>
              <td>시간별 지급</td>
              <td>독서·공부 활동</td>
              <td>1·2교시 해당 활동 시간 반별 5개</td>
              <td>푸르티 츄잉캔디, 멘토스 프루티, 트윅스 미니스</td>
              <td>교시당 학년 50개 (합산)</td>
            </tr>
            <tr>
              <td>달성 보상</td>
              <td>독서·공부 1주 완주</td>
              <td>주간 완주 학생당 1개</td>
              <td>하리보 메가파티, 사우어 벨트 젤리 (120·24·48개입)</td>
              <td>완주 인원별 결정</td>
            </tr>
            <tr>
              <td>달성 보상</td>
              <td>독서·공부 1주 도장</td>
              <td>1주 도장 기준 충족 학생당 1개</td>
              <td>사우어 벨트 젤리 (72개입)</td>
              <td>도장-완주 중복 여부 확인</td>
            </tr>
            <tr>
              <td>주간 지급</td>
              <td>독서·공부 1주 활동</td>
              <td>학생당 1개 (세부 지급 조건 확인)</td>
              <td>스키틀즈 오리지날 펀사이즈</td>
              <td>시화 시상과 공유</td>
            </tr>
            <tr>
              <td>경쟁 시상</td>
              <td>댄스영상</td>
              <td>댄스영상 1~3등 학급</td>
              <td>1등반 · 싸이버거 33개
2등반 · 프렌치햄치즈 33개
3등반 · 와우스낵 32팩</td>
              <td>순위별 1개 반씩 · 총 3개 반</td>
            </tr>
            <tr>
              <td>영상 시상</td>
              <td>졸업영상</td>
              <td>전체 학생 (대상 범위 확인)</td>
              <td>크라운 마이쮸 10단위</td>
              <td>주문 단위당 낱개 확인</td>
            </tr>
            <tr>
              <td>용도 미정</td>
              <td>배분처 확인</td>
              <td>원문 비고 비어 있음</td>
              <td>크라운 새콤달콤 2단위</td>
              <td>용도 및 낱개 수 확인</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 4. 상품 내역 (Inventory Details Table) -->
    <section class="prize-section">
      <div class="prize-section-header">
        <div>
          <h2>상품 구매 및 발주 품목 내역</h2>
          <p class="prize-section-subtitle">제공된 상품 목록 기준 · 주문 수량은 규격을 1단위로 계산합니다.</p>
        </div>
        <span class="prize-count">총 17개 품목</span>
      </div>
      <div class="scroll">
        <table class="prize-table" aria-label="상품 내역">
          <thead>
            <tr>
              <th scope="col" style="width: 220px;">품목명</th>
              <th scope="col" style="width: 170px;">포장 규격</th>
              <th scope="col" style="width: 90px; text-align: center;">주문 수량</th>
              <th scope="col">배분 활동</th>
              <th scope="col" style="width: 220px;">비고 및 확인 사항</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>골드메달 밀크 초콜릿</td>
              <td>16g × 60개</td>
              <td style="text-align: center;">1</td>
              <td>골든벨 · 미니올림픽 · 모의고사</td>
              <td>예비 5개 확보</td>
            </tr>
            <tr>
              <td>오리온 치킨팝 닭강정맛</td>
              <td>50개입</td>
              <td style="text-align: center;">1</td>
              <td>골든벨 · 미니올림픽 · 학급송</td>
              <td>20개입과 합산 배분</td>
            </tr>
            <tr>
              <td>오리온 치킨팝 닭강정맛</td>
              <td>20개입</td>
              <td style="text-align: center;">1</td>
              <td>골든벨 · 미니올림픽 · 학급송</td>
              <td>합계 70개 (예비 5개)</td>
            </tr>
            <tr>
              <td>푸르티 츄잉캔디</td>
              <td>810g</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 시간별 지급</td>
              <td>낱개 수 확인</td>
            </tr>
            <tr>
              <td>멘토스 프루티</td>
              <td>개별 포장 300개입</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 시간별 지급</td>
              <td>정상 확보</td>
            </tr>
            <tr>
              <td>트윅스 미니스 초코바</td>
              <td>990g × 3개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 시간별 지급</td>
              <td>낱개 수 확인</td>
            </tr>
            <tr>
              <td>하리보 메가파티</td>
              <td>1kg × 3개</td>
              <td style="text-align: center;">2</td>
              <td>독서·공부 1주 완주</td>
              <td>총 6봉 · 소포장 수 확인</td>
            </tr>
            <tr>
              <td>츄파춥스 사우어 벨트 젤리</td>
              <td>7g × 120개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 1주 완주</td>
              <td>정상 확보</td>
            </tr>
            <tr>
              <td>와우스낵</td>
              <td>16팩 × 2세트</td>
              <td style="text-align: center;">1</td>
              <td>댄스영상 3등반 시상</td>
              <td>총 32팩 (학급 전원)</td>
            </tr>
            <tr>
              <td>프렌치햄치즈 버거</td>
              <td>단품</td>
              <td style="text-align: center;">33</td>
              <td>댄스영상 2등반 시상</td>
              <td>33명분 (학급 전원)</td>
            </tr>
            <tr>
              <td>싸이버거</td>
              <td>단품</td>
              <td style="text-align: center;">33</td>
              <td>댄스영상 1등반 시상</td>
              <td>33명분 (학급 전원)</td>
            </tr>
            <tr>
              <td>크라운 마이쮸</td>
              <td>포장 규격 미기재</td>
              <td style="text-align: center;">10</td>
              <td>졸업영상 시상 (전체)</td>
              <td>낱개 수 확인</td>
            </tr>
            <tr>
              <td>크라운 새콤달콤</td>
              <td>포장 규격 미기재</td>
              <td style="text-align: center;">2</td>
              <td>용도 미기재</td>
              <td>용도 및 수량 확인</td>
            </tr>
            <tr>
              <td>츄파춥스 사우어 벨트 젤리</td>
              <td>7g × 24개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 1주 완주</td>
              <td>완주용 3종 중 1</td>
            </tr>
            <tr>
              <td>츄파춥스 사우어 벨트 젤리</td>
              <td>7g × 48개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 1주 완주</td>
              <td>젤리 3종 합계 192개</td>
            </tr>
            <tr>
              <td>츄파춥스 사우어 벨트 젤리</td>
              <td>7g × 72개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 1주 도장</td>
              <td>도장 달성용</td>
            </tr>
            <tr>
              <td>스키틀즈 오리지날 펀사이즈</td>
              <td>750g × 4개</td>
              <td style="text-align: center;">1</td>
              <td>독서·공부 주간 활동 · 시화 우수작</td>
              <td>시화 80개 + 주간 분할</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
  <div role="tabpanel" id="memo" aria-labelledby="memo-tab" hidden>
    <textarea id="memoText" aria-label="공유 메모" placeholder="메모를 입력하세요." maxlength="16000"></textarea>
  </div>
  <div role="tabpanel" id="graduation" aria-labelledby="graduation-tab" hidden></div>
</main>
<section id="weeklyPrintSheet" aria-label="인쇄용 주간 시간표">
  <header><h1>3학년 특별 프로그램</h1><p id="printWeekRange"></p></header>
  <table id="printWeekTable"></table>
</section>

<script>
const viewTabs = Array.from(document.querySelectorAll('.view-tab'));
function selectView(selected) {
  if(selected.id!=='graduation-tab')document.getElementById('graduation').replaceChildren();
  for (const tab of viewTabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
  selected.focus();
}
const accessDialog=document.getElementById('accessDialog');
const accessPassword=document.getElementById('accessPassword');
let requestedTab=null;
function requestView(tab) {
  if(tab.id==='schedule-tab'||tab.getAttribute('aria-selected')==='true'){
    selectView(tab);
    return;
  }
  requestedTab=tab;
  document.getElementById('accessTitle').textContent=tab.textContent.trim()+' 열기';
  document.getElementById('accessError').textContent='';
  accessPassword.value='';
  accessDialog.showModal();
}
document.getElementById('cancelAccess').onclick=()=>accessDialog.close();
accessDialog.onclose=()=>{
  requestedTab=null;
  accessPassword.value='';
  viewTabs.find(tab=>tab.getAttribute('aria-selected')==='true').focus();
};
document.getElementById('accessForm').onsubmit=async event=>{
  event.preventDefault();
  const tab=requestedTab;
  const error=document.getElementById('accessError');
  if(!window.crypto?.subtle){
    error.textContent='비밀번호 확인을 위해 HTTPS 또는 로컬 파일로 열어 주세요.';
    return;
  }
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(accessPassword.value));
  if(!accessDialog.open||requestedTab!==tab)return;
  const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(hash!=='23b0cc711cca646227414df7e7acb15e878b93723280f388f33f24b5dab92b0b'){
    error.textContent='비밀번호가 틀렸습니다.';
    accessPassword.focus();
    accessPassword.select();
    return;
  }
  if(tab.id==='graduation-tab'){
    const frame=document.createElement('iframe');
    frame.title='졸업식 구입 희망 물품';
    frame.src='graduation/index.html?v=8';
    document.getElementById('graduation').replaceChildren(frame);
  }
  accessDialog.close();
  selectView(tab);
};
viewTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => requestView(tab));
  tab.addEventListener('keydown', event => {
    const count = viewTabs.length;
    const targets = {ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = viewTabs[targets[event.key]];
    requestView(next);
  });
});

'use strict';
` + weeksBlock + `
const dow=['월','화','수','목','금'];
const el=id=>document.getElementById(id);
function dateAt(w,d){const t=new Date(weeks[w][0]+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10)}
function short(iso){return Number(iso.slice(5,7))+'. '+Number(iso.slice(8))+'.'}
let week=0,day=0,active=0,touched=false;
const baseline=new Map([['memo','']]);
const historyLabels=new Map([['memo','메모']]);
el('memoText').oninput=event=>changeField('memo',event.target.value);
const pending=new Map();
const prizeTables=[];
let dbVersion=0, saving=false, displayedSnapshot;
const cacheKey='year-end-2026.snapshot',draftKey='year-end-2026.draft';
function validSnapshot(data){
 return data && Number.isSafeInteger(data.version) && data.version>=0 && data.state &&
  typeof data.state==='object' && !Array.isArray(data.state) && Object.values(data.state).every(v=>typeof v==='string');
}
function readStored(key){
 try{return JSON.parse((key===draftKey?sessionStorage:localStorage).getItem(key))}catch{return null}
}
function cacheSnapshot(snapshot){
 try{
  const cached=readStored(cacheKey);
  if(!validSnapshot(cached)||cached.version<=snapshot.version)localStorage.setItem(cacheKey,JSON.stringify(snapshot));
 }catch{}
}
function persistDraft(){
 try{
  if(pending.size)sessionStorage.setItem(draftKey,JSON.stringify({base:displayedSnapshot,delta:Object.fromEntries(pending)}));
  else sessionStorage.removeItem(draftKey);
  return true;
 }catch{return false}
}
function currentValue(key){
 return pending.has(key)?pending.get(key):baseline.get(key);
}
function changeField(key,value){
 if(value===baseline.get(key))pending.delete(key);
 else pending.set(key,value);
 const stored=persistDraft();
 el('fileStatus').textContent=pending.size
  ?(stored?'이 탭에 임시 저장했습니다. 공유하려면 DB 저장을 눌러 주세요.':'이 탭에 임시 저장할 수 없습니다. 화면을 닫기 전에 수정 내용을 복사해 주세요.'):'';
 updateChangeStatus();
}
// Keep saved activity fields attached to their program when a timetable is reordered.
function activityKey(date,item,field){
 return 'activity/'+date+'/'+(item.storageSlot??item.start)+'/'+field;
}
const fieldLabels={description:'진행 방법',school:'교무실 수령',personal:'학생 준비 사항',teacher:'교과 교사 준비 사항'};
const stampActivities=new Set(['독서활동','영어단어 공부','국어어휘 공부','총정리복습']);
weeks.forEach(([,days],w)=>days.forEach((items,d)=>items.forEach(item=>{
 for(const field of Object.keys(fieldLabels)){
  const date=dateAt(w,d),key=activityKey(date,item,field);
  baseline.set(key,item[field]??(field==='teacher'&&stampActivities.has(item.title)?'교과 교사 이름이 새겨진 개인 도장':''));
  historyLabels.set(key,[date,item.period,item.title,fieldLabels[field]].join(' · '));
 }
})));
function overviewKey(date){return 'notice/day/'+date}
weeks.forEach(([,days],w)=>days.forEach((items,d)=>{
 if(!items.length)return;
 const date=dateAt(w,d),key=overviewKey(date);
 baseline.set(key,'');
 historyLabels.set(key,date+' · 오늘의 종합 안내');
}));
el('dayOverview').oninput=event=>{
 touched=true;
 changeField(overviewKey(dateAt(week,day)),event.target.value);
};
function englishDay(date){
 return date==='2026-12-28'?28:date==='2026-12-30'?30:null;
}
function englishLinks(d){
 const base='https://hydrocho.github.io/guide-of-year-end/';
 return [base+'EnglishStudy/?day='+d,base+'english-guide-dec'+d+'.pdf'];
}
const braceletVideo='https://youtu.be/8ZFt6OD2rug?si=ftNybyWaloIgiJbx';
const braceletGuide='https://hydrocho.github.io/guide-of-year-end/wish-bracelet-dec31.pdf';
function isBraceletActivity(title,date){
 return date==='2026-12-31'&&title==='소원팔찌 만들기 (소원나무)';
}
function activityDownload(title,date){
 const d=englishDay(date);
 if(title==='영어단어 공부'&&d){
  const [app,guide]=englishLinks(d);
  return '<span class="worksheet-links">'+
   '<a class="guide-download" href="'+app+'" target="_blank" rel="noopener">12월 '+d+'일 학습 바로가기 ↗</a>'+
   '<a class="guide-download" href="'+guide+'" download="12월 '+d+'일 영어 단어 공부 안내.pdf">QR 안내 PDF 다운로드</a></span>';
 }
 if(isBraceletActivity(title,date)){
  return '<span class="worksheet-links">'+
   '<a class="guide-download" href="'+braceletVideo+'" target="_blank" rel="noopener">매듭 영상 바로가기 ↗</a>'+
   '<a class="guide-download" href="'+braceletGuide+'" download="소원팔찌 만들기 활동 설명서.pdf">QR 설명서 PDF 다운로드</a></span>';
 }
 if(title==='총정리 복습하기'&&date==='2026-12-31'){
  return '<span class="worksheet-links">'+
   '<a class="guide-download" href="./review-dec31-worksheet.pdf" download="총정리 복습 활동지.pdf">총정리 복습 활동지 PDF 다운로드</a>'+
   '<a class="guide-download" href="./review-dec31-answers.pdf" download="총정리 복습 답안지.pdf">총정리 복습 답안지 PDF 다운로드</a></span>';
 }
 if(title==='미니올림픽 (물병세우기)'||title==='미니올림픽 (뚜껑밀어보내기)'){
  return '<a class="guide-download" href="./tournament.html" target="_blank" rel="noopener">토너먼트 대진표 열기 ↗</a>';
 }
 if(title==='고교학점제 특강'&&date==='2026-12-15'){
  return '<span class="worksheet-links">'+
   '<a class="guide-download" href="./high-school-worksheet-1.pdf" download="고교학점제1 활동지.pdf">활동지 1 PDF</a>'+
   '<a class="guide-download" href="./high-school-worksheet-2.pdf" download="고교학점제2 활동지.pdf">활동지 2 PDF</a>'+
   '<a class="guide-download" href="./high-school-answers.html" target="_blank" rel="noopener">활동지 1·2 정답 보기</a></span>';
 }
 let file,label,filename,additionalLink='';
 if(title.startsWith('AI 게임 대결 (')){
  const december22=date==='2026-12-22';
  file=december22?'ai-games-dec22-guide.pdf':'ai-games-guide.pdf';label='통합 설명서 PDF 다운로드';filename=december22?'12월 22일 AI 게임 대결 안내.pdf':'AI 게임 대결 통합 설명서.pdf';
 }else if(title==='미니올림픽 (탁구공받기)'){
  additionalLink=' <a class="guide-download" href="./pingpong.html" target="_blank" rel="noopener">조 편성 · 점수판 열기 ↗</a>';
  file='pingpong-guide.pdf';label='탁구공 받기 설명서 PDF 다운로드';filename='미니올림픽 탁구공 받기 설명서.pdf';
 }else if(title==='안전교육'&&date==='2026-12-15'){
  file='cinema-safety-dec15.pdf';label='안전교육 활동지 PDF 다운로드';filename='영화관 현장체험 안전교육 활동지.pdf';
 }else if(title==='영화관 영화 감상'&&date==='2026-12-15'){
  file='cinema-seating-dec15.pdf';label='학급별 좌석 배치표 PDF 다운로드';filename='12월 15일 영화관 좌석 배치표 (최종 명단).pdf';
  additionalLink=' <a class="guide-download" href="./cinema-tickets.html" target="_blank" rel="noopener">영화표 인쇄</a>';
 }else if(title==='시화만들기 (시쓰기)'&&date==='2026-12-15'){
  file='poetry-writing-worksheet.pdf';label='시 창작 활동지 PDF 다운로드';filename='시 창작 활동지.pdf';
 }else if(title==='영어단어 공부'){
  file='english-vocabulary-guide.pdf';label='교사용 안내 PDF 다운로드';filename='영어단어 공부 교사용 수업 안내.pdf';
 }else if(title==='교과서 표지 꾸미기 대회'){
  file='textbook-cover-guide.pdf';label='교과서 꾸미기 안내 PDF 다운로드';filename='교과서 꾸미기 안내.pdf';
 }else if(date==='2026-12-30'&&title==='댄스영상 및 졸업영상 마무리 및 제출'){
  file='video-submission-dec30.pdf?v=2';label='① USB 제출 안내 PDF 다운로드';filename='댄스 영상 및 졸업 ① USB 제출 안내.pdf';
  additionalLink=' <a class="guide-download" href="./video-submission-options-dec30.pdf?v=2" download="댄스 영상 및 졸업 영상 제출 방법 안내.pdf">② USB·이메일 제출 방법 PDF 다운로드</a>';
 }else if(title==='댄스영상 제작 회의'||title==='졸업영상 제작 회의'){
  file=title==='댄스영상 제작 회의'?'dance-meeting.pdf':'graduation-meeting.pdf';
  label='회의 기록지 PDF 다운로드';filename=title+' 기록지.pdf';
  additionalLink=' <a class="guide-download" href="./graduation-film-festival.jpg" download="졸업 영상제 규정.jpg">졸업 영상제 규정 JPG 다운로드</a>';
  additionalLink+=' <a class="guide-download" href="./graduation-video-rules-2.pdf" download="졸업영상 규정2.pdf">졸업영상 규정2 PDF 다운로드</a>';
 }else return '';
 return '<a class="guide-download" href="./'+file+'" download="'+filename+'">'+label+'</a>'+additionalLink;
}
function noticeBodyHtml(text){
 let html=escapeText(text).replaceAll('hydrocho@goedu.kr','<a href="mailto:hydrocho@goedu.kr">hydrocho@goedu.kr</a>');
 for(const url of [...[28,30].flatMap(englishLinks),braceletVideo,braceletGuide]){
  html=html.replaceAll(url,'<a href="'+url+'">'+url+'</a>');
 }
 for(const url of ["https://hydrocho.github.io/guide-of-year-end/cinema-safety-dec15.pdf", "https://hydrocho.github.io/guide-of-year-end/cinema-seating-dec15.pdf", "https://kimju.kr/vs/", "https://hydrocho.github.io/guide-of-year-end/ai-games-dec22-guide.pdf", "https://hydrocho.github.io/guide-of-year-end/ai-games-guide.pdf", "https://hydrocho.github.io/guide-of-year-end/dance-meeting.pdf", "https://hydrocho.github.io/guide-of-year-end/graduation-meeting.pdf"]){
  html=html.replaceAll(url,'<a href="'+url+'">'+url+'</a>');
 }
 return html;
}
function renderDailyNotices(){
 const rows=[];
 function addRow(period,title,text,start){
  const body=(title?'<strong class="row-title">'+escapeText(title)+'</strong>':'')
   +(text?'<div>'+noticeBodyHtml(text)+'</div>':'');
  rows.push('<li class="row'+(start && start===active?' selected':'')+'" tabindex="-1" data-start="'+start+'"><div class="period"><span class="period-pill">'+escapeText(period)+'</span></div><div class="notice-body">'+body+'</div></li>');
 }
 const date=dateAt(week,day);
 const overview=currentValue(overviewKey(date))||'';
 el('noticeOverview').textContent=overview;
 el('noticeOverview').hidden=!overview.trim();
 const items=weeks[week][1][day];
 for(const item of items){
  const activity=editedActivity(item,date);
  const lines=[];
  for(const field of ['school','personal','teacher']){
   if(activity[field]?.trim())lines.push('  ['+fieldLabels[field]+'] · '+activity[field].trim());
  }
  if(activity.description?.trim())lines.push(activity.description.replace(/^(?=\\S|[^\\S\\r\\n]+\\S)/gm,'    '));
  if(item.title==='영어단어 공부'&&englishDay(date)){
   const [app,guide]=englishLinks(englishDay(date));
   lines.push('    학습 바로가기  '+app,'    QR 안내 PDF  '+guide);
  }
  if(isBraceletActivity(item.title,date)){
   lines.push('    매듭 영상 바로가기  '+braceletVideo,'    QR 설명서 PDF  '+braceletGuide);
  }
  addRow(item.period,item.title,lines.join('\\n')||'(준비중)',item.start);
 }
 el('dailyNotices').innerHTML=rows.join('');
 el('noticeOverview').parentElement.hidden=!overview.trim();
}
function rtfText(value){
 return value.replace(/\\r\\n?|\\n|[\\\\{}]|[^\\x20-\\x7e]/g,ch=>{
  if(ch==='\\n'||ch[0]==='\\r')return '\\\\line ';
  if('\\\\{}'.includes(ch))return '\\\\'+ch;
  const code=ch.charCodeAt(0);
  return '\\\\u'+(code>32767?code-65536:code)+'?';
 });
}
function noticeClipboardContent(){
 const heading=el('dailyNoticeTitle').textContent;
 const site=el('noticeSite');
 const [guide,reminder]=Array.from(site.querySelectorAll('span'),span=>span.textContent);
 const url=site.querySelector('a').href;
 const plain=[heading];
 const rich=['<p><b style="font-weight:700;color:#0f172a;font-size:18px">'+escapeText(heading)+'</b></p>'];
 const rtf=['{\\\\rtf1\\\\ansi\\\\uc1{\\\\fonttbl{\\\\f0\\\\fnil\\\\fcharset129 Malgun Gothic;}}'
  +'{\\\\colortbl;\\\\red15\\\\green23\\\\blue42;\\\\red15\\\\green118\\\\blue110;\\\\red30\\\\green64\\\\blue175;}'
  +'\\\\f0\\\\fs20{\\\\b\\\\cf1\\\\fs24 '+rtfText(heading)+'}'];
 plain.push(guide+'\\n'+url+'\\n'+reminder);
 rich.push('<p>'+site.innerHTML+'</p>');
 rtf.push('\\\\par\\\\par '+rtfText(guide)+'\\\\line {\\\\field{\\\\*\\\\fldinst HYPERLINK "'+url+'"}{\\\\fldrslt{\\\\ul\\\\cf3 '+rtfText(url)+'}}}\\\\line '+rtfText(reminder));
 const overview=el('noticeOverview').textContent;
 if(overview.trim()){
  plain.push(overview);
  rich.push('<p>'+escapeText(overview).replace(/^ +/gm,spaces=>'&nbsp;'.repeat(spaces.length)).replace(/\\r\\n?|\\n/g,'<br>')+'</p>');
  rtf.push('\\\\par\\\\par '+rtfText(overview));
 }
 for(const row of el('dailyNotices').children){
  const period=row.querySelector('.period-pill').textContent;
  const title=row.querySelector('.row-title')?.textContent||'';
  const label='['+period+']'+(title?' '+title:'');
  const body=row.querySelector('.notice-body > div')?.textContent||'';
  plain.push([label,body].join('\\n'));
  rich.push('<p><b style="font-weight:700;color:#1e40af">'+escapeText(label)+'</b><br>'
   +noticeBodyHtml(body).replace(/^ +/gm,spaces=>'&nbsp;'.repeat(spaces.length)).replace(/\\r\\n?|\\n/g,'<br>')+'</p>');
  rtf.push('\\\\par\\\\par {\\\\b\\\\cf3 '+rtfText(label)+'}\\\\line '+rtfText(body));
 }
 return {'text/plain':plain.join('\\n\\n'),'text/html':rich.join(''),'text/rtf':rtf.join('')+'}'};
}
el('previewNotices').onclick=()=>{
 touched=true;
 renderDailyNotices();
 el('previewStatus').textContent='';
 el('noticePreview').showModal();
};
el('downloadNotices').onclick=()=>{
 const content=noticeClipboardContent();
 const url=URL.createObjectURL(new Blob([content['text/rtf']],{type:'application/rtf'}));
 const link=document.createElement('a');
 link.href=url;
 link.download=dateAt(week,day)+' 일자별 안내 메시지.rtf';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 el('previewStatus').textContent='RTF 파일을 Word에서 열고 전체 선택 후 복사해 붙여넣으세요.';
};
function copyWithEvent(content){
 let written=false;
 function onCopy(event){
  if(!event.clipboardData)return;
  for(const [type,value] of Object.entries(content))event.clipboardData.setData(type,value);
  event.preventDefault();
  written=true;
 }
 document.addEventListener('copy',onCopy);
 try{return document.execCommand('copy') && written}
 finally{document.removeEventListener('copy',onCopy)}
}
el('copyPreview').onclick=el('copyNotices').onclick=async()=>{
 renderDailyNotices();
 const content=noticeClipboardContent();
 const status=el(el('noticePreview').open?'previewStatus':'copyNoticeStatus');
 try{
  if(!navigator.clipboard?.write || !window.ClipboardItem)throw Error();
  const formats={};
  for(const [type,value] of Object.entries(content)){
   if(type==='text/rtf' && !ClipboardItem.supports?.(type))continue;
   formats[type]=new Blob([value],{type});
  }
  await navigator.clipboard.write([new ClipboardItem(formats)]);
 }catch{
  try{
   if(!copyWithEvent(content)){
    await navigator.clipboard.writeText(content['text/plain']);
    status.textContent='일반 텍스트로 복사했습니다.';
    return;
   }
  }catch{
   status.textContent='복사할 수 없습니다. 브라우저의 클립보드 권한을 확인해 주세요.';
   return;
  }
 }
 status.textContent='안내 메시지 전체를 복사했습니다.';
};
document.querySelectorAll('#prizes table').forEach((table,t)=>{
 const section=table.closest('section'),body=table.tBodies[0];
 const headers=Array.from(table.tHead.rows[0].cells,cell=>cell.textContent.trim());
 const title=table.getAttribute('aria-label'),count=section.querySelector('.prize-count');
 const add=document.createElement('button');
 add.type='button';add.className='action';add.textContent='행 추가';
 add.setAttribute('aria-label',title+' 행 추가');
 count.after(add);
 const manage=document.createElement('th');
 manage.scope='col';manage.textContent='관리';manage.className='prize-manage';
 table.tHead.rows[0].append(manage);
 const entries=new Map();
 const orderKey='prize/'+t+'/order';
 baseline.set(orderKey,'');
 historyLabels.set(orderKey,title+' · 행 순서');
 const visibleRows=()=>Array.from(body.rows).filter(row=>!row.hidden);
 function orderedIds(saved){
  return [...new Set([...saved.split(','),...entries.keys()])].filter(id=>entries.has(id));
 }
 function updateCount(){
  const visible=visibleRows();
  count.textContent='총 '+visible.length+(t===0?'개 항목':'개 품목');
  visible.forEach((row,i)=>{
   const entry=entries.get(row.dataset.rowId);
   entry.up.disabled=i===0;entry.down.disabled=i===visible.length-1;
  });
 }
 function trackOrder(){
  const ids=visibleRows().map(row=>row.dataset.rowId).join(',');
  const saved=baseline.get(orderKey);
  const unchanged=orderedIds(saved).filter(id=>!entries.get(id).row.hidden).join(',')===ids;
  changeField(orderKey,unchanged?saved:ids);
 }
 function register(row,id,isNew){
  row.dataset.rowId=id;
  const prefix='prize/'+t+'/'+id+'/',marker=prefix+'row';
  const cells=Array.from(row.cells);
  baseline.set(marker,isNew?'추가 전':'표시');
  const originalName=cells[t===0?1:0].textContent.trim();
  const rowLabel=title+' · '+(isNew?'추가 행':(Number(id)+1)+'행')+(originalName?' · '+originalName:'');
  historyLabels.set(marker,rowLabel+' · 행 상태');
  cells.forEach((cell,c)=>{
   const key=prefix+c;
   baseline.set(key,cell.textContent.trim());
   historyLabels.set(key,rowLabel+' · '+headers[c]);
   cell.contentEditable='plaintext-only';
   cell.setAttribute('aria-label',headers[c]);
   cell.addEventListener('input',()=>changeField(key,cell.innerText));
  });
  const del=document.createElement('button');
  del.type='button';del.className='prize-delete';del.textContent='삭제';
  del.onclick=()=>{
   const name=cells[t===0?1:0].textContent.trim()||'이 행';
   if(!window.confirm(name+' 항목을 삭제할까요? DB 저장을 눌러야 반영됩니다.'))return;
   cells.forEach((_,c)=>pending.delete(prefix+c));
   row.hidden=true;
   if(isNew && baseline.get(marker)==='추가 전'){
    pending.delete(marker);entries.delete(id);row.remove();
   }else changeField(marker,'삭제됨');
   if(pending.has(orderKey))trackOrder();
   persistDraft();updateChangeStatus();updateCount();add.focus();
  };
  function moveButton(direction){
   const button=document.createElement('button'),label=direction<0?'위로 이동':'아래로 이동';
   button.type='button';button.className='prize-move';button.textContent=direction<0?'↑':'↓';
   button.title=label;button.setAttribute('aria-label',label);
   button.onclick=()=>{
    const visible=visibleRows(),other=visible[visible.indexOf(row)+direction];
    if(!other)return;
    if(direction<0)body.insertBefore(row,other);
    else body.insertBefore(other,row);
    trackOrder();updateCount();
    (button.disabled?(direction<0?down:up):button).focus();
   };
   return button;
  }
  const up=moveButton(-1),down=moveButton(1);
  const actions=document.createElement('div');
  actions.className='prize-actions';actions.append(up,down,del);
  const manageCell=row.insertCell();manageCell.className='prize-manage';manageCell.append(actions);
  entries.set(id,{cells,row,prefix,marker,up,down});
  return entries.get(id);
 }
 function append(id){
  const row=body.insertRow();
  headers.forEach(()=>row.insertCell());
  return register(row,id,true);
 }
 Array.from(body.rows).forEach((row,i)=>register(row,String(i),false));
 updateCount();
 add.onclick=()=>{
  const random=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
  const id='n'+Date.now().toString(16).padStart(12,'0')+random;
  const entry=append(id);
  changeField(entry.marker,'추가됨');updateCount();entry.cells[0].focus();
 };
 prizeTables.push({
  formatOrder(value){
   if(!value)return '기본 순서';
   return value.split(',').map((id,i)=>{
    const name=currentValue('prize/'+t+'/'+id+'/'+(t===0?1:0));
    return (i+1)+'. '+(name||'이름 없는 항목');
   }).join('\\n');
  },
  prepare(state){
   const prefix='prize/'+t+'/';
   const ids=Object.keys(state).filter(key=>key.startsWith(prefix)&&key.endsWith('/row'))
    .map(key=>key.split('/')[2]).filter(id=>/^n[0-9a-f]{20}$/.test(id)).sort();
   ids.forEach(id=>{if(!entries.has(id))append(id)});
  },
  refresh(){
   for(const id of orderedIds(currentValue(orderKey)))body.append(entries.get(id).row);
   for(const {row,cells,prefix,marker} of entries.values()){
    row.hidden=currentValue(marker)==='삭제됨';
    cells.forEach((cell,c)=>cell.textContent=currentValue(prefix+c));
   }
   updateCount();
  }
 });
});
const olympicRules=${JSON.stringify(olympicRules)};
function ruleBody(rule){
 const shared=rule.id==='bounce'?'':rule.teamDuel
  ? '<h3>반 편성 및 이동</h3><p>당일 출석 인원을 반으로 나눠 절반은 자기 반에 남고 절반은 대결 반으로 이동합니다. 인원이 부족한 반은 부족한 수만큼 재참여할 학생을 정합니다. 재참여 학생은 첫 대결 뒤 맨 뒤에 서며, 한 사람당 최대 두 번 참여합니다.</p>'
  : '<section><h3>공통 운영 순서와 기록 인정 기준</h3><ol><li>조를 편성하고 같은 도구와 규칙으로 20분간 연습합니다.</li><li>조별 예선에서 대표를 선발합니다. 개인 종목은 조마다 1명을 뽑습니다.</li><li>대표들이 학급 결선(10분)에 참여합니다. 예선은 대표 선발용이며 최종 기록은 결선에서 정합니다.</li><li>기록 인증(10분) 동안 학급 최고 기록과 영상을 함께 제출합니다.</li><li>10개 학급의 기록을 비교해 종목별로 시상합니다.'+(rule.awardMinutes?' 시상 시간은 5분입니다.':'')+'</li></ol><p>결선은 시작부터 끝까지 편집 없이 촬영합니다. 규칙을 위반하거나 성공 여부와 최종 기록이 영상으로 확인되지 않으면 공식 기록으로 인정하지 않습니다. 인증 영상을 기한 내 올리지 않으면 기권입니다.</p></section>';
 return '<p class="rules-goal">'+rule.goal+'</p><dl>'+rule.facts.map(([key,value])=>'<dt>'+key+'</dt><dd>'+value+'</dd>').join('')+'</dl>'
  +(rule.note?'<p>'+rule.note+'</p>':'')+'<h3>경기 방법</h3><ol>'+rule.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>'
  +(rule.diagram?'<section><h3>책상 6개 배치도</h3><img src="olympic-curling-setup.png" alt="책상의 옆면끼리 연결하고 의자를 넣는 쪽을 같은 방향으로 맞춘 배치도. 빨간 선은 출발선, 파란 선은 목표선입니다."></section>':'')
  +(rule.video?'<h3>영상 인증</h3><p>'+rule.video+'</p>':'')+shared
  +(rule.reference?'<p><a href="'+rule.reference+'" target="_blank" rel="noopener noreferrer">경기 방식 참고 영상 보기</a></p>':'')
  +'<footer>미니 올림픽 규칙 · '+rule.page+'</footer>';
}
const ruleTemplates=new Map();
const groupedRules=new Map();
function groupText(parts,values){
 return parts.map(({key,prefix})=>prefix+(values.get(key)??'')).join('\\n');
}
for(const rule of Object.values(olympicRules)){
 const template=document.createElement('template');
 template.innerHTML=ruleBody(rule);
 const register=(field,label,value)=>{
  const key='rule/'+rule.id+'/'+field;
  baseline.set(key,value);
  historyLabels.set(key,'경기 규칙 · '+rule.title+' · '+label);
  return key;
 };
 register('title','종목명',rule.title);
 const mark=(node,field,label)=>{
  if(!node)return;
  node.dataset.ruleField=register(field,label,node.textContent);
  node.setAttribute('aria-label',label);
 };
 const body=template.content;
 mark(body.querySelector('.rules-goal'),'goal','경기 목표');
 body.querySelectorAll('dt').forEach((dt,i)=>{
  mark(dt,'label'+i,'기본 정보 '+(i+1)+' 항목명');
  mark(dt.nextElementSibling,'fact'+i,rule.facts[i][0]);
 });
 body.querySelectorAll('ol > li').forEach(node=>{
  const list=node.parentElement,common=list.parentElement?.tagName==='SECTION';
  const i=Array.from(list.children).indexOf(node);
  mark(node,(common?'common':'step')+i,(common?'운영 순서 ':'경기 방법 ')+(i+1));
 });
 if(rule.note)mark(body.querySelector('dl + p'),'note','안내');
 if(rule.video)mark(body.querySelector('h3 + p'),'video','영상 인증');
 if(rule.teamDuel)mark(body.querySelector('h3 + p'),'teams','반 편성 및 이동');
 mark(body.querySelector('section ol + p'),'record','기록 인정 기준');
 for(const list of body.querySelectorAll('ol')){
  const common=list.parentElement?.tagName==='SECTION';
  const label=common?'공통 운영 순서와 기록 인정 기준':'경기 방법';
  const parts=Array.from(list.children,(li,i)=>({key:li.dataset.ruleField,prefix:(i+1)+'. '}));
  if(common){
   const record=list.nextElementSibling;
   parts.push({key:record.dataset.ruleField,prefix:'\\n'});
   record.remove();
  }
  const key=register(common?'operationsText':'methodText',label,groupText(parts,baseline));
  groupedRules.set(key,parts);
  const box=document.createElement('textarea');
  box.className='rules-text';
  box.dataset.ruleField=key;
  box.setAttribute('aria-label',label);
  list.replaceWith(box);
 }
 ruleTemplates.set(rule.id,template);
}
const originalValues=new Map(baseline);
const historyDate=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'medium'});
let historyRequest=0,historyCursor=null,hasMore=false,selectedEntry;
const historyDialog=el('historyDialog');
function showHistoryList(){
 historyRequest++;
 el('historyTitle').textContent='DB 수정 목록';
 el('historyDetail').hidden=true;
 el('historyBack').hidden=true;
 el('historyList').hidden=false;
 el('historyMore').hidden=!hasMore;
 el('historyMessage').textContent='';
 selectedEntry?.focus();
}
async function showHistoryDetail(record,button){
 const request=++historyRequest;
 selectedEntry=button;
 el('historyTitle').textContent='수정 상세';
 el('historyList').hidden=true;
 el('historyMore').hidden=true;
 el('historyDetail').replaceChildren();
 el('historyDetail').hidden=false;
 el('historyBack').hidden=false;
 el('historyBack').focus();
 el('historyMessage').textContent='수정 내용을 불러오는 중…';
 try{
  const changes=await dbRpc('detail',{target_version:record.version});
  if(request!==historyRequest)return;
  el('historyMessage').textContent=record.editor_name+' · '+historyDate.format(new Date(record.saved_at));
  for(const [key,change] of Object.entries(changes)){
   const heading=document.createElement('h3'),values=document.createElement('dl');
   heading.textContent=historyLabels.get(key)??key;
   const previous=change.legacy&&groupedRules.has(key)
    ?groupText(groupedRules.get(key),new Map([...originalValues,...Object.entries(change.legacy)]))
    :change.before??originalValues.get(key);
   for(const [label,value] of [['수정 전',previous],['수정 후',change.after]]){
    const term=document.createElement('dt'),description=document.createElement('dd');
    term.textContent=label;
    description.textContent=key.endsWith('/order')?prizeTables[Number(key.split('/')[1])].formatOrder(value):value==null?'기록 없음':value||'(빈 값)';
    values.append(term,description);
   }
   el('historyDetail').append(heading,values);
  }
 }catch{if(request===historyRequest)el('historyMessage').textContent='상세 내용을 불러오지 못했습니다. 목록에서 다시 선택해 주세요.'}
}
async function loadHistory(){
 const request=++historyRequest;
 el('historyMore').hidden=true;
 el('historyMessage').textContent='수정 목록을 불러오는 중…';
 try{
  const records=await dbRpc('history',{before_version:historyCursor});
  if(request!==historyRequest)return;
  for(const record of records){
   const button=document.createElement('button'),name=document.createElement('strong'),meta=document.createElement('span');
   button.className='history-entry';
   name.textContent=record.editor_name;
   meta.textContent=historyDate.format(new Date(record.saved_at))+' · '+record.field_count+'개 항목';
   button.append(name,meta);
   button.onclick=()=>showHistoryDetail(record,button);
   el('historyList').append(button);
   historyCursor=record.version;
  }
  hasMore=records.length===30;
  el('historyMore').hidden=!hasMore;
  el('historyMessage').textContent=historyCursor===null?'아직 저장된 수정 이력이 없습니다.':'';
 }catch{
  if(request!==historyRequest)return;
  el('historyMessage').textContent='수정 목록을 불러오지 못했습니다.';
  el('historyMore').hidden=false;
  el('historyMore').textContent='다시 시도';
 }
}
el('dbHistory').onclick=()=>{
 selectedEntry=null;historyCursor=null;hasMore=false;
 el('historyList').replaceChildren();
 el('historyMore').textContent='이전 기록 더 보기';
 showHistoryList();historyDialog.showModal();loadHistory();
};
el('historyMore').onclick=()=>{el('historyMore').textContent='이전 기록 더 보기';loadHistory()};
el('historyBack').onclick=showHistoryList;
el('historyClose').onclick=()=>historyDialog.close();
historyDialog.onclose=()=>{historyRequest++};
function editedActivity(item,date){
 const result={...item};
 for(const field of Object.keys(fieldLabels)){
  result[field]=currentValue(activityKey(date,item,field));
 }
 return result;
}
function updateChangeStatus(){
 const changed=pending.size>0;
 el('changeStatus').textContent=changed?'수정 사항 있음':'수정 사항 없음';
 el('changeStatus').dataset.changed=String(changed);
 el('dbSave').disabled=!changed||saving;
 el('discardDraft').hidden=!changed;
}
const publicKey='sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
async function dbRpc(name,args){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),name==='save'?20000:10000);
 try{
  const response=await fetch('https://evvdcntejoxrhtnorwhh.supabase.co/rest/v1/rpc/year_end_2026_'+name,{
   method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},
   body:JSON.stringify(args),signal:controller.signal,cache:'no-store'
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||data===null)throw Object.assign(new Error(data?.message||'DB request failed'),{status:response.status,code:data?.code});
  return data;
 }finally{clearTimeout(timer)}
}
function applySnapshot(snapshot){
 displayedSnapshot=snapshot;
 const {version,state}=snapshot;
 dbVersion=version;
 prizeTables.forEach(table=>table.prepare({...state,...Object.fromEntries(pending)}));
 for(const [key,value] of Object.entries(state)){
  // The former reading period used slot 1 before the Dec 31 timetable changed.
  if(key==='activity/2026-12-31/1/description' && value.startsWith('(1) 학생이 각자 준비한 책을 조용히 읽게 합니다.'))continue;
  // Ignore the old Classcard text but keep subsequent edits.
  if((key==='activity/2026-12-28/3/description'||key==='activity/2026-12-30/2/description')
     && value===${JSON.stringify(snapshot.state['activity/2026-12-28/3/description'])})continue;
  if(baseline.has(key))baseline.set(key,value);
 }
 prizeTables.forEach(table=>table.refresh());
 el('memoText').value=currentValue('memo');
 renderDailyNotices();
 for(const [key,parts] of groupedRules){
  if(!Object.hasOwn(state,key))baseline.set(key,groupText(parts,baseline));
 }
}
function transientError(error){
 return error.name==='AbortError'||error instanceof TypeError||error.status>=500||error.status===408||error.status===200;
}
async function saveRevision(args){
 try{return await dbRpc('save',args)}
 catch(error){
  if(!transientError(error))throw error;
  el('fileStatus').textContent='저장 응답을 받지 못해 DB에서 확인 중입니다.';
  const latest=await dbRpc('read',{});
  if(!validSnapshot(latest)||latest.version<args.base_version)throw error;
  if(latest.version>args.base_version)throw Error('year_end_version_conflict');
  // The server checks the base version under lock, including on retry.
  return dbRpc('save',args);
 }
}
function saveFailure(error){
 if(error.name==='AbortError')return 'DB 응답 시간이 초과되었습니다.';
 if(error instanceof TypeError)return 'DB에 연결할 수 없습니다. 네트워크를 확인해 주세요.';
 if(error.message==='Invalid year-end field')return '저장할 수 없는 항목이 있습니다. 각 항목은 16,000자까지 입력할 수 있습니다.';
 if(error.message==='Invalid year-end revision')return '작성자 이름과 전체 수정 분량을 확인해 주세요.';
 if(error.message==='Latest revision unavailable')return 'DB의 최신 저장본을 확인하지 못했습니다.';
 return 'DB 저장 오류 ('+[error.status,error.code].filter(Boolean).join(' / ')+').';
}
// A stale submission must be reviewed against the current revision before another write.
let needsRevisionCheck=false;
async function reviewRevision(){
 needsRevisionCheck=true;
 const latest=await dbRpc('read',{});
 if(!validSnapshot(latest)||latest.version<=dbVersion)throw Error('Latest revision unavailable');
 cacheSnapshot(latest);
 const conflicts=[];
 for(const [key,value] of pending){
  if(latest.state[key]===value)continue;
  const before=displayedSnapshot.state;
  const row=key.startsWith('prize/')?key.split('/').slice(0,3).join('/')+'/row':null;
  if(row && latest.state[row]==='삭제됨' && before[row]!=='삭제됨'){
   el('fileStatus').textContent='다른 사용자가 수정 중인 행을 삭제했습니다. 임시 수정은 유지됩니다. 수정 내용을 복사한 뒤 최신 저장본에서 확인하세요.';
   return;
  }
  if(latest.state[key]!==before[key])conflicts.push(historyLabels.get(key)||key);
 }
 if(conflicts.length && !window.confirm('같은 항목이 DB에서도 변경되었습니다.\\n'+conflicts.join('\\n')+'\\n\\n확인하면 최신본 위에 내 수정을 임시로 유지합니다. 이후 DB 저장을 누르면 해당 항목을 덮어씁니다. 취소하면 현재 편집 화면을 유지합니다.')){
  el('fileStatus').textContent='저장하지 않았습니다. 같은 항목의 변경 내용을 DB 수정 목록에서 확인하세요. 임시 수정은 유지됩니다.';
  return;
 }
 for(const [key,value] of pending)if(latest.state[key]===value)pending.delete(key);
 applySnapshot(latest);
 needsRevisionCheck=false;
 const stored=persistDraft();
 render();
 if(linkedActivity)renderLinkedActivity();
 el('fileStatus').textContent=!pending.size?'이미 최신 저장본에 반영된 내용입니다.':
  stored?'최신 저장본에 임시 수정을 반영했습니다. 내용을 확인한 후 DB 저장을 다시 눌러 주세요.':
  '최신본을 불러왔지만 임시 저장에 실패했습니다. 화면을 닫기 전에 수정 내용을 복사하세요.';
}
el('discardDraft').onclick=()=>{
 if(!window.confirm('이 탭의 수정을 취소하고 최신 저장본을 열까요?'))return;
 pending.clear();persistDraft();location.reload();
};
el('dbSave').onclick=()=>{
 el('editorName').value='';
 el('savePassword').value='';
 el('passwordHint').hidden=true;
 el('editorName').setCustomValidity('');
 el('confirmSave').disabled=true;
 el('nameDialog').showModal();
};
el('nameDialog').onclose=()=>{el('savePassword').value=''};
el('cancelSave').onclick=()=>el('nameDialog').close();
el('nameDialog').oncancel=event=>{if(saving)event.preventDefault()};
el('nameForm').oninput=()=>{
 const input=el('editorName');
 input.setCustomValidity('');
 el('confirmSave').disabled=saving||!input.value.trim()||!el('savePassword').value;
};
el('nameForm').onsubmit=async event=>{
 event.preventDefault();
 const input=el('editorName'),editor=input.value.trim();
 if(!editor){input.setCustomValidity('이름을 입력해 주세요.');input.reportValidity();return}
 if(saving||!pending.size)return;
 const password=el('savePassword');
 if(!password.value)return;
 el('passwordHint').hidden=true;
 saving=true;
 el('cancelSave').disabled=el('confirmSave').disabled=true;
 try{
  const cached=readStored(cacheKey);
  if(needsRevisionCheck || (validSnapshot(cached)&&cached.version>dbVersion)){
   await reviewRevision();
   return;
  }
  el('fileStatus').textContent='DB에 저장 중입니다.';
  const data=await saveRevision({base_version:dbVersion,editor,delta:Object.fromEntries(pending),save_password:password.value});
  if(data.version!==dbVersion+1)throw Error('Latest revision unavailable');
  dbVersion=data.version;
  for(const [key,value] of pending)baseline.set(key,value);
  displayedSnapshot={version:dbVersion,state:{...displayedSnapshot.state,...Object.fromEntries(pending)}};
  cacheSnapshot(displayedSnapshot);
  pending.clear();
  persistDraft();
  el('fileStatus').textContent=editor+' 님의 변경 사항을 DB에 저장했습니다.';
 }catch(error){
  if(error.message==='year_end_invalid_password'){
   password.value='';
   el('passwordHint').hidden=false;
   password.focus();
   return;
  }
  if(error.message==='year_end_version_conflict'){
   try{await reviewRevision();return}catch(reviewError){error=reviewError}
  }
  el('fileStatus').textContent=saveFailure(error)+' 편집 내용을 유지합니다. 다시 시도해 주세요.';
 }finally{
  saving=false;
  el('cancelSave').disabled=false;
  if(el('passwordHint').hidden)el('nameDialog').close();
  updateChangeStatus();
 }
};
const rows=el('rows');
function selectActivityRow(event){
 const row=event.target.closest('article[data-start]');
 if(!row)return;
 touched=true;
 const start=Number(row.dataset.start);
 if(active===start)return;
 active=start;
 rows.querySelector('.row.selected')?.classList.remove('selected');
 row.classList.add('selected');
 renderTimetable();
}
rows.addEventListener('focusin',selectActivityRow);
rows.addEventListener('click',selectActivityRow);
rows.oninput=event=>{
 const field=event.target;
 if(!field.matches('textarea[data-field]'))return;
 const row=field.closest('article'),start=Number(row.dataset.start);
 const item=weeks[week][1][day].find(entry=>entry.start===start);
 changeField(activityKey(dateAt(week,day),item,field.dataset.field),field.value);
};
function fieldMarkup(item,field){
 const placeholder = field==='description' ? '활동 진행 방법을 입력하세요'
                   : field==='school' ? '제공 물품 없음'
                   : '개인 준비물 없음';
 return '<textarea rows=\"1\" data-field=\"'+field+'\" placeholder=\"'+placeholder+'\" aria-label=\"'+escapeText(item.period+' '+item.title+' '+fieldLabels[field])+'\">'+escapeText(item[field])+'</textarea>';
}
function escapeText(value){
 return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;');
}
const scheduledDates=new Map();
weeks.forEach(([,days],w)=>days.forEach((items,d)=>{
 if(items.length)scheduledDates.set(dateAt(w,d),[w,d]);
}));
const calendarStart=Date.UTC(2026,11,6);
const calendarEnd=Date.UTC(2027,0,9);
function renderCalendar(){
 const cells=[...'일월화수목금토'].map((v,i)=>'<span class=\"cal-dow '+(i===0?'sun':i===6?'sat':'')+'\">'+v+'</span>');
 for(let time=calendarStart;time<=calendarEnd;time+=86400000){
  const date=new Date(time);
  const iso=date.toISOString().slice(0,10);
  const number=date.getUTCDate();
  const label=iso==='2026-12-07'?'12/7':number;
  const isScheduled=scheduledDates.has(iso);
  const isSelected=dateAt(week,day)===iso;
  const dowNum=date.getUTCDay();
  const classes=['cal-day', dowNum===0?'sun':dowNum===6?'sat':'', isScheduled?'has-event':'', isSelected?'selected':''].filter(Boolean).join(' ');
  const attrs=isScheduled?'data-date=\"'+iso+'\" aria-pressed=\"'+isSelected+'\"':'disabled';
  cells.push('<button class=\"'+classes+'\" '+attrs+' aria-label=\"'+iso+'\">'+label+'</button>');
 }
 el('calendarDays').innerHTML=cells.join('');
}
el('calendarDays').onclick=event=>{
 const button=event.target.closest('button[data-date]');if(!button)return;
 touched=true;[week,day]=scheduledDates.get(button.dataset.date);active=0;
 render();
 el('calendarDays').querySelector('[aria-pressed=\"true\"]').focus({preventScroll:true});
};
function showRules(title){
 const rule=olympicRules[title];
 if(!rule)return;
 const titleField=el('ruleName');
 titleField.dataset.ruleField='rule/'+rule.id+'/title';
 titleField.textContent=currentValue(titleField.dataset.ruleField);
 const content=ruleTemplates.get(rule.id).content.cloneNode(true);
 for(const field of content.querySelectorAll('[data-rule-field]')){
  const value=currentValue(field.dataset.ruleField);
  if(field.tagName==='TEXTAREA')field.value=value;
  else{field.contentEditable='plaintext-only';field.textContent=value}
 }
 el('rulesBody').replaceChildren(content);
 el('rulesDialog').showModal();
 el('rulesDialog').scrollTop=0;
}
el('rulesDialog').addEventListener('input',event=>{
 const field=event.target.closest('[data-rule-field]');
 if(field)changeField(field.dataset.ruleField,field.tagName==='TEXTAREA'?field.value:field.innerText);
});
el('rulesClose').onclick=()=>el('rulesDialog').close();
rows.addEventListener('click',event=>{
 const button=event.target.closest('button[data-rule]');
 if(button)showRules(button.dataset.rule);
});
function scheduleCategory(item){
 if(item.title==='독서활동')return 'reading';
 if(/시청|영화 감상/.test(item.title))return 'screening';
 if(/미니올림픽|스포츠|AI 게임 대결/.test(item.title))return 'sport';
 return item.type||'study';
}
// Assign each activity one shade across dates, accounting for its same-category neighbours.
const neighbours=new Map(),scheduleTones=new Map();
for(const [,days] of weeks){
 for(const items of days){
  let previous;
  for(const item of items){
   if(!neighbours.has(item.title))neighbours.set(item.title,new Set());
   if(previous && previous.title!==item.title && scheduleCategory(previous)===scheduleCategory(item)){
    neighbours.get(item.title).add(previous.title);
    neighbours.get(previous.title).add(item.title);
   }
   previous=item;
  }
 }
}
for(const [title,adjacent] of [...neighbours].sort((a,b)=>b[1].size-a[1].size)){
 const used=new Set([...adjacent].map(name=>scheduleTones.get(name)));
 let tone=0;
 while(used.has(tone))tone++;
 scheduleTones.set(title,tone);
}
let weeklyView=document.querySelector('.schedule-mode input:checked').value==='weekly';
document.querySelector('.schedule-mode').onchange=event=>{
 weeklyView=event.target.value==='weekly';
 if(el('grid').rows.length)renderTimetable();
};
function timetableRow(d,periodCount){
 const items=weeks[week][1][d]||[];
 const iso=dateAt(week,d),label=Number(iso.slice(5,7))+'/'+Number(iso.slice(8))+' ('+dow[d]+')';
 let cells='';
 if(weeklyView){
  const dateControl=items.length?'<button type="button" class="week-date" data-day="'+d+'" data-period="'+items[0].start+'" aria-pressed="'+(d===day)+'" aria-label="'+label+' 첫 교시 활동 보기">'+label+'</button>':label;
  cells='<th scope="row">'+dateControl+'</th>';
 }
 let next=1;
 for(const item of items){
  cells+='<td class="empty">–</td>'.repeat(item.start-next);
  const selected=d===day&&active===item.start;
  const range=item.span>1?item.start+'~'+(item.start+item.span-1)+'교시':'';
  const style=scheduleCategory(item)+' tone-'+scheduleTones.get(item.title);
  cells+='<td colspan="'+item.span+'"><button class="slot '+style+'" data-day="'+d+'" data-period="'+item.start+'" aria-pressed="'+selected+'" aria-label="'+label+' '+escapeText((range||item.period)+' '+item.title)+'">'+escapeText(item.title)+'</button></td>';
  next=item.start+item.span;
 }
 cells+=items.length?'<td class="empty">–</td>'.repeat(periodCount+1-next):'<td colspan="'+periodCount+'" class="empty">일정 없음</td>';
 return '<tr'+(d===day?' class="chosen-day"':'')+'>'+cells+'</tr>';
}
el('printWeek').onclick=()=>{
 const days=weeks[week][1];
 const rows=days.map((items,d)=>{
  const weekday=dow[d];
  const cells=[];
  let period=1;
  for(const item of items){
   while(period<item.start){cells.push('<td class="vacant"></td>');period++}
   cells.push('<td class="'+scheduleCategory(item)+'" colspan="'+item.span+'">'+escapeText(item.title)+'</td>');
   period=item.start+item.span;
  }
  if(!items.length)cells.push('<td colspan="7">일정 없음</td>');
  else while(period<=7){cells.push('<td class="vacant"></td>');period++}
  return '<tr><th scope="row">'+short(dateAt(week,d))+' ('+weekday+')</th>'+cells.join('')+'</tr>';
 });
 const headings=Array.from({length:7},(_,i)=>'<th scope="col">'+(i+1)+'교시</th>');
 el('printWeekTable').innerHTML='<thead><tr><th scope="col">일자</th>'+headings.join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody>';
 el('printWeekRange').textContent=dateAt(week,0)+' ~ '+dateAt(week,days.length-1);
 document.body.classList.add('print-weekly');
 window.print();
};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-weekly'));
function renderTimetable(){
 const grid=el('grid');
 grid.classList.toggle('weekly',weeklyView);
 grid.setAttribute('aria-label',weeklyView?'주간 시간표':'일일 시간표');
 const days=weeks[week][1];
 const last=days[day]?.at(-1);
 const periodCount=weeklyView||!last?7:last.start+last.span-1;
 const headings=Array.from({length:periodCount},(_,i)=>'<th scope="col">'+(i+1)+'교시</th>').join('');
 grid.innerHTML='<thead><tr>'+(weeklyView?'<th scope="col">날짜</th>':'')+headings+'</tr></thead><tbody>'
  +(weeklyView?days.map((_,d)=>timetableRow(d,periodCount)).join(''):timetableRow(day,periodCount))+'</tbody>';
}
const areaStyles={'예술(A)':'creative','독서·예술(R·A)':'creative','스포츠(S)':'event','연계 활동':'event','공휴일':'holiday'};
function render(){
 updateChangeStatus();
 const dailyEntries=weeks[week][1];
 const iso=dateAt(week,day);
 el('copyNoticeStatus').textContent='';
 el('copyNotices').disabled=el('previewNotices').disabled=!dailyEntries[day].length;
 el('dayOverview').disabled=!dailyEntries[day].length;
 el('dayOverview').value=currentValue(overviewKey(iso))||'';
 el('range').textContent=iso.slice(0,4)+'년 '+Number(iso.slice(5,7))+'월 '+Number(iso.slice(8))+'일 ('+dow[day]+')';
 el('dailyNoticeTitle').textContent=el('range').textContent+' · 일자별 안내 메시지';
 renderCalendar();
 renderTimetable();
 renderDailyNotices();
 el('dayTitle').textContent='교시별 활동 안내'+(week===1 && day<2?' · 지필평가':'');
 el('rows').innerHTML=dailyEntries[day].map(base=>{
  const e=editedActivity(base,iso);
  const badgeStyle=areaStyles[e.area]||'default';
  const typeTag='<span class="tag tag-'+badgeStyle+'"><span class="tag-dot"></span>'+escapeText(e.area)+'</span>';
  return '<article tabindex=\"-1\" data-start=\"'+e.start+'\" id=\"item-'+e.start+'\" class=\"row '+(active===e.start?'selected':'')+'\">'
   +'<div class=\"period\">'
     +'<div class=\"period-pill\">'+escapeText(e.period)+'</div>'
   +'</div>'
   +'<div class=\"row-main\">'
     +'<div class=\"row-title-bar\">'
       +'<strong class=\"row-title\">'+escapeText(e.title)+'</strong>'
       +typeTag
       +activityDownload(e.title,iso)
     +'</div>'
     +'<div class=\"desc-box\">'
       +fieldMarkup(e,'description')
     +'</div>'
   +'</div>'
   +'<div class=\"sup\">'
     +'<div class=\"sup-card school-card\">'
       +'<b class=\"sup-label\">'
         +'<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 19.5A2.5 2.5 0 0 1 6.5 17H20\"></path><path d=\"M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z\"></path></svg>'
         +'교무실 수령'
       +'</b>'
       +fieldMarkup(e,'school')
     +'</div>'
     +['personal','teacher'].map(field=>
      '<div class=\"sup-card personal-card\">'
       +'<b class=\"sup-label\">'
         +'<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"7\" width=\"20\" height=\"14\" rx=\"2\" ry=\"2\"></rect><path d=\"M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"></path></svg>'
         +fieldLabels[field]
       +'</b>'
       +fieldMarkup(e,field)
     +'</div>').join('')
   +'</div>'
   +'</article>';
 }).join('');
}
el('grid').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 touched=true;day=Number(btn.dataset.day);active=Number(btn.dataset.period||0);render();
 const target=active?el('item-'+active):el('details');
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
};
function activityLabel(date,period){
 return Number(date.slice(5,7))+'월 '+Number(date.slice(8))+'일 '+period+'교시';
}
let linkedActivity=null;
function renderLinkedActivity(){
 const {date,period,item}=linkedActivity;
 const activity=editedActivity(item,date);
 el('activityDate').textContent=activityLabel(date,period)+(item.span>1?' · '+item.period:'');
 el('activityTitle').textContent=item.title;
 el('activityContent').innerHTML=Object.keys(fieldLabels).filter(field=>activity[field]?.trim())
  .map(field=>'<strong>'+fieldLabels[field]+'</strong><p>'+noticeBodyHtml(activity[field])+'</p>').join('')||'<p>준비중</p>';
 el('activityContent').insertAdjacentHTML('beforeend',activityDownload(item.title,date));
}
function openLinkedActivity(){
 const params=new URLSearchParams(location.hash.slice(1));
 const date=params.get('date'),period=Number(params.get('period'));
 const indices=scheduledDates.get(date);
 const item=indices && Number.isInteger(period) && weeks[indices[0]][1][indices[1]].find(e=>period>=e.start && period<e.start+e.span);
 if(!item){
  linkedActivity=null;
  if(el('activityDialog').open)el('activityDialog').close();
  return false;
 }
 if(el('noticePreview').open)el('noticePreview').close();
 linkedActivity={date,period,item};
 [week,day]=indices;
 active=item.start;
 selectView(el('schedule-tab'));
 render();
 renderLinkedActivity();
 if(!el('activityDialog').open)el('activityDialog').showModal();
 return true;
}
window.addEventListener('hashchange',openLinkedActivity);
el('activityDialog').addEventListener('close',()=>{
 if(!linkedActivity)return;
 linkedActivity=null;
 history.replaceState(history.state,'',location.href.split('#')[0]);
 el('item-'+active)?.focus({preventScroll:true});
});
function initialize(date){
 if(touched)return;
 const iso=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const dates=Array.from(scheduledDates.keys()).sort();
 const selected=dates.find(dateKey=>dateKey>=iso)??dates[dates.length-1];
 if(!selected){
  el('range').textContent='등록된 일정이 없습니다.';
  renderCalendar();
  return;
 }
 [week,day]=scheduledDates.get(selected);
 render();
}
async function checkTime(){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),3500);
 let networkDate;
 try{
  const response=await fetch('https://worldtimeapi.org/api/timezone/Asia/Seoul',{signal:controller.signal,cache:'no-store'});
  if(response.ok){
   const data=await response.json();
   if(typeof data.datetime==='string'){
    const date=new Date(data.datetime);
    if(Number.isFinite(date.getTime()))networkDate=date;
   }
  }
 }catch{
  // Offline or timed out: use the device clock in the same Seoul time zone.
 }finally{
  clearTimeout(timeout);
 }
 return networkDate??new Date();
}
async function openSchedule(embedded){
 const cached=readStored(cacheKey),draft=readStored(draftKey);
 const available=validSnapshot(cached)&&cached.version>embedded.version?cached:embedded;
 const restoring=validSnapshot(draft?.base)&&draft.delta&&typeof draft.delta==='object'&&Object.values(draft.delta).every(v=>typeof v==='string');
 if(restoring)for(const [key,value] of Object.entries(draft.delta)){
  const field=key.replace('activity/2026-12-29/8/','activity/2026-12-29/7/');
  pending.set(field,value);
 }
 applySnapshot(restoring?draft.base:available);
 if(!openLinkedActivity())initialize(new Date());
 if(restoring)el('fileStatus').textContent='이 탭의 임시 수정을 복원했습니다.';
 checkTime().then(date=>{if(!linkedActivity&&!touched&&!pending.size&&!document.activeElement?.matches('textarea,input,[contenteditable]'))initialize(date)});
 try{
  const latest=await dbRpc('read',{});
  if(!validSnapshot(latest))throw Error('Invalid snapshot');
  cacheSnapshot(latest);
  if(latest.version<=dbVersion)return;
  if(touched||pending.size||document.activeElement?.matches('textarea,input,[contenteditable]')){
   el('fileStatus').textContent=pending.size?'DB에 새 저장본이 있습니다. 이 탭의 임시 수정을 유지합니다.':'새 저장본이 있습니다. 새로고침하면 표시됩니다.';
   return;
  }
  applySnapshot(latest);render();
  if(linkedActivity)renderLinkedActivity();
 }catch{
  el('fileStatus').textContent='DB 연결 없이 저장본을 표시합니다.'+(pending.size?' 이 탭의 임시 수정을 유지합니다.':'');
 }
}
openSchedule(${JSON.stringify(snapshot).replace(/</g,'\\u003c')});
</script>
</body>
</html>
`;

fs.writeFileSync('index.html', cleanHtml, 'utf-8');
console.log('Successfully written clean index.html! File size:', cleanHtml.length);
