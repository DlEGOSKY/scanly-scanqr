// js/ui/result-sheet.js
// Bottom sheet del resultado del escaneo. El contenido varía según
// el tipo de QR detectado — cada tipo tiene sus propias acciones.

import { getTypeIcon, ICON_RESCAN, ICON_COPY, ICON_OPEN, ICON_SHARE } from './icons.js';
import { copyText, shareText } from '../modules/share.js';
import { resumeScanning } from '../modules/scanner.js';
import { showToast } from './toast.js';
import state from '../state.js';

export function initResultSheet() {
  // Cerrar al tocar el overlay
  document.getElementById('sheet-overlay')?.addEventListener('click', closeResultSheet);
}

export function showResultSheet(qrData, entryId, { fromHistory = false } = {}) {
  const sheet   = document.getElementById('result-sheet');
  const content = document.getElementById('result-sheet-content');
  const overlay = document.getElementById('sheet-overlay');

  if (!sheet || !content) return;

  // Construir el contenido según el tipo
  content.innerHTML = buildResultContent(qrData, entryId, fromHistory);

  // Mostrar
  sheet.removeAttribute('hidden');
  overlay?.removeAttribute('hidden');

  requestAnimationFrame(() => {
    sheet.classList.add('sheet--open');
    overlay?.classList.add('overlay--visible');
  });

  state.set('sheetOpen', 'result');

  // Bind de los botones de acción (inyectados en el innerHTML)
  bindResultActions(qrData, sheet);
}

export function closeResultSheet() {
  const sheet   = document.getElementById('result-sheet');
  const overlay = document.getElementById('sheet-overlay');

  if (!sheet) return;

  sheet.classList.remove('sheet--open');
  overlay?.classList.remove('overlay--visible');

  sheet.addEventListener('transitionend', () => {
    sheet.setAttribute('hidden', '');
    overlay?.setAttribute('hidden', '');
    state.set('sheetOpen', null);
  }, { once: true });
}

// ─── CONSTRUCCIÓN DEL CONTENIDO ───────────────────────────────────

function buildResultContent(qrData, entryId, fromHistory) {
  const { type, content, parsed } = qrData;
  const typeLabel = TYPE_LABELS[type] || 'Texto';
  const icon      = getTypeIcon(type);

  const actions = buildActions(type, content, parsed);

  return `
    <div class="result-header">
      <div class="result-type-icon">${icon}</div>
      <div>
        <p class="result-type-label">${typeLabel}</p>
      </div>
    </div>

    <div class="result-content font-data">${escapeHtml(getDisplayContent(type, content, parsed))}</div>

    <div class="result-actions">
      ${actions}
    </div>

    ${!fromHistory ? `
    <button class="btn-rescan" id="btn-rescan">
      ${ICON_RESCAN}
      Escanear otro
    </button>` : ''}
  `;
}

function buildActions(type, content, parsed) {
  const rows = [];

  switch (type) {
    case 'url':
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="open">
            ${ICON_OPEN} Abrir
          </button>
          <button class="btn btn--secondary" data-action="copy">
            ${ICON_COPY} Copiar
          </button>
        </div>
        <div class="result-actions-row">
          <button class="btn btn--secondary" data-action="share">
            ${ICON_SHARE} Compartir
          </button>
        </div>
      `);
      break;

    case 'wifi':
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="copy-password">
            ${ICON_COPY} Copiar contraseña
          </button>
        </div>
        <div class="result-actions-row">
          <button class="btn btn--secondary" data-action="copy">
            ${ICON_COPY} Copiar todo
          </button>
        </div>
      `);
      break;

    case 'email':
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="open">
            ${ICON_OPEN} Abrir correo
          </button>
          <button class="btn btn--secondary" data-action="copy">
            ${ICON_COPY} Copiar
          </button>
        </div>
      `);
      break;

    case 'phone':
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="call">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01L6.62 10.79Z" stroke="currentColor" stroke-width="1.5"/>
            </svg>
            Llamar
          </button>
          <button class="btn btn--secondary" data-action="copy">
            ${ICON_COPY} Copiar
          </button>
        </div>
      `);
      break;

    case 'vcard':
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="save-contact">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.5"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.5"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="1.5"/>
            </svg>
            Guardar contacto
          </button>
        </div>
        <div class="result-actions-row">
          <button class="btn btn--secondary" data-action="copy">
            ${ICON_COPY} Copiar
          </button>
          <button class="btn btn--secondary" data-action="share">
            ${ICON_SHARE} Compartir
          </button>
        </div>
      `);
      break;

    case 'text':
    default:
      rows.push(`
        <div class="result-actions-row">
          <button class="btn btn--primary" data-action="copy">
            ${ICON_COPY} Copiar
          </button>
          <button class="btn btn--secondary" data-action="share">
            ${ICON_SHARE} Compartir
          </button>
        </div>
      `);
  }

  return rows.join('');
}

// ─── BIND DE ACCIONES ─────────────────────────────────────────────

function bindResultActions(qrData, sheet) {
  const { type, content, parsed } = qrData;

  // Mapeo de data-action → función
  const handlers = {
    'open': () => {
      const url = type === 'email'
        ? (content.startsWith('mailto:') ? content : `mailto:${content}`)
        : (parsed.url || content);
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    'copy': () => copyText(content),
    'share': () => shareText(content),
    'copy-password': () => {
      if (parsed.password) copyText(parsed.password);
      else showToast('Sin contraseña en este QR', 'info');
    },
    'call': () => {
      const number = parsed.number || content.replace(/^tel:/i, '');
      window.location.href = `tel:${number}`;
    },
    'save-contact': () => {
      // Crear un vCard blob y descargarlo
      const vcfBlob = new Blob([content], { type: 'text/vcard' });
      const url     = URL.createObjectURL(vcfBlob);
      const a       = document.createElement('a');
      a.href         = url;
      a.download     = `${parsed.name || 'contacto'}.vcf`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Contacto guardado', 'success');
    },
  };

  // Botón de escanear otro
  sheet.querySelector('#btn-rescan')?.addEventListener('click', () => {
    closeResultSheet();
    setTimeout(() => resumeScanning(), 320); // Esperar a que cierre el sheet
  });

  // Todos los botones de acción
  sheet.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      handlers[action]?.();
    });
  });
}

// ─── UTILS ───────────────────────────────────────────────────────

function getDisplayContent(type, content, parsed) {
  // Para WiFi mostramos el resumen en lugar del string raw
  if (type === 'wifi') {
    return `Red: ${parsed.ssid || 'desconocida'}\nSeguridad: ${parsed.security || 'WPA'}\nContraseña: ${parsed.password ? '••••••••' : 'sin contraseña'}`;
  }
  return content;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

const TYPE_LABELS = {
  url:   'Enlace web',
  wifi:  'Red WiFi',
  email: 'Correo',
  phone: 'Teléfono',
  vcard: 'Contacto',
  text:  'Texto',
};
