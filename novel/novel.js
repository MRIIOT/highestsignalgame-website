const trailer = document.querySelector('.film video');
const startFilm = document.querySelector('#start-film');
const soundtrack = document.querySelector('#music');

// The poster doubles as the play button. Native controls work without JS.
function showPoster() {
  trailer.controls = false;
  startFilm.hidden = false;
}
showPoster();
startFilm.onclick = () => {
  startFilm.hidden = true;
  trailer.controls = true;
  trailer.focus({preventScroll:true});
  trailer.play().catch(() => { /* Native controls remain available. */ });
};
trailer.addEventListener('play', () => soundtrack?.pause());
soundtrack?.addEventListener('play', () => trailer.pause());
trailer.addEventListener('ended', () => {
  trailer.load();
  showPoster();
});
addEventListener('hashchange', () => {
  if (location.hash === '#chapter-1') trailer.pause();
});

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
