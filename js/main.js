// js/main.js — ACTUALIZADO: linterna hidden hasta confirmar cámara + torch support

import state from './state.js';
import { initRouter } from './router.js';
import { initScanner, startCamera, isTorchSupported, toggleTorch } from './modules/scanner.js';
import { initSkins } from './modules/skins.js';
import { initHistory } from './modules/history.js';
import { initGenerator } from './modules/generator.js';
import { initResultSheet } from './ui/result-sheet.js';
import { initSkinSheet, openSkinSheet } from './ui/skin-sheet.js';
import { initViewfinder } from './ui/viewfinder.js';
import { initToast } from './ui/toast.js';
import {
  ICON_SCANNER, ICON_GENERATOR, ICON_HISTORY,
  ICON_SETTINGS, ICON_TORCH, ICON_TORCH_ON,
  ICON_COPY, ICON_SHARE, ICON_DOWNLOAD,
} from './ui/icons.js';

async function main() {
  injectIcons();
  initSkins();
  initToast();
  initHistory();
  initGenerator();
  initResultSheet();
  initSkinSheet();
  initViewfinder();
  bindGlobalButtons();
  initRouter();
  await initScanner();

  if (state.get('view') === 'scanner') {
    const result = await startCamera();
    if (!result.success) {
      if (result.reason === 'permission-denied') showCameraPermissionPrompt();
      else showCameraErrorPrompt(result.reason);
    }
    // La linterna se muestra DENTRO de startCamera solo si hay soporte
    // No se muestra aquí — scanner.js llama a state.set('torchSupported', ...)
  }

  registerServiceWorker();
}

function injectIcons() {
  const slots = {
    'icon-settings-slot':  ICON_SETTINGS,
    'icon-torch-slot':     ICON_TORCH,
    'nav-icon-scanner':    ICON_SCANNER,
    'nav-icon-generator':  ICON_GENERATOR,
    'nav-icon-history':    ICON_HISTORY,
    'icon-copy-slot':      ICON_COPY,
    'icon-share-slot':     ICON_SHARE,
    'icon-download-slot':  ICON_DOWNLOAD,
  };
  Object.entries(slots).forEach(([id, svg]) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = svg;
  });

  const noCam = document.getElementById('icon-no-camera-slot');
  if (noCam) noCam.innerHTML = SVG_NO_CAMERA;
  const camErr = document.getElementById('icon-camera-error-slot');
  if (camErr) camErr.innerHTML = SVG_CAMERA_ERROR;
}

function bindGlobalButtons() {
  // Ajustes → skin sheet
  document.getElementById('btn-settings')?.addEventListener('click', openSkinSheet);

  // Linterna — el botón empieza siempre hidden
  // Solo se muestra cuando: cámara activa + dispositivo soporta torch
  const btnTorch = document.getElementById('btn-torch');
  btnTorch?.addEventListener('click', async () => {
    const result = await toggleTorch();
    if (result.success) {
      state.set('torchOn', result.active);
      btnTorch.setAttribute('aria-pressed', String(result.active));
      btnTorch.classList.toggle('icon-btn--torch-on', result.active);
      const slot = document.getElementById('icon-torch-slot');
      if (slot) slot.innerHTML = result.active ? ICON_TORCH_ON : ICON_TORCH;
    }
  });

  // Mostrar linterna solo cuando la cámara esté lista Y haya soporte
  // scanner.js hace state.set('cameraReady', true) después de obtener el stream
  state.on('cameraReady', (ready) => {
    if (!ready) {
      // Cámara perdida — ocultar linterna
      const btn = document.getElementById('btn-torch');
      if (btn) btn.hidden = true;
      return;
    }
    // Verificar soporte de torch en el dispositivo
    const supported = isTorchSupported();
    const btn = document.getElementById('btn-torch');
    if (btn) btn.hidden = !supported;
    state.set('torchSupported', supported);
  });

  // Botones de permiso de cámara
  document.getElementById('btn-request-camera')?.addEventListener('click', async () => {
    hideCameraStates();
    const result = await startCamera();
    if (!result.success) showCameraErrorPrompt(result.reason);
  });

  document.getElementById('btn-retry-camera')?.addEventListener('click', async () => {
    hideCameraStates();
    const result = await startCamera();
    if (!result.success) showCameraErrorPrompt(result.reason);
  });
}

function showCameraPermissionPrompt() {
  document.getElementById('camera-permission-prompt')?.removeAttribute('hidden');
  document.getElementById('camera-error-prompt')?.setAttribute('hidden', '');
}

function showCameraErrorPrompt(reason) {
  const desc = document.getElementById('camera-error-desc');
  const msgs = {
    'permission-denied': 'Permiso de cámara denegado. Ve a ajustes del navegador para habilitarlo.',
    'no-camera':         'No se encontró ninguna cámara en el dispositivo.',
    'camera-in-use':     'La cámara está siendo usada por otra aplicación.',
    'not-supported':     'Tu navegador no soporta acceso a la cámara.',
    'unknown':           'Ocurrió un error al acceder a la cámara.',
  };
  if (desc) desc.textContent = msgs[reason] || msgs.unknown;
  document.getElementById('camera-error-prompt')?.removeAttribute('hidden');
  document.getElementById('camera-permission-prompt')?.setAttribute('hidden', '');
}

function hideCameraStates() {
  document.getElementById('camera-permission-prompt')?.setAttribute('hidden', '');
  document.getElementById('camera-error-prompt')?.setAttribute('hidden', '');
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try { await navigator.serviceWorker.register('/sw.js'); } catch {}
}

const SVG_NO_CAMERA = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="1.5"/><line x1="2" y1="2" x2="22" y2="22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const SVG_CAMERA_ERROR = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 10v4M12 17h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
