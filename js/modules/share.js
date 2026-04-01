// js/modules/share.js
// Abstrae las APIs de compartir y portapapeles.
// Web Share API solo está disponible en HTTPS y en algunos navegadores.
// Siempre tenemos Clipboard como fallback.

import { showToast } from '../ui/toast.js';

// ─── COMPARTIR ────────────────────────────────────────────────────

export async function shareText(text, title = 'Scanly') {
  if (navigator.share && navigator.canShare?.({ text })) {
    try {
      await navigator.share({ title, text });
      return { success: true };
    } catch (err) {
      if (err.name === 'AbortError') return { success: false, reason: 'cancelled' };
    }
  }
  // Fallback: copiar al portapapeles
  return copyText(text);
}

export async function shareImage(canvas, filename = 'qr-scanly.png') {
  try {
    const blob = await canvasToBlob(canvas);
    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Scanly QR' });
      return { success: true };
    }
  } catch (err) {
    if (err.name === 'AbortError') return { success: false, reason: 'cancelled' };
  }

  // Fallback: descargar directamente
  return downloadCanvas(canvas, filename);
}

// ─── PORTAPAPELES ─────────────────────────────────────────────────

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles', 'success');
    return { success: true };
  } catch {
    // Fallback con execCommand (deprecated pero universal)
    const ok = execCommandCopy(text);
    if (ok) {
      showToast('Copiado al portapapeles', 'success');
      return { success: true };
    }
    showToast('No se pudo copiar', 'error');
    return { success: false };
  }
}

export async function copyImage(canvas) {
  try {
    const blob = await canvasToBlob(canvas);
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
    showToast('Imagen copiada', 'success');
    return { success: true };
  } catch {
    showToast('No se pudo copiar la imagen', 'error');
    return { success: false };
  }
}

// ─── DESCARGA ─────────────────────────────────────────────────────

export function downloadCanvas(canvas, filename = 'qr-scanly.png') {
  try {
    const url = canvas.toDataURL('image/png');
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    showToast('QR descargado', 'success');
    return { success: true };
  } catch {
    showToast('Error al descargar', 'error');
    return { success: false };
  }
}

// ─── VIBRACIÓN ────────────────────────────────────────────────────

export function vibrate(ms = 50) {
  if ('vibrate' in navigator) {
    navigator.vibrate(ms);
  }
}

// ─── UTILS ───────────────────────────────────────────────────────

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas to blob failed'));
    }, 'image/png');
  });
}

function execCommandCopy(text) {
  const el = document.createElement('textarea');
  el.value = text;
  el.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
  document.body.appendChild(el);
  el.focus();
  el.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(el);
  return ok;
}
