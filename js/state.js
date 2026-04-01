// js/state.js
// Store global de SCANLY — patrón Observer simple sin librerías.
// Los módulos se suscriben a cambios con state.on('clave', callback).
// Nadie muta el estado directamente — todo pasa por state.set().

const _state = {
  view:         'scanner',   // vista activa: 'scanner' | 'generator' | 'history'
  skin:         'obsidian',  // skin activa
  cameraReady:  false,       // la cámara está activa y reproduciendo
  scanning:     false,       // el loop de jsQR está corriendo
  torchOn:      false,       // linterna activa
  torchSupported: false,     // el dispositivo soporta torch
  lastResult:   null,        // último QR detectado { type, content, parsed }
  sheetOpen:    null,        // sheet abierto: 'result' | 'skin' | null
  history:      [],          // array de entradas del historial
  generatorContent: '',      // texto actual en el input del generador
};

// Mapa de listeners: { 'clave': [fn, fn, ...], '*': [fn, ...] }
const _listeners = {};

const state = {
  // Leer el estado completo o una clave específica
  get(key) {
    return key ? _state[key] : { ..._state };
  },

  // Mutar el estado y notificar suscriptores
  set(key, value) {
    if (_state[key] === value) return; // Sin cambio, sin notificación
    const prev = _state[key];
    _state[key] = value;
    _notify(key, value, prev);
    _notify('*', { key, value, prev }); // Suscriptor global
  },

  // Suscribirse a cambios de una clave específica
  // Retorna una función de unsuscribe para limpiar en destroy
  on(key, fn) {
    if (!_listeners[key]) _listeners[key] = [];
    _listeners[key].push(fn);
    return () => {
      _listeners[key] = _listeners[key].filter(f => f !== fn);
    };
  },

  // Suscribirse a cualquier cambio de estado (para debug o logging)
  onAny(fn) {
    return state.on('*', fn);
  },
};

function _notify(key, value, prev) {
  (_listeners[key] || []).forEach(fn => {
    try {
      fn(value, prev);
    } catch (err) {
      console.error(`[state] Error en listener de "${key}":`, err);
    }
  });
}

export default state;
