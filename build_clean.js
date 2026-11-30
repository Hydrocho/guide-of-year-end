const fs = require('fs');

const currentHtml = fs.readFileSync('index.html', 'utf-8');
const match = currentHtml.match(/(const weeks\s*=\s*\[[\s\S]*?\];)\s*const dow\s*=/);
if (!match) {
  console.error('Could not extract weeks array!');
  process.exit(1);
}
const weeksBlock = match[1];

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
.view-toolbar .save-controls { margin: 0 0 4px auto; }
.view-tabs {
  display: flex;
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
.date-header-group {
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
  height: 100%;
  min-height: 52px;
  border-radius: 9px;
  border: 1px solid transparent;
  padding: 8px 6px;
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
  background: #f0f7ff;
  color: #0369a1;
  border-color: #bae6fd;
}
.slot:hover {
  background: #e0f2fe;
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(3, 105, 161, 0.15);
}
.slot[aria-pressed="true"] {
  background: #0284c7;
  color: white;
  border-color: #0369a1;
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.35);
  transform: translateY(-1px);
}
.slot.creative {
  background: var(--creative-bg);
  color: var(--creative-text);
  border-color: var(--creative-border);
}
.slot.creative:hover {
  background: #f3e8ff;
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(124, 58, 237, 0.15);
}
.slot.creative[aria-pressed="true"] {
  background: #7c3aed;
  color: white;
  border-color: #6d28d9;
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.35);
  transform: translateY(-1px);
}
.slot.event {
  background: var(--event-bg);
  color: var(--event-text);
  border-color: var(--event-border);
}
.slot.event:hover {
  background: #dcfce7;
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(22, 163, 74, 0.15);
}
.slot.event[aria-pressed="true"] {
  background: #16a34a;
  color: white;
  border-color: #15803d;
  box-shadow: 0 4px 14px rgba(22, 163, 74, 0.35);
  transform: translateY(-1px);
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
#dayTitle {
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.03em;
  margin: 0;
}
/* Activity rows */
#rows {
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
.row + .row { border-top: 1px solid var(--border-subtle); }
.row.selected {
  background: #f5f9ff;
  box-shadow: inset 3px 0 var(--primary);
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

.prize-table td[contenteditable] { cursor: text; }
.prize-table td[contenteditable]:focus {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
  background: var(--primary-light);
}

#nameDialog { border: 1px solid var(--border-subtle); border-radius: 8px; padding: 20px; color: var(--text-main); }
#nameDialog::backdrop { background: rgb(15 23 42 / 30%); }
#nameForm { display: grid; gap: 10px; }
#nameTitle { font-size: 1.1rem; margin: 0; }
#editorName { font: inherit; padding: 6px; border: 1px solid #94a3b8; border-radius: 4px; }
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
      일일 시간표
    </button>
    <button type="button" class="view-tab" role="tab" id="prizes-tab" aria-controls="prizes" aria-selected="false" tabindex="-1">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="8" r="7"></circle>
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
      </svg>
      상품 배분 계획
    </button>
  </div>

        <div class="save-controls">
          <span id="changeStatus" role="status" aria-atomic="true"></span>
          <button class="action" id="dbHistory" aria-haspopup="dialog">DB 수정 확인</button>
          <button class="action" id="dbSave" disabled>DB 저장</button>
        </div>
  </div>
  <dialog id="nameDialog" aria-labelledby="nameTitle">
    <form id="nameForm">
      <h2 id="nameTitle">변경 사항 저장</h2>
      <label for="editorName">작성자 이름 (필수)</label>
      <input id="editorName" type="text" required maxlength="60" autofocus>
      <div class="dialog-actions">
        <button class="action" id="cancelSave" type="button">취소</button>
        <button class="action" id="confirmSave" type="submit" disabled>저장</button>
      </div>
    </form>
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
          <div class="calendar-icon-chip">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h2 id="range" aria-live="polite"></h2>
        </div>
      </div>
      <div class="scroll"><table aria-label="학년말 프로그램 일일 시간표" id="grid"></table></div>
    </div>

    <section class="details" id="details" tabindex="-1">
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
      <div id="rows"></div>
    </section>
  </div>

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
</main>

<script>
const viewTabs = Array.from(document.querySelectorAll('.view-tab'));
function selectView(selected) {
  for (const tab of viewTabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}
viewTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectView(tab));
  tab.addEventListener('keydown', event => {
    const targets = {ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = viewTabs[targets[event.key]];
    selectView(next);
    next.focus();
  });
});

'use strict';
` + weeksBlock + `
const dow=['월','화','수','목','금'];
const el=id=>document.getElementById(id);
function dateAt(w,d){const t=new Date(weeks[w][0]+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10)}
function short(iso){return Number(iso.slice(5,7))+'. '+Number(iso.slice(8))+'.'}
let week=0,day=0,active=0,touched=false;
const baseline=new Map();
const historyLabels=new Map();
const pending=new Map();
const prizeCells=new Map();
let dbVersion=0, saving=false;
function currentValue(key){
 return pending.has(key)?pending.get(key):baseline.get(key);
}
function changeField(key,value){
 if(value===baseline.get(key))pending.delete(key);
 else pending.set(key,value);
 el('fileStatus').textContent='';
 updateChangeStatus();
}
weeks.forEach(([,days],w)=>days.forEach((items,d)=>items.forEach(item=>{
 for(const field of ['description','school','personal']){
  const date=dateAt(w,d),key='activity/'+date+'/'+item.start+'/'+field;
  baseline.set(key,item[field]);
  historyLabels.set(key,[date,item.period,item.title,{description:'진행 방법',school:'학교 제공',personal:'개인 준비'}[field]].join(' · '));
 }
})));
document.querySelectorAll('#prizes table').forEach((table,t)=>{
 const headers=Array.from(table.tHead.rows[0].cells,cell=>cell.textContent.trim());
 Array.from(table.tBodies[0].rows).forEach((row,r)=>{
  Array.from(row.cells).forEach((cell,c)=>{
   const key='prize/'+t+'/'+r+'/'+c,heading=headers[c];
   baseline.set(key,cell.textContent.trim());
   historyLabels.set(key,[table.getAttribute('aria-label'),(r+1)+'행',row.cells[t===0?1:0].textContent.trim(),heading].join(' · '));
   prizeCells.set(key,cell);
   cell.contentEditable='plaintext-only';
   cell.setAttribute('aria-label',heading);
   cell.addEventListener('input',()=>changeField(key,cell.innerText));
  });
 });
});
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
   for(const [label,value] of [['수정 전',change.before??originalValues.get(key)],['수정 후',change.after]]){
    const term=document.createElement('dt'),description=document.createElement('dd');
    term.textContent=label;
    description.textContent=value==null?'기록 없음':value||'(빈 값)';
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
 for(const field of ['description','school','personal']){
  result[field]=currentValue('activity/'+date+'/'+item.start+'/'+field);
 }
 return result;
}
function updateChangeStatus(){
 const changed=pending.size>0;
 el('changeStatus').textContent=changed?'수정 사항 있음':'수정 사항 없음';
 el('changeStatus').dataset.changed=String(changed);
 el('dbSave').disabled=!changed||saving;
}
const publicKey='sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
async function dbRpc(name,args){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch('https://evvdcntejoxrhtnorwhh.supabase.co/rest/v1/rpc/year_end_2026_'+name,{
   method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},
   body:JSON.stringify(args),signal:controller.signal,cache:'no-store'
  });
  const data=await response.json();
  if(!response.ok)throw Error(data.message||'DB request failed');
  return data;
 }finally{clearTimeout(timer)}
}
async function loadShared(){
 const main=document.querySelector('main');
 main.inert=true;
 try{
  const data=await dbRpc('read',{});
  dbVersion=data.version;
  for(const [key,value] of Object.entries(data.state)){
   if(!baseline.has(key))continue;
   baseline.set(key,value);
   if(prizeCells.has(key))prizeCells.get(key).textContent=value;
  }
  if(rows.childElementCount)render();
 }catch{
  el('fileStatus').textContent='DB에 연결하지 못해 파일의 기본 내용을 표시합니다.';
 }finally{main.inert=false}
}
el('dbSave').onclick=()=>{
 el('editorName').value='';
 el('editorName').setCustomValidity('');
 el('confirmSave').disabled=true;
 el('nameDialog').showModal();
};
el('cancelSave').onclick=()=>el('nameDialog').close();
el('nameDialog').oncancel=event=>{if(saving)event.preventDefault()};
el('editorName').oninput=()=>{
 const input=el('editorName');
 input.setCustomValidity('');
 el('confirmSave').disabled=saving||!input.value.trim();
};
el('nameForm').onsubmit=async event=>{
 event.preventDefault();
 const input=el('editorName'),editor=input.value.trim();
 if(!editor){input.setCustomValidity('이름을 입력해 주세요.');input.reportValidity();return}
 if(saving||!pending.size)return;
 saving=true;
 el('cancelSave').disabled=el('confirmSave').disabled=true;
 try{
  const data=await dbRpc('save',{base_version:dbVersion,editor,delta:Object.fromEntries(pending)});
  dbVersion=data.version;
  for(const [key,value] of pending)baseline.set(key,value);
  pending.clear();
  el('fileStatus').textContent=editor+' 님의 변경 사항을 DB에 저장했습니다.';
 }catch(error){
  el('fileStatus').textContent=error.message==='year_end_version_conflict'
   ?'다른 저장본이 있습니다. 수정한 내용을 복사해 둔 뒤 새로고침하여 최신 내용을 확인하세요.'
   :'DB 저장을 확인하지 못했습니다. 편집 내용은 이 화면에 남아 있습니다.';
 }finally{
  saving=false;
  el('cancelSave').disabled=false;
  el('nameDialog').close();
  updateChangeStatus();
 }
};
const fieldLabels={description:'진행 방법',school:'학교 제공',personal:'개인 준비(권장)'};
function editKey(start){return dateAt(week,day)+'/'+start}
const rows=el('rows');
rows.onfocusin=()=>{touched=true};
rows.oninput=event=>{
 const field=event.target;
 if(!field.matches('textarea[data-field]'))return;
 const row=field.closest('article'),start=Number(row.dataset.start);
 changeField('activity/'+editKey(start)+'/'+field.dataset.field,field.value);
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
function render(){
 updateChangeStatus();
 const dailyEntries=weeks[week][1],items=dailyEntries[day];
 const iso=dateAt(week,day);
 el('range').textContent=iso.slice(0,4)+'년 '+Number(iso.slice(5,7))+'월 '+Number(iso.slice(8))+'일 ('+dow[day]+')';
 renderCalendar();
 const headers=Array.from({length:7},(_,i)=>'<th scope=\"col\">'+(i+1)+'교시</th>').join('');
 const activities=items.map(item=>'<td colspan=\"'+item.span+'\"><button class=\"slot '+item.type+'\" data-day=\"'+day+'\" data-period=\"'+item.start+'\" aria-pressed=\"'+(active===item.start)+'\" aria-label=\"'+escapeText(item.period)+' '+escapeText(item.title)+'\">'+escapeText(item.title)+'</button></td>').join('');
 const last=items[items.length-1];
 const emptyCells='<td class=\"empty\">–</td>'.repeat(8-last.start-last.span);
 el('grid').innerHTML='<thead><tr>'+headers+'</tr></thead><tbody><tr>'+activities+emptyCells+'</tr></tbody>';
 el('dayTitle').textContent='교시별 활동 안내'+(week===1 && day<2?' · 지필평가':'');
 el('rows').innerHTML=dailyEntries[day].map(base=>{
  const e=editedActivity(base,iso);
  const typeTag = e.type === 'creative' ? '<span class=\"tag tag-creative\"><span class=\"tag-dot\"></span>창의·체험</span>'
               : e.type === 'event' ? '<span class=\"tag tag-event\"><span class=\"tag-dot\"></span>행사·특강</span>'
               : e.type === 'holiday' ? '<span class=\"tag tag-holiday\"><span class=\"tag-dot\"></span>공휴일</span>'
               : '<span class=\"tag tag-default\"><span class=\"tag-dot\"></span>일반 활동</span>';
  return '<article tabindex=\"-1\" data-start=\"'+e.start+'\" id=\"item-'+e.start+'\" class=\"row '+(active===e.start?'selected':'')+'\">'
   +'<div class=\"period\">'
     +'<div class=\"period-pill\">'+escapeText(e.period)+'</div>'
   +'</div>'
   +'<div class=\"row-main\">'
     +'<div class=\"row-title-bar\">'
       +'<strong class=\"row-title\">'+escapeText(e.title)+'</strong>'
       +typeTag
     +'</div>'
     +'<div class=\"desc-box\">'
       +fieldMarkup(e,'description')
     +'</div>'
   +'</div>'
   +'<div class=\"sup\">'
     +'<div class=\"sup-card school-card\">'
       +'<b class=\"sup-label\">'
         +'<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 19.5A2.5 2.5 0 0 1 6.5 17H20\"></path><path d=\"M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z\"></path></svg>'
         +'학교 제공'
       +'</b>'
       +fieldMarkup(e,'school')
     +'</div>'
     +'<div class=\"sup-card personal-card\">'
       +'<b class=\"sup-label\">'
         +'<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"7\" width=\"20\" height=\"14\" rx=\"2\" ry=\"2\"></rect><path d=\"M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"></path></svg>'
         +'개인 준비(권장)'
       +'</b>'
       +fieldMarkup(e,'personal')
     +'</div>'
   +'</div>'
   +'</article>';
 }).join('');
}
el('grid').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 touched=true;day=Number(btn.dataset.day);active=Number(btn.dataset.period||0);render();
 const target=active?el('item-'+active):el('details');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
};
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
 el('range').textContent='한국 날짜 확인 중…';
 updateChangeStatus();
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
 initialize(networkDate??new Date());
}
loadShared();
checkTime();
</script>
</body>
</html>
`;

fs.writeFileSync('index.html', cleanHtml, 'utf-8');
console.log('Successfully written clean index.html! File size:', cleanHtml.length);
