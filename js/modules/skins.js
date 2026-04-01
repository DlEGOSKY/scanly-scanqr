// js/modules/skins.js — ACTUALIZADO: 9 skins

import state from '../state.js';

const STORAGE_KEY = 'scanly_skin';

export const SKINS = [
  { id: 'obsidian', name: 'Obsidian', bg: '#08080A', accent: '#E8E8F0', font: 'Space Grotesk', themeColor: '#08080A' },
  { id: 'aurora',   name: 'Aurora',   bg: '#040812', accent: '#00D4AA', font: 'Orbitron',       themeColor: '#040812' },
  { id: 'ember',    name: 'Ember',    bg: '#0A0602', accent: '#FF8C42', font: 'DM Serif Display', themeColor: '#0A0602' },
  { id: 'paper',    name: 'Paper',    bg: '#F2F0E8', accent: '#141210', font: 'Playfair Display', themeColor: '#F2F0E8' },
  { id: 'matrix',   name: 'Matrix',   bg: '#010A01', accent: '#00FF41', font: 'Share Tech Mono', themeColor: '#010A01' },
  { id: 'arctic',   name: 'Arctic',   bg: '#EEF2F8', accent: '#0050E0', font: 'Syne',            themeColor: '#EEF2F8' },
  { id: 'neon',     name: 'Neon Noir',bg: '#030006', accent: '#FF2AE8', font: 'Orbitron',        themeColor: '#030006' },
  { id: 'dusk',     name: 'Dusk',     bg: '#0E0808', accent: '#C87040', font: 'DM Serif Display', themeColor: '#0E0808' },
  { id: 'steel',    name: 'Steel',    bg: '#0C0E10', accent: '#F0C000', font: 'Space Grotesk',   themeColor: '#0C0E10' },
];

export function initSkins() {
  const saved = localStorage.getItem(STORAGE_KEY) || 'obsidian';
  applySkin(saved, { animate: false });
}

export function applySkin(skinId, { animate = true } = {}) {
  const skin = SKINS.find(s => s.id === skinId);
  if (!skin) return;

  const root = document.documentElement;
  const logo = document.getElementById('app-logo');
  const meta = document.getElementById('meta-theme');

  if (animate && logo) {
    logo.classList.add('logo--fading');
    setTimeout(() => {
      root.dataset.skin = skinId;
      logo.classList.remove('logo--fading');
      logo.style.animation = 'logo-fade-in 300ms ease-out';
      setTimeout(() => { logo.style.animation = ''; }, 300);
    }, 150);
  } else {
    root.dataset.skin = skinId;
  }

  if (meta) meta.setAttribute('content', skin.themeColor);
  localStorage.setItem(STORAGE_KEY, skinId);
  state.set('skin', skinId);
  root.dispatchEvent(new CustomEvent('skinchange', { detail: { skin: skinId } }));
}

export function getCurrentSkin() {
  return state.get('skin') || 'obsidian';
}
