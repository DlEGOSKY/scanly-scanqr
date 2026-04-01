// js/router.js
// Router SPA de SCANLY. Sin URLs — la navegación es puramente
// en memoria porque la app es una herramienta, no un sitio web.
// La URL puede tener ?view=generator para shortcuts del manifest.

import state from './state.js';
import { startCamera, stopScanner } from './modules/scanner.js';

// Mapa de vistas: id del elemento → config
const VIEWS = {
  scanner:   { el: null, nav: null },
  generator: { el: null, nav: null },
  history:   { el: null, nav: null },
};

let currentView = null;
let navIndicator = null;

export function initRouter() {
  // Cachear referencias al DOM una sola vez
  VIEWS.scanner.el   = document.getElementById('view-scanner');
  VIEWS.generator.el = document.getElementById('view-generator');
  VIEWS.history.el   = document.getElementById('view-history');

  VIEWS.scanner.nav   = document.querySelector('[data-nav="scanner"]');
  VIEWS.generator.nav = document.querySelector('[data-nav="generator"]');
  VIEWS.history.nav   = document.querySelector('[data-nav="history"]');

  navIndicator = document.getElementById('nav-indicator');

  // Listeners del bottom nav
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.nav);
    });
  });

  // Soportar shortcuts del manifest (?view=generator)
  const urlParams = new URLSearchParams(window.location.search);
  const initialView = urlParams.get('view') || 'scanner';

  // Navegar a la vista inicial sin animación
  navigateTo(initialView, { animate: false });
}

export function navigateTo(viewName, { animate = true } = {}) {
  if (!VIEWS[viewName]) return;
  if (currentView === viewName) return;

  const prev = currentView;
  currentView = viewName;

  // Actualizar estado global
  state.set('view', viewName);

  // Gestionar la cámara al cambiar de vista
  if (prev === 'scanner' && viewName !== 'scanner') {
    // Salir del scanner: pausar la cámara pero no detenerla del todo.
    // Detenerla completamente liberaría el stream y el indicador de cámara
    // del SO desaparecería, pero reiniciarla al volver es más lento.
    // Pausamos el loop pero mantenemos el stream activo.
    pauseScanner();
  } else if (viewName === 'scanner' && prev !== null) {
    // Volver al scanner: reanudar el loop
    resumeScanner();
  }

  // Actualizar clases de las vistas
  Object.entries(VIEWS).forEach(([name, { el }]) => {
    if (!el) return;
    const isActive = name === viewName;

    if (isActive) {
      el.removeAttribute('hidden');
      el.classList.add('view--active');
      if (animate) el.classList.add('view--entering');
      // Limpiar la clase de animación después de que termine
      el.addEventListener('animationend', () => {
        el.classList.remove('view--entering');
      }, { once: true });
    } else {
      el.classList.remove('view--active', 'view--entering');
      // Pequeño delay antes de ocultar para que la animación de salida sea visible
      setTimeout(() => {
        if (currentView !== name) el.setAttribute('hidden', '');
      }, 200);
    }
  });

  // Actualizar estado del nav
  Object.entries(VIEWS).forEach(([name, { nav }]) => {
    if (!nav) return;
    const isActive = name === viewName;
    nav.classList.toggle('nav-btn--active', isActive);
    nav.setAttribute('aria-current', isActive ? 'page' : 'false');
  });

  // Mover el indicador al botón activo
  moveNavIndicator(viewName);
}

function moveNavIndicator(viewName) {
  if (!navIndicator) return;
  const activeBtn = document.querySelector(`[data-nav="${viewName}"]`);
  if (!activeBtn) return;

  const btnRect = activeBtn.getBoundingClientRect();
  const navRect = activeBtn.closest('#bottom-nav').getBoundingClientRect();

  // Centrar el indicador bajo el ícono activo
  const left = btnRect.left - navRect.left + (btnRect.width / 2) - 16;
  navIndicator.style.left = `${left}px`;
}

// Pausa el loop de jsQR sin liberar el stream
function pauseScanner() {
  import('./modules/scanner.js').then(({ pauseScanning }) => {
    if (typeof pauseScanning === 'function') pauseScanning();
  });
}

// Reanuda el loop de jsQR
function resumeScanner() {
  import('./modules/scanner.js').then(({ resumeScanning }) => {
    if (typeof resumeScanning === 'function') resumeScanning();
  });
}

export function getCurrentView() {
  return currentView;
}
