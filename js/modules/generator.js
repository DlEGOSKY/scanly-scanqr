// js/modules/generator.js — ACTUALIZADO: QR estilizado con Canvas 2D
// Los módulos tienen border-radius sutil. Los 3 "ojos" del QR tienen
// diseño circular personalizado. Sigue siendo 100% escaneable.

import state from '../state.js';
import { addToHistory } from './history.js';
import { copyImage, downloadCanvas, shareImage } from './share.js';

let debounceTimer = null;
let historyTimer  = null;
let lastText      = '';
let currentOptions = {
  size:       256,
  colorDark:  '#000000',
  colorLight: '#ffffff',
  ecLevel:    'L',
  style:      'rounded', // 'square' | 'rounded' | 'dots'
};

export function initGenerator() {
  const input      = document.getElementById('qr-input');
  const sizeSlider = document.getElementById('qr-size');
  const sizeValue  = document.getElementById('qr-size-value');
  const fgPicker   = document.getElementById('qr-color-fg');
  const bgPicker   = document.getElementById('qr-color-bg');
  const charCount  = document.getElementById('qr-char-count');

  if (!input) return;

  input.addEventListener('input', () => {
    const val = input.value;
    state.set('generatorContent', val);
    if (charCount) charCount.textContent = `${val.length} / 2953`;
    clearTimeout(debounceTimer);
    if (val.trim()) {
      debounceTimer = setTimeout(() => { lastText = val.trim(); generateQR(lastText); }, 300);
    } else {
      lastText = '';
      clearQROutput();
    }
  });

  sizeSlider?.addEventListener('input', () => {
    currentOptions.size = parseInt(sizeSlider.value);
    if (sizeValue) sizeValue.textContent = `${currentOptions.size} px`;
    if (lastText) generateQR(lastText);
  });

  fgPicker?.addEventListener('input', () => { currentOptions.colorDark = fgPicker.value; if (lastText) generateQR(lastText); });
  bgPicker?.addEventListener('input', () => { currentOptions.colorLight = bgPicker.value; if (lastText) generateQR(lastText); });

  document.querySelectorAll('.ec-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ec-btn').forEach(b => { b.classList.remove('ec-btn--active'); b.setAttribute('aria-checked', 'false'); });
      btn.classList.add('ec-btn--active');
      btn.setAttribute('aria-checked', 'true');
      currentOptions.ecLevel = btn.dataset.ec;
      if (lastText) generateQR(lastText);
    });
  });

  // Selector de estilo visual
  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.style-btn').forEach(b => { b.classList.remove('style-btn--active'); b.setAttribute('aria-checked', 'false'); });
      btn.classList.add('style-btn--active');
      btn.setAttribute('aria-checked', 'true');
      currentOptions.style = btn.dataset.style;
      if (lastText) generateQR(lastText);
    });
  });

  document.getElementById('btn-download-qr')?.addEventListener('click', () => {
    const c = document.getElementById('qr-canvas');
    if (c && lastText) downloadCanvas(c, 'qr-scanly.png');
  });
  document.getElementById('btn-share-qr')?.addEventListener('click', () => {
    const c = document.getElementById('qr-canvas');
    if (c && lastText) shareImage(c, 'qr-scanly.png');
  });
  document.getElementById('btn-copy-qr')?.addEventListener('click', () => {
    const c = document.getElementById('qr-canvas');
    if (c && lastText) copyImage(c);
  });
}

// ─── GENERACIÓN ESTILIZADA EN CANVAS ─────────────────────────────

function generateQR(text) {
  if (typeof window.qrcode === 'undefined') { console.error('[Generator] qrcode-generator no disponible'); return; }

  const canvas      = document.getElementById('qr-canvas');
  const placeholder = document.getElementById('qr-placeholder');
  const options     = document.getElementById('gen-options');
  const actions     = document.getElementById('gen-actions');
  if (!canvas) return;

  try {
    const qr = window.qrcode(0, currentOptions.ecLevel);
    qr.addData(text);
    qr.make();

    const modules = qr.getModuleCount();
    const padding = Math.ceil(currentOptions.size * 0.04); // 4% de margen
    const inner   = currentOptions.size - padding * 2;
    const cell    = inner / modules;

    canvas.width  = currentOptions.size;
    canvas.height = currentOptions.size;
    canvas.style.cssText = `display:block;max-width:100%;margin:auto;`;

    const ctx = canvas.getContext('2d');

    // Fondo
    ctx.fillStyle = currentOptions.colorLight;
    ctx.fillRect(0, 0, currentOptions.size, currentOptions.size);

    ctx.fillStyle = currentOptions.colorDark;

    // Identificar zonas de los "ojos" — los 3 patrones de posición
    // Son los cuadrados 7x7 en TL, TR, BL del QR
    const eyeZones = [
      { r: [0, 6],          c: [0, 6] },          // TL
      { r: [0, 6],          c: [modules - 7, modules - 1] }, // TR
      { r: [modules - 7, modules - 1], c: [0, 6] }, // BL
    ];

    function isEye(row, col) {
      return eyeZones.some(z =>
        row >= z.r[0] && row <= z.r[1] &&
        col >= z.c[0] && col <= z.c[1]
      );
    }

    // Dibujar módulos normales (no-ojos)
    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (!qr.isDark(row, col)) continue;
        if (isEye(row, col)) continue; // los ojos se dibujan después

        const x = padding + col * cell;
        const y = padding + row * cell;
        const w = cell;
        const h = cell;

        drawModule(ctx, x, y, w, h, currentOptions.style, currentOptions.colorDark);
      }
    }

    // Dibujar los 3 ojos con estilo personalizado
    drawEye(ctx, padding + 0 * cell,              padding + 0 * cell,              cell * 7, currentOptions);
    drawEye(ctx, padding + (modules - 7) * cell,  padding + 0 * cell,              cell * 7, currentOptions);
    drawEye(ctx, padding + 0 * cell,              padding + (modules - 7) * cell,  cell * 7, currentOptions);

    // Mostrar controles
    options?.removeAttribute('hidden');
    actions?.removeAttribute('hidden');
    placeholder?.classList.add('placeholder--hidden');
    canvas.classList.add('qr-appear');
    canvas.addEventListener('animationend', () => canvas.classList.remove('qr-appear'), { once: true });

    clearTimeout(historyTimer);
    historyTimer = setTimeout(() => saveGeneratedToHistory(text), 1500);

  } catch (err) {
    console.warn('[Generator] Error:', err);
    if (err.message?.includes('code length overflow')) {
      import('../ui/toast.js').then(({ showToast }) =>
        showToast('Texto demasiado largo para este nivel de corrección', 'error')
      );
    }
  }
}

// Dibuja un módulo individual según el estilo elegido
function drawModule(ctx, x, y, w, h, style, color) {
  ctx.fillStyle = color;
  const gap    = w * 0.12; // espacio entre módulos en dots/rounded
  const size   = w - gap;
  const offset = gap / 2;

  switch (style) {
    case 'dots':
      // Círculos perfectos
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'rounded':
      // Cuadrados con esquinas redondeadas
      roundRect(ctx, x + offset, y + offset, size, size, size * 0.25);
      ctx.fill();
      break;
    default: // square
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
}

// Dibuja un ojo del QR (el patrón cuadrado de 7x7)
// Siempre con bordes redondeados independientemente del estilo de módulos
function drawEye(ctx, x, y, size, opts) {
  const r     = size * 0.18; // radio de esquinas
  const dark  = opts.colorDark;
  const light = opts.colorLight;

  // Marco exterior (7x7)
  ctx.fillStyle = dark;
  roundRect(ctx, x, y, size, size, r);
  ctx.fill();

  // Hueco interior blanco (5x5)
  const m1 = size / 7;
  ctx.fillStyle = light;
  roundRect(ctx, x + m1, y + m1, size - m1 * 2, size - m1 * 2, r * 0.6);
  ctx.fill();

  // Punto central oscuro (3x3)
  const m2 = m1 * 2;
  ctx.fillStyle = dark;
  roundRect(ctx, x + m2, y + m2, size - m2 * 2, size - m2 * 2, r * 0.4);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x,     y + h, r);
  ctx.arcTo(x,     y + h, x,     y,     r);
  ctx.arcTo(x,     y,     x + w, y,     r);
  ctx.closePath();
}

function clearQROutput() {
  const canvas      = document.getElementById('qr-canvas');
  const placeholder = document.getElementById('qr-placeholder');
  document.getElementById('gen-options')?.setAttribute('hidden', '');
  document.getElementById('gen-actions')?.setAttribute('hidden', '');
  if (canvas) { canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); }
  placeholder?.classList.remove('placeholder--hidden');
}

function saveGeneratedToHistory(content) {
  import('./detector.js').then(({ detectQRType }) => {
    const qrData = detectQRType(content);
    addToHistory({ id: crypto.randomUUID(), type: qrData.type, content, parsed: qrData.parsed, source: 'generated', timestamp: Date.now() });
  });
}
