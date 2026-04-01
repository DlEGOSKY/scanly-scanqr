// js/ui/viewfinder.js — ACTUALIZADO: partículas de detección QR

export function initViewfinder() {}

export function renderViewfinderState(newState, detail = null) {
  const corners  = document.querySelectorAll('.vf-corner');
  const scanLine = document.getElementById('scan-line');
  const flash    = document.getElementById('success-flash');

  corners.forEach(c => c.classList.remove('vf-corner--success'));
  scanLine?.classList.remove('vf-scan-line--hidden');
  flash?.classList.remove('flash--active');

  switch (newState) {
    case 'requesting':
      scanLine?.classList.add('vf-scan-line--hidden');
      break;

    case 'scanning':
      document.getElementById('camera-permission-prompt')?.setAttribute('hidden', '');
      document.getElementById('camera-error-prompt')?.setAttribute('hidden', '');
      break;

    case 'success':
      corners.forEach(c => c.classList.add('vf-corner--success'));
      scanLine?.classList.add('vf-scan-line--hidden');

      // Flash de fondo
      if (flash) {
        flash.classList.add('flash--active');
        flash.addEventListener('animationend', () => flash.classList.remove('flash--active'), { once: true });
      }

      // Partículas desde los 4 corners
      spawnParticles();
      break;

    case 'error':
    case 'inactive':
      scanLine?.classList.add('vf-scan-line--hidden');
      break;
  }
}

// ─── PARTÍCULAS ───────────────────────────────────────────────────
// Se crean 6 partículas en cada corner del viewfinder.
// Cada una sale en dirección aleatoria desde su corner.

function spawnParticles() {
  const viewfinder = document.getElementById('viewfinder');
  if (!viewfinder) return;

  const rect = viewfinder.getBoundingClientRect();
  const w    = rect.width;
  const h    = rect.height;

  // Posiciones aproximadas de los 4 corners del QR en el viewfinder (%)
  const corners = [
    { x: w * 0.08, y: h * 0.16 },  // TL
    { x: w * 0.92, y: h * 0.16 },  // TR
    { x: w * 0.08, y: h * 0.84 },  // BL
    { x: w * 0.92, y: h * 0.84 },  // BR
  ];

  // Direcciones de salida según el corner
  const directions = [
    [{ dx: -1, dy: -1 }, { dx: -1.5, dy: 0 }, { dx: 0, dy: -1.5 }, { dx: -0.5, dy: -1 }, { dx: -1, dy: -0.5 }, { dx: -0.8, dy: -1.2 }],
    [{ dx: 1, dy: -1 },  { dx: 1.5, dy: 0 },  { dx: 0, dy: -1.5 }, { dx: 0.5, dy: -1 },  { dx: 1, dy: -0.5 },  { dx: 0.8, dy: -1.2 }],
    [{ dx: -1, dy: 1 },  { dx: -1.5, dy: 0 }, { dx: 0, dy: 1.5 },  { dx: -0.5, dy: 1 },  { dx: -1, dy: 0.5 },  { dx: -0.8, dy: 1.2 }],
    [{ dx: 1, dy: 1 },   { dx: 1.5, dy: 0 },  { dx: 0, dy: 1.5 },  { dx: 0.5, dy: 1 },   { dx: 1, dy: 0.5 },   { dx: 0.8, dy: 1.2 }],
  ];

  const DIST    = 48; // px de distancia de vuelo
  const JITTER  = 12; // variación aleatoria

  corners.forEach((corner, ci) => {
    directions[ci].forEach((dir, i) => {
      setTimeout(() => {
        const p = document.createElement('span');
        p.className = 'particle';

        const jx = (Math.random() - 0.5) * JITTER;
        const jy = (Math.random() - 0.5) * JITTER;
        const dx = dir.dx * DIST + jx;
        const dy = dir.dy * DIST + jy;
        const size = 4 + Math.random() * 4;

        p.style.cssText = `
          left: ${corner.x}px;
          top: ${corner.y}px;
          width: ${size}px;
          height: ${size}px;
          --dx: ${dx}px;
          --dy: ${dy}px;
          animation-duration: ${500 + Math.random() * 200}ms;
          animation-delay: ${i * 20}ms;
        `;

        viewfinder.appendChild(p);
        p.addEventListener('animationend', () => p.remove(), { once: true });
      }, 0);
    });
  });
}
