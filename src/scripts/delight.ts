// Runs in the browser, on every page. Nothing here knows about any tool: the door it swings is
// whichever one the build marked as today's, and a locked door is a number and a date.
import { calm, shortcutsOn, toast } from '@eurth/style';
import yurt from '@eurth/style/assets/eurth-yurt-circle.svg?url';
import { TOASTS } from '../content/copy.js';
import { DELIGHT_MS, isShortcut, isTyping, shouldSwing, wordListener } from '../hub/delight.js';

// Signature touch: today's door swings on its hinge, once, the first time it is on screen.
const door = document.querySelector<HTMLElement>('[data-today]');
if (door && typeof IntersectionObserver !== 'undefined') {
  let swung = false;
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      watcher.disconnect();
      const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      const swing = shouldSwing({
        navigation: navigation?.type ?? 'navigate',
        referrer: document.referrer,
        origin: location.origin,
        calendarPaths: ['/', '/advent/'],
        reducedMotion: calm(),
        swung,
      });
      if (!swing) return;
      swung = true;
      door.classList.add('door--swinging');
      setTimeout(() => door.classList.remove('door--swinging'), DELIGHT_MS + 50);
    },
    { threshold: 0.6 },
  );
  watcher.observe(door);
}

// A locked door that is tried rattles in its frame and says when it opens. It shows nothing: the
// page holds only its number and its date.
const RATTLE_MS = 400;
for (const locked of document.querySelectorAll<HTMLElement>('[data-locked]')) {
  locked.addEventListener('click', () => {
    locked.classList.remove('door--rattling');
    // Reading a size makes the browser notice the class went away, so the rattle can start again.
    void locked.offsetWidth;
    locked.classList.add('door--rattling', 'door--tried');
    setTimeout(() => locked.classList.remove('door--rattling'), RATTLE_MS + 50);
    setTimeout(() => locked.classList.remove('door--tried'), 2400);
    toast(TOASTS.locked(locked.dataset.locked ?? '', locked.dataset.date ?? ''));
  });
}

// Easter egg: type "yurt" anywhere (but not into a field) and a little yurt is pitched. Its
// letters are keys pressed on their own, so it keeps quiet once single-key shortcuts are
// switched off in About, as someone using speech input may (WCAG 2.1.4).
const heard = wordListener('yurt');
addEventListener('keydown', (event) => {
  if (!shortcutsOn()) return;
  if (isShortcut(event) || isTyping(event.target as HTMLElement | null)) return;
  if (!heard(event.key)) return;
  document.querySelector('.egg-yurt')?.remove();
  const tent = document.createElement('div');
  tent.className = 'egg-yurt';
  tent.setAttribute('aria-hidden', 'true');
  const picture = document.createElement('img');
  picture.src = yurt;
  picture.alt = '';
  tent.append(picture);
  if (!calm()) for (let i = 0; i < 4; i++) tent.append(document.createElement('i'));
  document.body.append(tent);
  toast(TOASTS.yurt);
  setTimeout(() => tent.remove(), 3200);
});
