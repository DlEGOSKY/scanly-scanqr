// js/ui/icons.js
// Todos los SVGs inline de SCANLY en un solo lugar.
// Grosor de trazo consistente: 1.5px en todos los íconos de UI.
// Usar currentColor para que hereden --text o --accent desde CSS.
// ViewBox 24x24 en todos — escalan sin pérdida de calidad.

// ─── BOTTOM NAV ───────────────────────────────────────────────────

// Ícono de scanner: visor con esquinas — evoca un viewfinder de cámara
export const ICON_SCANNER = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M3 8V5a2 2 0 0 1 2-2h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M21 8V5a2 2 0 0 0-2-2h-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M3 16v3a2 2 0 0 0 2 2h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M21 16v3a2 2 0 0 1-2 2h-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <rect x="8" y="8" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5"/>
</svg>`;

// Ícono de generador: cuadrícula QR estilizada — 3x3 de módulos
export const ICON_GENERATOR = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
  <rect x="14" y="14" width="3" height="3" rx="0.5" fill="currentColor"/>
  <rect x="18" y="14" width="3" height="3" rx="0.5" fill="currentColor"/>
  <rect x="14" y="18" width="3" height="3" rx="0.5" fill="currentColor"/>
  <rect x="18" y="18" width="3" height="3" rx="0.5" fill="currentColor"/>
  <rect x="5.5" y="5.5" width="4" height="4" rx="0.5" fill="currentColor"/>
  <rect x="16.5" y="5.5" width="4" height="4" rx="0.5" fill="currentColor"/>
  <rect x="5.5" y="16.5" width="4" height="4" rx="0.5" fill="currentColor"/>
</svg>`;

// Ícono de historial: lista con líneas — simple, sin ambigüedad
export const ICON_HISTORY = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M9 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M9 12h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M9 18h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="5" cy="6" r="1.5" fill="currentColor"/>
  <circle cx="5" cy="12" r="1.5" fill="currentColor"/>
  <circle cx="5" cy="18" r="1.5" fill="currentColor"/>
</svg>`;

// ─── CONTROLES DEL VIEWFINDER ────────────────────────────────────

// Linterna: rayo de luz estilizado
export const ICON_TORCH = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M9 2h6l-1 7h-4L9 2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M10 9l-4 13h12L14 9" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M10 14h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Linterna activa (relleno diferente para indicar estado ON)
export const ICON_TORCH_ON = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M9 2h6l-1 7h-4L9 2Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M10 9l-4 13h12L14 9" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M10 14h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Ajustes: rueda dentada simple de 6 dientes
export const ICON_SETTINGS = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.5"/>
  <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// ─── TIPOS DE QR ──────────────────────────────────────────────────

// URL: globo con enlace
export const ICON_TYPE_URL = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
  <path d="M12 3c-3 3-3 6 0 9s3 6 0 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M3 12h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// WiFi: ondas de señal
export const ICON_TYPE_WIFI = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M1.5 8.5C6 4 18 4 22.5 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M5 12c3.9-3.5 11.1-3.5 14 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M8.5 15.5c2-1.7 5-1.7 7 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="12" cy="19" r="1.5" fill="currentColor"/>
</svg>`;

// Email: sobre de correo
export const ICON_TYPE_EMAIL = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M2 8l10 6 10-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Teléfono: auricular
export const ICON_TYPE_PHONE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01L6.62 10.79Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`;

// vCard: tarjeta de contacto
export const ICON_TYPE_VCARD = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <circle cx="8" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5"/>
  <path d="M13 10h5M13 14h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Texto genérico: líneas de texto
export const ICON_TYPE_TEXT = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M4 6h16M4 10h16M4 14h10M4 18h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// ─── ACCIONES ─────────────────────────────────────────────────────

// Copiar al portapapeles
export const ICON_COPY = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Abrir enlace externo
export const ICON_OPEN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M15 3h6v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 14L21 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Compartir (Web Share API)
export const ICON_SHARE = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="18" cy="5" r="3" stroke="currentColor" stroke-width="1.5"/>
  <circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="1.5"/>
  <circle cx="18" cy="19" r="3" stroke="currentColor" stroke-width="1.5"/>
  <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Descargar
export const ICON_DOWNLOAD = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M12 3v12M8 11l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Cerrar / X
export const ICON_CLOSE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// Escanear otro (loop/refresh)
export const ICON_RESCAN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M3 3v5h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Eliminar
export const ICON_DELETE = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Check de éxito
export const ICON_CHECK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// ─── HELPER: obtener ícono por tipo de QR ─────────────────────────
// Centraliza el mapeo para no duplicar la lógica en múltiples módulos.

const TYPE_ICON_MAP = {
  url:   ICON_TYPE_URL,
  wifi:  ICON_TYPE_WIFI,
  email: ICON_TYPE_EMAIL,
  phone: ICON_TYPE_PHONE,
  vcard: ICON_TYPE_VCARD,
  text:  ICON_TYPE_TEXT,
};

export function getTypeIcon(type) {
  return TYPE_ICON_MAP[type] || ICON_TYPE_TEXT;
}
