// js/modules/scanner.js
// Loop jsQR: Canvas oculto captura frames del video, Canvas visible solo
// muestra el overlay SVG. Separar los dos evita parpadeos y permite
// pausar el análisis sin detener el preview de la cámara.

import { detectQRType } from './detector.js';
import { addToHistory } from './history.js';
import { showResultSheet } from '../ui/result-sheet.js';
import { renderViewfinderState } from '../ui/viewfinder.js';
import { vibrate } from './share.js';

// ─── ESTADO INTERNO ──────────────────────────────────────────────
// No exportamos el estado directamente — usamos funciones para
// mantener encapsulamiento y evitar mutaciones externas accidentales.

let stream        = null;   // MediaStream activo
let rafId         = null;   // ID de requestAnimationFrame
let isScanning    = false;  // Loop activo
let isPaused      = false;  // Resultado detectado, esperando acción
let torchActive   = false;  // Estado de linterna
let torchSupported = false; // El dispositivo soporta torch

// Elementos del DOM — se asignan en init()
let videoEl     = null;
let hiddenCanvas = null;
let hiddenCtx    = null;

// Efecto matrix rain (solo skin MATRIX)
let matrixActive  = false;
let matrixCanvas  = null;
let matrixCtx     = null;
let matrixColumns = [];
const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()_+-=[]{}|;:,.<>?';

// ─── INICIALIZACIÓN ───────────────────────────────────────────────
// Crea los elementos necesarios y los inserta en el DOM.
// Se llama una vez desde main.js al arrancar la app.

export async function initScanner() {
  videoEl = document.getElementById('scanner-video');
  hiddenCanvas = document.createElement('canvas');
  hiddenCanvas.setAttribute('aria-hidden', 'true');
  hiddenCanvas.style.display = 'none';
  document.body.appendChild(hiddenCanvas);
  hiddenCtx = hiddenCanvas.getContext('2d', { willReadFrequently: true });
  // willReadFrequently optimiza para lectura frecuente con getImageData

  matrixCanvas = document.getElementById('matrix-canvas');

  // Escuchar cambio de skin para activar/desactivar efecto matrix
  document.documentElement.addEventListener('skinchange', (e) => {
    handleSkinChange(e.detail.skin);
  });
}

// ─── SOLICITAR PERMISO Y ACTIVAR CÁMARA ───────────────────────────
// getUserMedia puede fallar por: permiso denegado, dispositivo no
// disponible, contexto no seguro (necesita HTTPS o localhost).

export async function startCamera() {
  try {
    renderViewfinderState('requesting');

    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'environment', // Cámara trasera en móvil
        width:      { ideal: 1280 },
        height:     { ideal: 720 },
      },
      audio: false,
    });

    videoEl.srcObject = stream;

    // Esperamos que el video esté listo antes de iniciar el loop
    await new Promise((resolve, reject) => {
      videoEl.onloadedmetadata = () => {
        videoEl.play().then(resolve).catch(reject);
      };
      videoEl.onerror = reject;
    });

    // Sincronizar tamaño del canvas oculto con el video real
    hiddenCanvas.width  = videoEl.videoWidth;
    hiddenCanvas.height = videoEl.videoHeight;

    // Verificar soporte de torch después de obtener el stream
    torchSupported = await checkTorchSupport();

    // Notificar al resto de la app que la cámara está lista
    // main.js usa esto para mostrar/ocultar el botón de linterna
    import('../state.js').then(({ default: state }) => {
      state.set('cameraReady', true);
    });

    renderViewfinderState('scanning');
    startScanLoop();

    // Activar matrix rain si la skin activa es MATRIX
    const currentSkin = document.documentElement.dataset.skin || 'obsidian';
    if (currentSkin === 'matrix') startMatrixRain();

    return { success: true };

  } catch (error) {
    return handleCameraError(error);
  }
}

// ─── LOOP PRINCIPAL DE ESCANEO ────────────────────────────────────
// requestAnimationFrame sincroniza con el refresco de pantalla (~60fps).
// jsQR analiza cada frame completo — sin throttle porque el propio
// rAF limita la tasa de llamadas al fps del dispositivo.

function startScanLoop() {
  isScanning = true;
  isPaused   = false;
  rafId      = requestAnimationFrame(scanFrame);
}

function scanFrame() {
  if (!isScanning || isPaused) return;

  // El video debe estar reproduciendo y tener dimensiones válidas
  if (videoEl.readyState !== videoEl.HAVE_ENOUGH_DATA) {
    rafId = requestAnimationFrame(scanFrame);
    return;
  }

  // Dibujar el frame actual en el canvas oculto
  hiddenCtx.drawImage(videoEl, 0, 0, hiddenCanvas.width, hiddenCanvas.height);

  // Extraer los datos de pixel para jsQR
  const imageData = hiddenCtx.getImageData(0, 0, hiddenCanvas.width, hiddenCanvas.height);

  // Intentar detectar un QR en este frame
  const result = window.jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'dontInvert', // Más rápido — los QR normalmente son oscuros sobre claro
  });

  if (result && result.data) {
    handleQRDetected(result.data);
    return; // No continuamos el loop — pausamos hasta que el usuario pida otro
  }

  // No se detectó nada — continuar en el próximo frame
  rafId = requestAnimationFrame(scanFrame);
}

// ─── QR DETECTADO ─────────────────────────────────────────────────
// Secuencia: pausa → feedback visual → vibración → resultado.
// El orden importa: pausa primero para no detectar el mismo QR dos veces.

async function handleQRDetected(rawData) {
  isPaused = true;
  cancelAnimationFrame(rafId);

  // Feedback inmediato: estado visual de éxito en el viewfinder
  renderViewfinderState('success');

  // Vibración corta — solo si la API está disponible
  vibrate(50);

  // Clasificar el tipo de QR (URL, WiFi, vCard, etc.)
  const qrData = detectQRType(rawData);

  // Guardar en historial automáticamente
  const historyEntry = {
    id:        crypto.randomUUID(),
    type:      qrData.type,
    content:   rawData,
    parsed:    qrData.parsed,
    source:    'scanned',
    timestamp: Date.now(),
  };
  addToHistory(historyEntry);

  // Pequeño delay para que el flash de éxito sea visible (80ms)
  await delay(80);

  // Mostrar el resultado — el bottom sheet sube desde abajo
  showResultSheet(qrData, historyEntry.id);
}

// ─── REANUDAR ESCANEO ─────────────────────────────────────────────
// El usuario presionó "Escanear otro" en el result sheet.
// Volvemos al estado inicial sin reiniciar la cámara.

export function resumeScanning() {
  if (!stream || !stream.active) {
    // El stream se perdió (ej: app en segundo plano demasiado tiempo)
    startCamera();
    return;
  }

  isPaused = false;
  renderViewfinderState('scanning');
  rafId = requestAnimationFrame(scanFrame);

  if (matrixActive) resumeMatrixRain();
}

// ─── DETENER COMPLETAMENTE ────────────────────────────────────────
// Al cambiar de tab o cerrar la app — liberamos el stream para que
// el indicador de cámara del SO desaparezca.

export function stopScanner() {
  isScanning = false;
  isPaused   = false;

  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }

  if (torchActive) {
    torchActive = false;
  }

  stopMatrixRain();
  renderViewfinderState('inactive');
}

// ─── LINTERNA (TORCH) ─────────────────────────────────────────────
// applyConstraints modifica el track activo sin interrumpir el stream.
// Solo disponible en dispositivos con soporte de torch en MediaTrack.

export async function toggleTorch() {
  if (!torchSupported || !stream) return { success: false };

  try {
    const videoTrack = stream.getVideoTracks()[0];
    torchActive = !torchActive;
    await videoTrack.applyConstraints({
      advanced: [{ torch: torchActive }],
    });
    return { success: true, active: torchActive };
  } catch {
    torchActive = false;
    return { success: false };
  }
}

export function isTorchSupported() {
  return torchSupported;
}

async function checkTorchSupport() {
  if (!stream) return false;

  try {
    const videoTrack = stream.getVideoTracks()[0];
    const capabilities = videoTrack.getCapabilities?.();
    return !!(capabilities && capabilities.torch);
  } catch {
    return false;
  }
}

// ─── EFECTO MATRIX RAIN ───────────────────────────────────────────
// Solo se activa cuando data-skin="matrix".
// Se dibuja en el Canvas visible del viewfinder (#matrix-canvas),
// que está posicionado detrás del overlay SVG de corners.
// Columnas de caracteres aleatorios cayendo — cada columna tiene
// su propio contador de posición y velocidad variable.

function initMatrixColumns() {
  if (!matrixCanvas) return;

  const cols = Math.floor(matrixCanvas.width / 16); // 16px por columna
  matrixColumns = Array.from({ length: cols }, () => ({
    y:     Math.random() * matrixCanvas.height, // posición inicial aleatoria
    speed: 1 + Math.random() * 2,              // velocidad variable
    chars: [],
  }));
}

function startMatrixRain() {
  if (!matrixCanvas || matrixActive) return;

  matrixCtx = matrixCanvas.getContext('2d');
  matrixCanvas.width  = matrixCanvas.offsetWidth;
  matrixCanvas.height = matrixCanvas.offsetHeight;

  initMatrixColumns();
  matrixActive = true;
  drawMatrixFrame();
}

function drawMatrixFrame() {
  if (!matrixActive || isPaused) return;

  const ctx = matrixCtx;
  const { width, height } = matrixCanvas;

  // Fade sutil en lugar de clear — deja estela de caracteres anteriores
  ctx.fillStyle = 'rgba(1, 10, 1, 0.07)'; // --bg de MATRIX con alpha bajo
  ctx.fillRect(0, 0, width, height);

  ctx.font = '14px "Share Tech Mono", monospace';

  matrixColumns.forEach((col, i) => {
    const x = i * 16;

    // Carácter principal (más brillante)
    const char = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
    ctx.fillStyle = '#00FF41'; // --accent de MATRIX
    ctx.globalAlpha = 0.9;
    ctx.fillText(char, x, col.y);

    // Carácter fantasma uno arriba (trail effect)
    if (col.y > 16) {
      ctx.fillStyle = '#80FF80'; // --text de MATRIX, más tenue
      ctx.globalAlpha = 0.3;
      ctx.fillText(
        MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)],
        x,
        col.y - 16,
      );
    }

    ctx.globalAlpha = 1;

    // Avanzar la columna hacia abajo
    col.y += col.speed * 8;

    // Reiniciar en la parte superior con probabilidad aleatoria
    if (col.y > height && Math.random() > 0.97) {
      col.y = 0;
      col.speed = 1 + Math.random() * 2;
    }
  });

  requestAnimationFrame(drawMatrixFrame);
}

function resumeMatrixRain() {
  if (!matrixActive) return;
  drawMatrixFrame();
}

function stopMatrixRain() {
  matrixActive = false;

  if (matrixCtx && matrixCanvas) {
    matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
  }
}

// ─── CAMBIO DE SKIN ───────────────────────────────────────────────
// El módulo de skins dispara este evento cuando el usuario cambia.
// Activamos/desactivamos matrix rain según la skin seleccionada.

function handleSkinChange(skin) {
  if (skin === 'matrix' && isScanning) {
    startMatrixRain();
  } else {
    stopMatrixRain();
  }
}

// ─── MANEJO DE ERRORES DE CÁMARA ─────────────────────────────────
// Cada tipo de error tiene un mensaje diferente y una acción distinta.
// NotAllowedError es el caso más común — el usuario rechazó el permiso.

function handleCameraError(error) {
  let reason = 'unknown';

  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    reason = 'permission-denied';
  } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
    reason = 'no-camera';
  } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
    reason = 'camera-in-use';
  } else if (error.name === 'OverconstrainedError') {
    reason = 'overconstrained';
    // Reintentar sin la constraint de facingMode
    return startCameraFallback();
  } else if (error.name === 'NotSupportedError') {
    reason = 'not-supported';
  }

  renderViewfinderState('error', reason);
  return { success: false, reason };
}

// Fallback cuando las constraints son demasiado estrictas (ej: iPads)
async function startCameraFallback() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    videoEl.srcObject = stream;

    await new Promise((resolve) => {
      videoEl.onloadedmetadata = () => videoEl.play().then(resolve);
    });

    hiddenCanvas.width  = videoEl.videoWidth;
    hiddenCanvas.height = videoEl.videoHeight;
    torchSupported = false; // En fallback no asumimos torch

    renderViewfinderState('scanning');
    startScanLoop();

    return { success: true };
  } catch {
    renderViewfinderState('error', 'no-camera');
    return { success: false, reason: 'no-camera' };
  }
}

// ─── UTILIDADES ──────────────────────────────────────────────────
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
