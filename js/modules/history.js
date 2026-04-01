// js/modules/history.js — ACTUALIZADO: mini dashboard de estadísticas

import state from '../state.js';
import { getTypeIcon } from '../ui/icons.js';

const STORAGE_KEY = 'scanly_history';
const MAX_ENTRIES = 200;

export function initHistory() {
  const saved = loadFromStorage();
  state.set('history', saved);
  renderHistory(saved);
  state.on('history', renderHistory);
  document.getElementById('btn-clear-history')?.addEventListener('click', confirmClearAll);
}

export function addToHistory(entry) {
  const current = state.get('history');
  const updated = [entry, ...current].slice(0, MAX_ENTRIES);
  state.set('history', updated);
  saveToStorage(updated);
  prependHistoryItem(entry);
  updateHistoryMeta(updated);
}

export function removeFromHistory(id) {
  const updated = state.get('history').filter(e => e.id !== id);
  state.set('history', updated);
  saveToStorage(updated);
  updateHistoryMeta(updated);
}

function confirmClearAll() {
  const btn = document.getElementById('btn-clear-history');
  if (!btn) return;
  if (btn.dataset.confirming === 'true') { clearAll(); return; }
  btn.dataset.confirming = 'true';
  const orig = btn.textContent;
  btn.textContent = 'Confirmar';
  setTimeout(() => { if (btn.dataset.confirming === 'true') { btn.dataset.confirming = 'false'; btn.textContent = orig; } }, 3000);
}

function clearAll() {
  state.set('history', []);
  saveToStorage([]);
  renderHistory([]);
}

// ─── RENDER ──────────────────────────────────────────────────────

function renderHistory(entries) {
  const list  = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');
  const btn   = document.getElementById('btn-clear-history');
  if (!list) return;

  list.innerHTML = '';

  // Stats siempre se renderizan (aunque esté vacío)
  renderStats(entries);

  if (entries.length === 0) {
    empty?.removeAttribute('hidden');
    btn?.setAttribute('hidden', '');
    return;
  }

  empty?.setAttribute('hidden', '');
  btn?.removeAttribute('hidden');
  entries.forEach((entry, i) => appendHistoryItem(entry, i));
  updateHistoryMeta(entries);
}

// ─── MINI DASHBOARD DE ESTADÍSTICAS ──────────────────────────────

function renderStats(entries) {
  let statsEl = document.getElementById('history-stats');
  if (!statsEl) {
    statsEl = document.createElement('div');
    statsEl.id = 'history-stats';
    statsEl.className = 'history-stats';
    const scroll = document.querySelector('#view-history .view-scroll');
    if (scroll) scroll.insertBefore(statsEl, scroll.firstChild);
  }

  if (entries.length === 0) {
    statsEl.innerHTML = '';
    return;
  }

  // Calcular estadísticas
  const now       = Date.now();
  const week      = 7 * 24 * 60 * 60 * 1000;
  const thisWeek  = entries.filter(e => now - e.timestamp < week).length;
  const scanned   = entries.filter(e => e.source === 'scanned').length;
  const generated = entries.filter(e => e.source === 'generated').length;

  // Tipo más frecuente
  const typeCounts = {};
  entries.forEach(e => { typeCounts[e.type] = (typeCounts[e.type] || 0) + 1; });
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];
  const typeLabels = { url: 'URLs', wifi: 'WiFi', email: 'Correos', phone: 'Teléfonos', vcard: 'Contactos', text: 'Textos' };

  statsEl.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-value">${thisWeek}</span>
        <span class="stat-label">Esta semana</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${scanned}</span>
        <span class="stat-label">Escaneados</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${generated}</span>
        <span class="stat-label">Generados</span>
      </div>
      ${topType ? `<div class="stat-card stat-card--accent">
        <span class="stat-value">${topType[1]}</span>
        <span class="stat-label">${typeLabels[topType[0]] || topType[0]}</span>
      </div>` : ''}
    </div>
  `;
}

function prependHistoryItem(entry) {
  const list = document.getElementById('history-list');
  if (!list) return;
  const item = buildHistoryItem(entry);
  list.insertBefore(item, list.firstChild);
  updateHistoryMeta(state.get('history'));
}

function appendHistoryItem(entry, i) {
  const list = document.getElementById('history-list');
  if (!list) return;
  const item = buildHistoryItem(entry);
  item.style.animationDelay = `${i * 40}ms`;
  list.appendChild(item);
}

function buildHistoryItem(entry) {
  const li = document.createElement('li');
  li.className = 'history-item';
  li.dataset.id = entry.id;
  const preview = entry.content.length > 60 ? entry.content.slice(0, 60) + '…' : entry.content;
  const badgeClass = entry.source === 'scanned' ? 'history-item__badge--scanned' : 'history-item__badge--generated';

  li.innerHTML = `
    <div class="history-item__icon">${getTypeIcon(entry.type)}</div>
    <div class="history-item__body">
      <p class="history-item__content font-data">${escapeHtml(preview)}</p>
      <div class="history-item__meta">
        <span>${formatDate(new Date(entry.timestamp))}</span>
        <span class="history-item__badge ${badgeClass}">${entry.source === 'scanned' ? 'Escaneado' : 'Generado'}</span>
      </div>
    </div>
    <div class="history-item__delete-bg">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
  `;

  li.addEventListener('click', (e) => {
    if (li.dataset.swiping === 'true') return;
    import('../ui/result-sheet.js').then(({ showResultSheet }) => {
      import('./detector.js').then(({ detectQRType }) => {
        showResultSheet(detectQRType(entry.content), entry.id, { fromHistory: true });
      });
    });
  });

  initSwipeToDelete(li, entry.id);
  return li;
}

function updateHistoryMeta(entries) {
  const el = document.getElementById('history-count');
  if (el) el.textContent = entries.length === 1 ? '1 elemento' : `${entries.length} elementos`;
}

// ─── SWIPE TO DELETE ─────────────────────────────────────────────

function initSwipeToDelete(el, id) {
  let startX = 0, currentX = 0;
  const THRESHOLD = 80;

  el.addEventListener('touchstart', e => { startX = e.touches[0].clientX; el.dataset.swiping = 'false'; }, { passive: true });
  el.addEventListener('touchmove', e => {
    currentX = e.touches[0].clientX;
    const delta = startX - currentX;
    if (delta > 20) {
      el.dataset.swiping = 'true';
      el.classList.add('swiping');
      el.style.transform = `translateX(-${Math.min(delta, THRESHOLD)}px)`;
    }
  }, { passive: true });
  el.addEventListener('touchend', () => {
    if (startX - currentX >= THRESHOLD) {
      deleteHistoryItem(el, id);
    } else {
      el.style.transform = '';
      el.classList.remove('swiping');
      setTimeout(() => { el.dataset.swiping = 'false'; }, 100);
    }
  });
}

function deleteHistoryItem(el, id) {
  el.classList.add('history-item--deleting');
  el.addEventListener('animationend', () => {
    el.remove();
    removeFromHistory(id);
    const list = document.getElementById('history-list');
    if (list?.children.length === 0) {
      document.getElementById('history-empty')?.removeAttribute('hidden');
      document.getElementById('btn-clear-history')?.setAttribute('hidden', '');
      renderStats([]);
    }
  }, { once: true });
}

// ─── STORAGE ─────────────────────────────────────────────────────

function loadFromStorage() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function saveToStorage(entries) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch {}
}

// ─── UTILS ───────────────────────────────────────────────────────

function formatDate(date) {
  const diff = Date.now() - date;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return 'Ahora';
  if (m < 60) return `Hace ${m} min`;
  if (h < 24) return `Hace ${h} h`;
  if (d < 7)  return `Hace ${d} d`;
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
