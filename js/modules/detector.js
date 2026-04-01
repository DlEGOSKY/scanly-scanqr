// js/modules/detector.js
// Analiza el string raw de un QR y determina su tipo semántico.
// El tipo determina qué acciones se ofrecen en el result sheet.

const TYPES = {
  URL:   'url',
  WIFI:  'wifi',
  EMAIL: 'email',
  PHONE: 'phone',
  VCARD: 'vcard',
  TEXT:  'text',
};

export function detectQRType(raw) {
  if (!raw) return { type: TYPES.TEXT, content: '', parsed: {} };

  const trimmed = raw.trim();

  // vCard — tiene que ir antes que email porque puede contener direcciones
  if (/^BEGIN:VCARD/i.test(trimmed)) {
    return { type: TYPES.VCARD, content: trimmed, parsed: parseVCard(trimmed) };
  }

  // WiFi
  if (/^WIFI:/i.test(trimmed)) {
    return { type: TYPES.WIFI, content: trimmed, parsed: parseWifi(trimmed) };
  }

  // URL
  if (/^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed)) {
    const url = trimmed.startsWith('www.') ? `https://${trimmed}` : trimmed;
    return { type: TYPES.URL, content: trimmed, parsed: { url } };
  }

  // Email
  if (/^mailto:/i.test(trimmed)) {
    const addr = trimmed.replace(/^mailto:/i, '').split('?')[0];
    return { type: TYPES.EMAIL, content: trimmed, parsed: { address: addr } };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { type: TYPES.EMAIL, content: trimmed, parsed: { address: trimmed } };
  }

  // Teléfono
  if (/^tel:/i.test(trimmed)) {
    const number = trimmed.replace(/^tel:/i, '');
    return { type: TYPES.PHONE, content: trimmed, parsed: { number } };
  }
  if (/^[+\d][\d\s\-().]{6,}$/.test(trimmed)) {
    return { type: TYPES.PHONE, content: trimmed, parsed: { number: trimmed } };
  }

  // Texto genérico
  return { type: TYPES.TEXT, content: trimmed, parsed: { text: trimmed } };
}

// ─── PARSERS ESPECÍFICOS ─────────────────────────────────────────

function parseWifi(raw) {
  // Formato: WIFI:T:WPA;S:nombreRed;P:contraseña;H:false;
  const get = (key) => {
    const match = raw.match(new RegExp(`${key}:([^;]*)`));
    return match ? match[1] : '';
  };
  return {
    security: get('T') || 'WPA',
    ssid:     get('S'),
    password: get('P'),
    hidden:   get('H') === 'true',
  };
}

function parseVCard(raw) {
  const get = (field) => {
    const match = raw.match(new RegExp(`^${field}[^:]*:(.+)$`, 'm'));
    return match ? match[1].trim() : '';
  };
  return {
    name:  get('FN') || get('N').replace(';', ' ').trim(),
    phone: get('TEL'),
    email: get('EMAIL'),
    org:   get('ORG'),
    url:   get('URL'),
  };
}

export { TYPES };
