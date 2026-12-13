// Ticks, text size and offline support. Everything stays on this phone.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
};
const boxes = [...document.querySelectorAll('input[data-k]')];
const count = document.querySelector('[data-count]');
const shots = boxes.filter((b) => b.dataset.k.startsWith(count?.dataset.count)); // the ticks being counted
const update = () => {
  if (count) count.textContent = `${shots.filter((b) => b.checked).length} of ${shots.length} done`;
};
for (const b of boxes) {
  b.checked = store.get(b.dataset.k) === '1';
  b.addEventListener('change', () => { store.set(b.dataset.k, b.checked ? '1' : null); update(); });
}
update();
for (const btn of document.querySelectorAll('[data-reset]')) {
  btn.addEventListener('click', () => {
    for (const b of boxes.filter((x) => x.dataset.k.startsWith(btn.dataset.reset))) {
      b.checked = false;
      store.set(b.dataset.k, null);
    }
    update();
  });
}

// Slate card: tap a place and a shot word. Tap again to clear. The place is remembered.
for (const group of document.querySelectorAll('[data-pick]')) {
  const kind = group.dataset.pick;
  const slot = document.querySelector(`[data-say="${kind}"]`);
  const blank = slot.textContent;
  const show = (value) => {
    slot.textContent = value || blank;
    for (const b of group.children) b.setAttribute('aria-pressed', b.value === value);
  };
  show(kind === 'place' ? store.get('slate-place') : null);
  group.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const value = b.getAttribute('aria-pressed') === 'true' ? null : b.value;
    show(value);
    if (kind === 'place') store.set('slate-place', value);
  });
}

// Reading script: text size, and keep the screen on while reading.
const sizer = document.querySelector('[data-sizer]');
if (sizer) {
  let size = Number(store.get('read-size')) || 24;
  const apply = () => document.documentElement.style.setProperty('--read', `${size}px`);
  apply();
  sizer.addEventListener('click', (e) => {
    const step = Number(e.target.dataset?.step);
    if (!step) return;
    size = Math.min(44, Math.max(18, size + step));
    store.set('read-size', size);
    apply();
  });
  const awake = async () => { try { await navigator.wakeLock?.request('screen'); } catch {} };
  awake();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
