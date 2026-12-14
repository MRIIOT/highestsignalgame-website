function revealBellwether() {
  const clip = document.querySelector('.bellwether video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || navigator.connection?.saveData || location.hash === '#chapter-1') {
    clip.remove();
    return;
  }

  // The final frames match the artwork underneath. Always uncover it, even on a stalled connection.
  const timeout = setTimeout(finish, 6500);
  function finish() {
    clearTimeout(timeout);
    motion.removeEventListener('change', finish);
    clip.remove();
  }
  motion.addEventListener('change', finish);
  clip.onended = clip.onerror = finish;
  clip.muted = true;
  clip.src = clip.dataset.src;
  clip.hidden = false;
  clip.play().catch(finish);
}
revealBellwether();

const chapter = document.querySelector('#chapter-1');
const smaller = document.querySelector('#smaller');
const larger = document.querySelector('#larger');
const paper = document.querySelector('#paper');
const prose = document.querySelector('.prose');
let size = parseFloat(getComputedStyle(prose).fontSize);
function setSize(next) {
  size = Math.min(29, Math.max(17, next));
  chapter.style.setProperty('--size', size + 'px');
  smaller.disabled = size === 17;
  larger.disabled = size === 29;
}
smaller.onclick = () => setSize(size - 2);
larger.onclick = () => setSize(size + 2);
paper.onclick = () => {
  paper.setAttribute('aria-pressed', String(chapter.classList.toggle('paper')));
};
document.querySelector('.reading-tools').hidden = false;

const bar = document.querySelector('.topbar');
function updateProgress() {
  const rect = chapter.getBoundingClientRect();
  const start = bar.offsetHeight;
  const fraction = (start - rect.top) / (rect.height - innerHeight + start);
  bar.style.setProperty('--progress', Math.max(0, Math.min(1, fraction)));
}
addEventListener('scroll', updateProgress, {passive:true});
addEventListener('resize', updateProgress);
new ResizeObserver(updateProgress).observe(chapter);
updateProgress();
