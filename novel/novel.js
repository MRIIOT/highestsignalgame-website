function revealBellwether() {
  const clip = document.querySelector('.bellwether video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || navigator.connection?.saveData || location.hash === '#chapter-1') {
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

// Use just the published heading and story. Extra blank lines mark scene breaks.
const chapterTitle = chapter.querySelector('.eyebrow').textContent + ' — ' + chapter.querySelector('h2').textContent;
const story = [...prose.children];
const readerStatus = chapter.querySelector('.reader-status');
const copyButton = chapter.querySelector('#copy-chapter');
const manualCopy = chapter.querySelector('#manual-copy');
const copyField = manualCopy.querySelector('textarea');
let copyReset;

function selectChapter() {
  copyField.focus();
  copyField.select();
  copyField.setSelectionRange(0, copyField.value.length);
}
manualCopy.querySelector('.select-text').onclick = selectChapter;
manualCopy.querySelector('.square').onclick = () => {
  if (manualCopy.close) manualCopy.close();
  else manualCopy.removeAttribute('open');
};
copyButton.onclick = async () => {
  const text = [document.querySelector('#book-title').textContent, chapterTitle,
    ...story.map(el => el.textContent.trim())].join('\n\n');
  clearTimeout(copyReset);
  copyButton.classList.remove('copied');
  copyButton.querySelector('use').setAttribute('href', '#i-copy');
  readerStatus.textContent = '';
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Keep plain text available even in browsers that prohibit clipboard access.
    copyField.value = text;
    if (manualCopy.showModal) manualCopy.showModal();
    else manualCopy.setAttribute('open', '');
    selectChapter();
    return;
  }
  copyButton.classList.add('copied');
  copyButton.querySelector('use').setAttribute('href', '#i-check');
  readerStatus.textContent = 'Chapter copied';
  copyReset = setTimeout(() => {
    copyButton.classList.remove('copied');
    copyButton.querySelector('use').setAttribute('href', '#i-copy');
    readerStatus.textContent = '';
  }, 2400);
};

if (window.speechSynthesis && window.SpeechSynthesisUtterance) setupNarration(window.speechSynthesis);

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
  const lines = [q('#chapter-title'), ...story.filter(el => el.tagName !== 'HR')];
  const icon = button => button.querySelector('use');
  let voices = [];
  let index = 0;
  let offset = 0;
  let current;
  let timer;
  let playing = false;
  position.max = lines.length - 1;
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
    start.querySelector('span').textContent = player.hidden ? 'Read aloud' : playing ? 'Pause' : 'Resume';
    start.title = player.hidden ? 'Read aloud using your browser’s voices' : action;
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
    setPosition(0);
  }
  function unavailable() {
    pause();
    notice.textContent = 'Reading interrupted. Resume, try another voice, or use Copy chapter.';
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
}
