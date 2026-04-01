// js/ui/skin-sheet.js — ACTUALIZADO: 9 skins, grid 3 columnas

import { SKINS, applySkin, getCurrentSkin } from '../modules/skins.js';
import { ICON_CHECK } from './icons.js';

export function initSkinSheet() {
  renderSkinOptions();
  document.getElementById('sheet-overlay')?.addEventListener('click', closeSkinSheet);
}

export function openSkinSheet() {
  const sheet   = document.getElementById('skin-sheet');
  const overlay = document.getElementById('sheet-overlay');

  if (!sheet) return;
  updateActiveState();
  sheet.removeAttribute('hidden');
  overlay?.removeAttribute('hidden');
  requestAnimationFrame(() => {
    sheet.classList.add('sheet--open');
    overlay?.classList.add('overlay--visible');
  });
  document.getElementById('btn-settings')?.setAttribute('aria-expanded', 'true');
}

export function closeSkinSheet() {
  const sheet   = document.getElementById('skin-sheet');
  const overlay = document.getElementById('sheet-overlay');
  if (!sheet) return;
  sheet.classList.remove('sheet--open');
  overlay?.classList.remove('overlay--visible');
  sheet.addEventListener('transitionend', () => {
    sheet.setAttribute('hidden', '');
    overlay?.setAttribute('hidden', '');
  }, { once: true });
  document.getElementById('btn-settings')?.setAttribute('aria-expanded', 'false');
}

function renderSkinOptions() {
  const container = document.getElementById('skin-options');
  if (!container) return;
  const current = getCurrentSkin();

  container.innerHTML = SKINS.map(skin => `
    <button
      class="skin-option ${skin.id === current ? 'skin-option--active' : ''}"
      data-skin-id="${skin.id}"
      role="radio"
      aria-checked="${skin.id === current}"
      aria-label="Tema ${skin.name}"
    >
      <div class="skin-option__preview" style="background:${skin.bg};">
        <div style="position:absolute;bottom:0;left:0;right:0;height:50%;background:${skin.accent};opacity:0.9;"></div>
      </div>
      <span class="skin-option__name" style="font-family:'${skin.font}',sans-serif;">${skin.name}</span>
      <span class="skin-option__check" aria-hidden="true">${ICON_CHECK}</span>
    </button>
  `).join('');

  container.querySelectorAll('[data-skin-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      applySkin(btn.dataset.skinId, { animate: true });
      updateActiveState();
      setTimeout(closeSkinSheet, 300);
    });
  });
}

function updateActiveState() {
  const current = getCurrentSkin();
  document.querySelectorAll('[data-skin-id]').forEach(btn => {
    const active = btn.dataset.skinId === current;
    btn.classList.toggle('skin-option--active', active);
    btn.setAttribute('aria-checked', active);
  });
}
