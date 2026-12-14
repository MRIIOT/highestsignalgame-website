const q = s => document.querySelector(s);
const downloads = q('#downloads');
if (downloads) {
  // Offer a shortcut on desktop. Keep all choices for phones, iPads and unknown systems.
  const ua = navigator.userAgent;
  const platform = navigator.userAgentData?.platform ||
    ua.match(/Windows NT|Macintosh|Linux/i)?.[0] || navigator.platform || '';
  const mobile = navigator.userAgentData?.mobile || /Android|iPhone|iPod|iPad|CrOS|Mobile/i.test(ua)
    || (/Mac/i.test(platform) && navigator.maxTouchPoints > 1);
  if (!mobile) {
    let os;
    if (/^Win/i.test(platform)) os = 'windows';
    else if (/^Mac/i.test(platform)) os = 'macos';
    else if (/^Linux/i.test(platform)) {
      // Some browsers report x86_64 in a reduced UA even on ARM machines.
      const hints = [navigator.platform, platform, ua].join(' ');
      const x64 = /\b(?:x86[_-]64|amd64|x64)\b/i.test(hints);
      const otherCPU = /\b(?:arm|aarch|ppc|powerpc|riscv|mips|s390|sparc|loongarch|i[3-6]86|x86(?![_-]64))/i.test(hints);
      if (x64 && !otherCPU) os = 'linux';
    }
    const build = os && downloads.querySelector(`[data-os="${os}"]`);
    if (build) {
      build.classList.add('detected');
      q('.download .platform').textContent = ' for ' + build.querySelector('strong').textContent;
      for (const button of document.querySelectorAll('a[href="#downloads"]:is(.download,.top-download)')) {
        button.href = build.href;
        button.setAttribute('aria-label',build.getAttribute('aria-label'));
        button.title = build.title;
      }
    }
  }
}
const nav = q('#nav');
const menu = q('#menu');
if (menu) {
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    if (open) nav.querySelector('a').focus({preventScroll:true});
  };
  menu.onclick = () => toggle(!nav.classList.contains('open'));
  document.addEventListener('click', e => {
    if (nav.classList.contains('open') && !menu.contains(e.target)) toggle(false);
  });
  document.addEventListener('focusin', e => {
    if (nav.classList.contains('open') && !menu.contains(e.target) && !nav.contains(e.target)) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    toggle(false);
    menu.focus();
  });
  matchMedia('(max-width: 890px)').addEventListener('change', () => toggle(false));
}
const links = [...document.querySelectorAll('#nav a[href^="#"]')];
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
if (links.length) {
  window.addEventListener('scroll',activeSection,{passive:true});
  window.addEventListener('resize',activeSection);
  activeSection();
}

const viewer = q('#viewer');
if (viewer) setupViewer();

function setupViewer() {
  const video = viewer.querySelector('video');
  const still = viewer.querySelector('.still');
  const info = viewer.querySelector('.info');
  const label = q('#viewer-title');
  const rail = q('.scroller');
  const frames = rail ? [...rail.children] : [];
  let index = 0;
  const tabletop = [...document.querySelectorAll('.views a')];
  const mainShot = q('.table-image');
  let currentView = 0;
  let photos = frames;
  const wrap = n => (n + photos.length) % photos.length;
  const number = n => String(n + 1).padStart(2,'0');
  const advance = () => rail.clientWidth;
  function scrollShots(by) {
    const max = rail.scrollWidth - rail.clientWidth;
    const next = Math.round(rail.scrollLeft / advance()) + by;
    let left = next * advance();
    if (by > 0 && rail.scrollLeft >= max - 2) left = 0;
    if (by < 0 && rail.scrollLeft <= 2) left = max;
    rail.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  rail?.addEventListener('scroll', () => {
    q('.counter strong').textContent = number(Math.round(rail.scrollLeft/advance()));
  },{passive:true});
  function setView(n) {
    currentView = (n + tabletop.length) % tabletop.length;
    const slide = tabletop[currentView];
    for (const item of tabletop) item.removeAttribute('aria-current');
    slide.setAttribute('aria-current','true');
    mainShot.href = slide.href;
    mainShot.querySelector('img').src = slide.href;
    mainShot.querySelector('img').alt = slide.dataset.alt;
    q('#table-view').textContent = number(currentView) + ' / ' + String(tabletop.length).padStart(2,'0') + '  ' + slide.title;
  }
  tabletop.forEach((slide,i) => {
    slide.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setView(i);
    };
  });
  if (mainShot) mainShot.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    photo(currentView, tabletop);
  };
  function photo(n, group = photos) {
    photos = group;
    index = wrap(n);
    const frame = photos[index];
    if (group === tabletop) setView(index);
    label.textContent = number(index) + '  /  ' + (frame.title || frame.querySelector('img').alt.replace(' gameplay',''));
    still.src = frame.href;
    q('.original').hidden = false;
    q('.original').href = frame.href;
    still.alt = frame.dataset.alt || frame.querySelector('img').alt;
    info.querySelector('p').textContent = frame.dataset.desc;
    if (video) video.hidden = true;
    still.hidden = info.hidden = false;
    if (!viewer.open) viewer.showModal();
  }
  for (const [i,frame] of frames.entries()) {
    frame.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !viewer.showModal) return;
      e.preventDefault();
      photo(i, frames);
    };
  }
  if (rail) {
    q('.gallery .back').onclick = () => scrollShots(-1);
    q('.gallery .forward').onclick = () => scrollShots(1);
  }
  if (info) {
    q('.info .back').onclick = () => photo(index-1);
    q('.info .forward').onclick = () => photo(index+1);
  }
  const music = q('#music');
  let resumeTrack = false;
  addEventListener('pagehide', () => { resumeTrack = false; });
  if (video) q('#watch').onclick = () => {
    if (!viewer.showModal) { location.href = video.src; return; }
    label.textContent = video.getAttribute('aria-label');
    if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
    if (info) {
      q('.original').hidden = true;
      still.hidden = info.hidden = true;
    }
    if (music && !music.paused) {
      resumeTrack = true;
      music.pause();
    }
    video.hidden = false;
    viewer.showModal();
    video.play().catch(() => { /* Native controls remain available. */ });
  };
  q('.dismiss').onclick = () => viewer.close();
  viewer.addEventListener('close', () => {
    if (!video) return;
    video.pause();
    if (resumeTrack) {
      resumeTrack = false;
      music.play().catch(() => {});
    }
    if (video.readyState) video.currentTime=0;
  });
  viewer.addEventListener('click',e => {
    if(e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if(e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) viewer.close();
  });
  function handleSwipe(element, go) {
    let start;
    element.addEventListener('touchstart', e => { start = e.touches[0]; },{passive:true});
    element.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) go(-Math.sign(dx));
    },{passive:true});
  }
  if (still) handleSwipe(still, step => photo(index + step));
  if (mainShot) handleSwipe(mainShot, step => setView(currentView + step));
  document.addEventListener('keydown', e => {
    if (!viewer.open || !still || still.hidden) return;
    if (e.key === 'ArrowLeft') photo(index - 1);
    if (e.key === 'ArrowRight') photo(index + 1);
  });
}

function setupStore() {
  const root = new URL('.', document.currentScript.src);
  const products = [
    { id: 'pc', page: 'pc-game/', title: 'PC game', detail: 'All 14 missions · Digital download', price: 5, art: 'game/operatives.jpg' },
    { id: 'board', page: 'board-game/', title: 'Board game', detail: 'Rain Register', price: 70, shipping: 25, art: 'tabletop/box-thumb.webp' },
    { id: 'novel', page: 'novel/', title: 'Novel', detail: 'Print edition', price: 25, shipping: 10, art: 'novel/cover.webp' }
  ];
  const bag = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16l1 14H3L4 7zm4 3V6a4 4 0 0 1 8 0v4"/></svg>';
  const store = document.createElement('dialog');
  store.id = 'store';
  store.setAttribute('aria-labelledby', 'store-title');
  store.setAttribute('aria-describedby', 'store-note');
  store.innerHTML = `
    <div class="bar">
      <h2 id="store-title">Store</h2>
      <button class="square" aria-label="Close store" autofocus>
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-close"/></svg>
      </button>
    </div>
    <p id="store-note">Coming soon · USD · US shipping only</p>
    ${products.map(item => `
      <a class="product" data-id="${item.id}" href="${new URL(item.page, root)}">
        <img src="${new URL('assets/' + item.art, root)}" loading="lazy" width="92" height="72" alt="">
        <div><strong>${item.title}</strong><small>${item.detail}</small>
          ${item.shipping ? `<small>$${item.shipping} shipping · $${item.price + item.shipping} before tax</small>` : ''}</div>
        <span>$${item.price}</span>
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-right"/></svg>
      </a>`).join('')}
    <p class="samples"><a href="${new URL('pc-game/#downloads', root)}">Try the demo</a>
      <a href="${new URL('novel/#chapter-1', root)}">Read Chapter 1</a></p>`;
  document.body.append(store);
  store.querySelector('button').onclick = () => store.close();
  store.addEventListener('click', e => {
    if (e.target === store || e.target.closest('a')) store.close();
  });
  for (const button of document.querySelectorAll('[data-store]')) {
    button.insertAdjacentHTML('afterbegin', bag);
    button.hidden = false;
    button.onclick = () => {
      for (const row of store.querySelectorAll('.product')) {
        row.classList.toggle('selected', row.dataset.id === button.dataset.store);
      }
      store.showModal();
    };
  }
}
setupStore();
