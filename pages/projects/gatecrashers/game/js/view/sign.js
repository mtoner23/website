// A flat board in the 3D world whose face is a small canvas. Gates, crates and enemy gates write their numbers on these.
import * as T from 'three';
export const FONT = '"Lilita One","Arial Black",sans-serif';
export function makeSign(geo, W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false }));
  const c = cv.getContext('2d');
  return Object.assign(m, { ctx: c, W, H, key: '',
    // Redraw only when `key` changes, and not more than 20 times a second.
    show(key, now, paint) { if (key === m.key || (m.last > now - .05 && m.last <= now)) return; m.key = key; m.last = now; c.clearRect(0, 0, W, H); paint(c, m); tex.needsUpdate = true; } });
}
export function write(c, text, { size, x, y, color = '#fff', edge, line = size / 7, max }) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = `${size}px ${FONT}`;
  c.lineWidth = line; c.strokeStyle = edge; c.strokeText(text, x, y, max); c.fillStyle = color; c.fillText(text, x, y, max);
}
