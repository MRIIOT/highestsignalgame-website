const q = s => document.querySelector(s);
const nav = q('#nav');
const menu = q('#menu');
const toggle = active => {
  menu.setAttribute('aria-expanded', active);
  nav.classList.toggle('open', active);
  menu.querySelector('use').setAttribute('href', active ? '#i-close' : '#i-menu');
};
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggle(false);
});
const links = [...nav.children];
const sections = links.map(a => q(a.hash));
function activeSection() {
  const position = innerWidth < 760 ? 104 : 150;
  let current = sections.filter(s => s.getBoundingClientRect().top <= position).length - 1;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = links.length - 1;
  links.forEach((a,i) => {
    if (i === Math.max(0, current)) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',activeSection,{passive:true});
activeSection();

const viewer = q('#viewer');
const video = viewer.querySelector('video');
const still = viewer.querySelector('.still');
const info = viewer.querySelector('.info');
const label = q('#viewer-title');
const rail = q('.scroller');
const frames = [...rail.children];
const count = frames.length;
let index = 0;
const wrap = n => (n + count) % count;
const number = n => String(n + 1).padStart(2,'0');
const advance = () => frames[1].offsetLeft - frames[0].offsetLeft;
function scrollShots(by) {
  const max = rail.scrollWidth - rail.clientWidth;
  const next = Math.round(rail.scrollLeft / advance()) + by;
  let left = next * advance();
  if (by > 0 && rail.scrollLeft >= max - 2) left = 0;
  if (by < 0 && rail.scrollLeft <= 2) left = max;
  rail.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
rail.addEventListener('scroll', () => {
  q('.counter strong').textContent = number(Math.round(rail.scrollLeft/advance()));
},{passive:true});
function photo(n) {
  index = wrap(n);
  const frame = frames[index];
  label.textContent = number(index) + '  /  ' + frame.querySelector('img').alt.replace(' gameplay','');
  still.src = frame.href;
  still.alt = frame.querySelector('img').alt;
  info.querySelector('p').textContent = frame.dataset.desc;
  video.hidden = true;
  still.hidden = info.hidden = false;
  if (!viewer.open) viewer.showModal();
}
for (const [i,frame] of frames.entries()) {
  frame.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    photo(i);
  };
}
q('.gallery .back').onclick = () => scrollShots(-1);
q('.gallery .forward').onclick = () => scrollShots(1);
q('.info .back').onclick = () => photo(index-1);
q('.info .forward').onclick = () => photo(index+1);
q('#watch').onclick = () => {
  if (!viewer.showModal) { location.href = video.src; return; }
  label.textContent = 'Gameplay  /  Opening districts';
  still.hidden = info.hidden = true;
  video.hidden = false;
  viewer.showModal();
  video.play().catch(() => { /* Native controls remain available. */ });
};
q('.dismiss').onclick = () => viewer.close();
viewer.addEventListener('close', () => {
  video.pause();
  if (video.readyState) video.currentTime=0;
});
viewer.addEventListener('click',e => {
  if(e.target !== viewer) return;
  const r = viewer.getBoundingClientRect();
  if(e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) viewer.close();
});
let start;
still.ontouchstart = e => { start = e.touches[0].clientX; };
still.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 60) photo(index - Math.sign(dx));
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggle(false);
  if (!viewer.open || !video.hidden) return;
  if (e.key === 'ArrowLeft') photo(index - 1);
  if (e.key === 'ArrowRight') photo(index + 1);
});
