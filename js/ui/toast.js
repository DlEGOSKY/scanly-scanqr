// js/ui/toast.js
// Toasts: máximo uno visible a la vez.
// Se autodismiss a los 2.5s. El usuario puede tocarlos para cerrarlos.

let activeToast = null;
let dismissTimer = null;

export function initToast() {
  // El contenedor ya existe en el HTML
}

export function showToast(message, type = 'info') {
  // Si hay uno activo, lo cerramos antes de mostrar el nuevo
  if (activeToast) dismissToast(activeToast, true);

  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');

  toast.innerHTML = `
    <span class="toast__icon">${TOAST_ICONS[type] || TOAST_ICONS.info}</span>
    <span class="toast__text">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);
  activeToast = toast;

  // Tap para cerrar
  toast.addEventListener('click', () => dismissToast(toast));

  // Auto-dismiss
  clearTimeout(dismissTimer);
  dismissTimer = setTimeout(() => dismissToast(toast), 2500);
}

function dismissToast(toast, immediate = false) {
  if (!toast || !toast.parentNode) return;

  if (immediate) {
    toast.remove();
    if (activeToast === toast) activeToast = null;
    return;
  }

  toast.classList.add('toast--leaving');
  toast.addEventListener('animationend', () => {
    toast.remove();
    if (activeToast === toast) activeToast = null;
  }, { once: true });
}

const TOAST_ICONS = {
  success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
    <path d="M8 12l3 3 5-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  error: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
    <path d="M12 8v4M12 16h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
