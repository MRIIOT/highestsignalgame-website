// A deferred script can run before the browser has resolved the initial :target.
function linkedChapter() {
  if (!location.hash) return null;
  const target = document.getElementById(location.hash.slice(1));
  return target?.matches('#reader .chapter') ? target : null;
}

function revealBellwether() {
  const clip = document.querySelector('.bellwether video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || navigator.connection?.saveData || linkedChapter()) {
    clip.remove();
    return;
  }

  // The still is the last video frame. Replace the clip directly, without a dissolve.
  // Time out a stalled download, not a reveal that is still playing.
  let timeout = setTimeout(finish, 4000);
  clip.ontimeupdate = () => {
    clearTimeout(timeout);
    timeout = setTimeout(finish, 4000);
  };
  function finish() {
    clip.ontimeupdate = null;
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

const book = document.querySelector('#chapters');
const contents = book.querySelectorAll('#contents a');
const reader = document.querySelector('#reader');
const tools = reader.querySelector('.tool-buttons');
const originalTitle = document.title;
let chapter, chapterTitle, story;
const smaller = document.querySelector('#smaller');
const larger = document.querySelector('#larger');
const paper = document.querySelector('#paper');
function adjustSize(delta) {
  // The reader may be hidden when this script first runs.
  const current = parseFloat(getComputedStyle(reader).getPropertyValue('--size'));
  if (!Number.isFinite(current)) return;
  const size = Math.min(29, Math.max(17, current + delta));
  reader.style.setProperty('--size', size + 'px');
  smaller.disabled = size === 17;
  larger.disabled = size === 29;
}
smaller.onclick = () => adjustSize(-2);
larger.onclick = () => adjustSize(2);
paper.onclick = () => {
  paper.setAttribute('aria-pressed', String(reader.classList.toggle('paper')));
};

const bar = document.querySelector('.topbar');
function updateProgress() {
  if (!chapter) {
    bar.style.setProperty('--progress', 0);
    return;
  }
  const rect = chapter.getBoundingClientRect();
  const start = bar.offsetHeight;
  const fraction = (start - rect.top) / (rect.height - innerHeight + start);
  bar.style.setProperty('--progress', Math.max(0, Math.min(1, fraction)));
}
addEventListener('scroll', updateProgress, {passive:true});
addEventListener('resize', updateProgress);
new ResizeObserver(updateProgress).observe(reader);

const readerStatus = reader.querySelector('.reader-status');
const copyButton = reader.querySelector('#copy-chapter');
const copyLink = reader.querySelector('#copy-link');
const manualCopy = reader.querySelector('#manual-copy');
const copyField = manualCopy.querySelector('textarea');
let copyReset, pendingCopy;

function selectCopyField() {
  copyField.focus();
  copyField.select();
  copyField.setSelectionRange(0, copyField.value.length);
}
manualCopy.querySelector('.select-text').onclick = selectCopyField;
manualCopy.querySelector('.square').onclick = () => {
  if (manualCopy.close) manualCopy.close();
  else manualCopy.removeAttribute('open');
};
function resetCopy() {
  clearTimeout(copyReset);
  pendingCopy = null;
  copyButton.classList.remove('copied');
  copyButton.querySelector('use').setAttribute('href', '#i-copy');
  copyLink.classList.remove('copied');
  copyLink.querySelector('use').setAttribute('href', '#i-link');
  readerStatus.textContent = '';
}
async function copyChapter(event) {
  const button = event.currentTarget;
  const isLink = button === copyLink;
  // Use the public chapter URL even when the reader arrived with a query string.
  const text = isLink
    ? new URL('#' + chapter.id, document.querySelector('link[rel="canonical"]').href).href
    : [document.querySelector('#book-title').textContent, chapterTitle,
       ...story.map(el => el.textContent.trim())].join('\n\n');
  resetCopy();
  pendingCopy = event;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (pendingCopy !== event) return;
    manualCopy.querySelector('#copy-title').textContent = button.title;
    copyField.setAttribute('aria-label', isLink ? 'Chapter link' : 'Full chapter text');
    copyField.value = text;
    if (manualCopy.showModal) manualCopy.showModal();
    else manualCopy.setAttribute('open', '');
    selectCopyField();
    return;
  }
  if (pendingCopy !== event) return;
  button.classList.add('copied');
  button.querySelector('use').setAttribute('href', '#i-check');
  readerStatus.textContent = isLink ? 'Chapter link copied' : 'Chapter text copied';
  copyReset = setTimeout(resetCopy, 2400);
}
copyButton.onclick = copyLink.onclick = copyChapter;

const setNarration = window.speechSynthesis && window.SpeechSynthesisUtterance
  ? setupNarration(window.speechSynthesis) : null;

// Anchor pagination to a chapter so the same entry stays visible after resizing or reading.
function setupContents() {
  const list = book.querySelector('#contents-list');
  const pager = book.querySelector('.contents-pager');
  const back = pager.querySelector('#contents-back');
  const next = pager.querySelector('#contents-next');
  const count = pager.querySelector('.contents-count');
  const status = pager.querySelector('.contents-status');
  const links = Array.from(contents);
  const capacity = () => parseInt(getComputedStyle(list).getPropertyValue('--per-page'), 10) || links.length;
  let anchor = 0;
  let first = 0;
  let perPage = 0;

  function display(index) {
    perPage = capacity();
    anchor = index;
    first = Math.floor(anchor / perPage) * perPage;
    const end = Math.min(first + perPage, links.length);
    links.forEach((link, i) => {
      link.parentElement.hidden = i < first || i >= end;
    });
    list.scrollTop = 0;
    const page = first / perPage + 1;
    const pages = Math.ceil(links.length / perPage);
    back.disabled = first === 0;
    next.disabled = end === links.length;
    pager.hidden = pages === 1;
    count.textContent = page + ' / ' + pages;
    const label = i => links[i].querySelector('small').textContent;
    status.textContent = 'Contents page ' + page + ' of ' + pages + '. ' + label(first) + ' through ' + label(end - 1) + '.';
  }
  function turn(direction) {
    const target = first + direction * perPage;
    if (target < 0 || target >= links.length) return;
    display(target);
    links[first].focus({preventScroll:true});
  }
  back.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  book.addEventListener('keydown', event => {
    if (!book.matches(':target,.is-open')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turn(event.key === 'ArrowLeft' ? -1 : 1);
  });
  display(0);
  new ResizeObserver(() => {
    if (capacity() !== perPage) {
      const focus = links.indexOf(document.activeElement);
      display(focus < 0 ? anchor : focus);
    }
  }).observe(book);
  return link => display(links.indexOf(link));
}
const showContentsPage = setupContents();

// Let real links handle bookmarks and history. Reuse one set of reading tools.
function showSelection() {
  chapter = linkedChapter();
  const open = Boolean(chapter) || location.hash === '#chapters';
  book.classList.toggle('is-open', Boolean(chapter));
  book.querySelector('#open-book').inert = open;
  for (const link of contents) {
    if (chapter && link.hash === location.hash) {
      link.setAttribute('aria-current', 'page');
      showContentsPage(link);
    }
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('#nav a[href^="./#"]')) {
    if (link.hash === (open ? '#chapters' : '#overview')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  resetCopy();
  if (manualCopy.open) manualCopy.querySelector('.square').click();
  tools.hidden = !chapter;
  if (chapter) {
    const heading = chapter.querySelector('.chapter-heading');
    chapterTitle = heading.querySelector('.eyebrow').textContent + ' — ' + heading.querySelector('h2').textContent;
    story = [...chapter.querySelector('.prose').children];
    heading.querySelector('.reading-tools').append(tools);
    document.title = chapterTitle + ' | Highest Signal';
    chapter.focus({preventScroll:true});
  } else {
    document.title = originalTitle;
    story = [];
    if (open && !book.contains(document.activeElement)) book.focus({preventScroll:true});
  }
  setNarration?.(chapter ? [chapter.querySelector('h2'), ...story.filter(el => el.tagName !== 'HR')] : []);
  updateProgress();
}
addEventListener('hashchange', showSelection);
addEventListener('keydown', event => {
  if (event.key === 'Escape' && location.hash === '#chapters' && !document.querySelector('dialog[open], #nav.open')) {
    location.hash = 'overview';
  }
}, true);
showSelection();

function setupNarration(synth) {
  const q = selector => document.querySelector(selector);
  const start = q('#read-aloud');
  const player = q('#narration');
  const notice = q('.player-notice');
  const toggle = q('#toggle-reading');
  const follow = q('#reader-follow');
  const voice = q('#reader-voice');
  const speed = q('#reader-rate');
  const position = q('#reader-position');
  const music = q('#music');
  let lines = [];
  const icon = button => button.querySelector('use');
  let voices = [];
  let index = 0;
  let offset = 0;
  let current;
  let timer;
  let playing = false;
  start.hidden = false;

  function loadVoices() {
    const selected = voice.value;
    voices = synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang));
    voice.length = 1;
    for (const v of voices) {
      const name = v.name.replace(/^Microsoft | - English.*$/g, '');
      voice.add(new Option(name + ' · ' + v.lang, v.voiceURI));
    }
    if (selected && voices.some(v => v.voiceURI === selected)) voice.value = selected;
  }
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);

  function showLine() {
    if (follow.getAttribute('aria-pressed') !== 'true') return;
    const line = lines[index];
    const rect = line.getBoundingClientRect();
    const top = bar.offsetHeight + 10;
    const bottom = player.getBoundingClientRect().top - 12;
    if (rect.height > bottom - top) {
      // A large-text paragraph can fill several phone screens.
      const y = rect.top + rect.height * offset / line.textContent.length;
      scrollBy({top: y - top - 20, behavior:'instant'});
    } else if (rect.top < top || rect.bottom > bottom) {
      line.scrollIntoView({block:'center', behavior:'instant'});
    }
  }

  function setPosition(next) {
    lines[index].classList.remove('speaking');
    index = next;
    offset = 0;
    position.value = index;
    position.setAttribute('aria-valuetext', Math.round(index / position.max * 100) + '%');
    if (!player.hidden) lines[index].classList.add('speaking');
  }

  function updateControls() {
    const action = playing ? 'Pause reading' : 'Resume reading';
    toggle.title = action;
    toggle.setAttribute('aria-label', action);
    icon(toggle).setAttribute('href', playing ? '#i-pause' : '#i-play');
    icon(start).setAttribute('href', player.hidden ? '#i-speaker' : playing ? '#i-pause' : '#i-play');
    start.title = player.hidden ? 'Read aloud' : action;
    start.setAttribute('aria-label', start.title);
  }

  function cancelSpeech() {
    clearTimeout(timer);
    if (!current) return;
    current = null; // Ignore late callbacks when changing position, speed or voice.
    synth.cancel();
  }
  function pause() {
    playing = false;
    cancelSpeech();
    updateControls();
  }
  function stop() {
    player.hidden = true;
    pause();
    if (lines.length) setPosition(0);
  }
  function unavailable() {
    pause();
    notice.textContent = 'Reading interrupted. Resume, try another voice, or use Copy chapter text.';
  }

  // Some speech engines stop partway through long utterances. Use short phrases,
  // preferring sentence breaks and keeping the original word offsets for resuming.
  function speak() {
    if (!playing) return;
    const text = index === 0 ? chapterTitle : lines[index].textContent;
    const from = offset;
    let to = text.length;
    if (to - from > 150) {
      const part = text.slice(from, from + 150);
      const end = [...part.matchAll(/[.?!][”’]?\s/g)].pop();
      const comma = part.lastIndexOf(', ');
      const cut = end ? end.index + end[0].length : comma > 55 ? comma + 2 : part.lastIndexOf(' ') + 1;
      to = from + (cut || 150);
    }
    const speech = new SpeechSynthesisUtterance(text.slice(from, to));
    current = speech;
    const selected = voices.find(v => v.voiceURI === voice.value);
    if (selected) speech.voice = selected;
    speech.lang = selected?.lang || 'en-US';
    speech.rate = Number(speed.value);
    speech.onstart = () => {
      if (current !== speech) return;
      clearTimeout(timer);
      timer = setTimeout(unavailable, 45000);
      showLine();
    };
    speech.onboundary = event => {
      if (current === speech && event.name === 'word') offset = from + event.charIndex;
    };
    speech.onerror = () => { if (current === speech) unavailable(); };
    speech.onend = () => {
      if (current !== speech) return;
      current = null;
      clearTimeout(timer);
      let delay = 0;
      if (to < text.length) offset = to;
      else {
        if (index === lines.length - 1) { stop(); return; }
        delay = lines[index].nextElementSibling?.tagName === 'HR' ? 700 : 120;
        setPosition(index + 1);
      }
      timer = setTimeout(speak, delay);
    };
    timer = setTimeout(unavailable, 10000);
    try { synth.speak(speech); } catch { unavailable(); }
  }

  function play() {
    music?.pause();
    notice.textContent = '';
    playing = true;
    player.hidden = false;
    lines[index].classList.add('speaking');
    updateControls();
    speak();
  }
  start.onclick = toggle.onclick = () => playing ? pause() : play();
  q('#stop-reading').onclick = () => {
    stop();
    start.focus({preventScroll:true});
  };
  voice.onchange = speed.onchange = () => {
    if (playing) { cancelSpeech(); speak(); }
  };
  follow.onclick = () => {
    follow.setAttribute('aria-pressed', String(follow.getAttribute('aria-pressed') !== 'true'));
    showLine();
  };
  position.oninput = () => {
    cancelSpeech();
    setPosition(Number(position.value));
    showLine();
    // Some sliders omit change when the thumb returns to its starting point.
    if (playing) timer = setTimeout(speak, 250);
  };
  position.onchange = () => {
    if (!current) { clearTimeout(timer); speak(); }
  };
  music?.addEventListener('play', () => { if (!music.paused && playing) pause(); });
  addEventListener('pagehide', stop);
  return next => {
    stop();
    lines = next;
    position.max = Math.max(0, lines.length - 1);
    notice.textContent = '';
  };
}
