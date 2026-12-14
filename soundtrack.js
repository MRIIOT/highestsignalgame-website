// Shared by the home screen and all three formats. Only load audio on request.
(() => {
  const media = new URL('assets/media/', document.currentScript.src);
  const tracks = [
    { id: 'opening', title: 'Opening', seconds: 123.75 },
    { id: 'assassinate', title: 'Assassinate', seconds: 208 },
    { id: 'danger', title: 'Danger', seconds: 96 },
    { id: 'night-circuit', title: 'Night Circuit', seconds: 120 },
    { id: 'menu', title: 'Main Menu', seconds: 48 }
  ];
  const two = n => String(n).padStart(2, '0');
  const clock = seconds => Math.floor(seconds / 60) + ':' + two(Math.floor(seconds % 60));
  const total = tracks.reduce((sum, track) => sum + track.seconds, 0);
  const icon = paths => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${paths}</svg>`;
  const next = icon('<path fill="currentColor" stroke="none" d="M4 4v16l12-8zM17 4h3v16h-3z"/>');
  const play = icon('<path fill="currentColor" stroke="none" d="M6 3v18l14-9z"/>');
  const pause = icon('<path fill="currentColor" stroke="none" d="M5 4h5v16H5zM14 4h5v16h-5z"/>');
  const volumeIcon = icon('<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/>');

  const panel = document.createElement('dialog');
  panel.id = 'soundtrack';
  panel.setAttribute('aria-labelledby', 'soundtrack-title');
  panel.innerHTML = `
    <div class="album-bar">
      <h2 id="soundtrack-title">Soundtrack</h2>
      <span>${two(tracks.length)} tracks <b>/</b> ${clock(Math.round(total))}</span>
      <button class="square" aria-label="Close soundtrack" data-close>
        ${icon('<path d="M4 4l16 16M4 20 20 4"/>')}
      </button>
    </div>
    <div class="album">
      <div class="deck">
        <div class="record">
          <div class="sleeve"></div>
          <div class="now" aria-live="polite" aria-atomic="true">
            <small></small>
            <strong></strong>
          </div>
        </div>
        <div class="scrubber">
          <input type="range" aria-label="Playback position" min="0" step="0.1" value="0">
          <span class="elapsed">0:00</span><span class="length"></span>
        </div>
        <div class="transport">
          <button data-prev aria-label="Previous track">${next}</button>
          <button data-toggle></button>
          <button data-next aria-label="Next track">${next}</button>
          <label class="level">${volumeIcon}<input type="range" aria-label="Volume" min="0" max="100" value="100"></label>
        </div>
        <div class="audio-error" role="status"></div>
      </div>
      <div class="tracklist">
        <ol aria-label="Soundtrack tracks">${tracks.map((t,i) => `
          <li><button type="button">
            <span class="track-no">${two(i+1)}</span><span>${t.title}</span>
            <span class="duration">${clock(Math.round(t.seconds))}</span>
          </button></li>`).join('')}
        </ol>
        <p>Tracks 01–03 are remixes of Russell Shaw’s <em>Syndicate</em> score.</p>
      </div>
    </div>
    <audio id="music" preload="none"></audio>`;
  document.body.append(panel);

  const find = s => panel.querySelector(s);
  const audio = find('audio');
  const buttons = [...panel.querySelectorAll('li button')];
  const toggle = find('[data-toggle]');
  const progress = find('.scrubber input');
  const volume = find('.level input');
  const notice = find('.audio-error');
  const mini = document.querySelector('#sound');
  const miniTitle = document.querySelector('#mini-title');
  const opener = document.querySelector('[data-soundtrack]');
  const direct = () => location.hash === '#soundtrack';
  let current = tracks.findIndex(t => t.id === 'danger');

  function paint(slider) {
    slider.style.setProperty('--progress', (100 * slider.value / slider.max) + '%');
  }
  function updateTime() {
    const t = audio.currentTime;
    progress.value = t;
    paint(progress);
    find('.elapsed').textContent = clock(t);
    progress.setAttribute('aria-valuetext', clock(t) + ' of ' + clock(Math.round(progress.max)));
  }
  function updateButtons() {
    const active = !audio.paused;
    const title = tracks[current].title;
    const label = (active ? 'Pause ' : 'Play ') + title;
    document.body.classList.toggle('music-playing', active);
    toggle.setAttribute('aria-label', label);
    toggle.innerHTML = active ? pause : play;
    if (mini) {
      const action = (active ? 'Pause' : 'Play') + ' soundtrack · ' + title;
      mini.setAttribute('aria-label', action);
      mini.title = action;
      mini.querySelector('use').setAttribute('href', active ? '#i-pause' : '#i-play');
    }
    buttons[current].setAttribute('aria-label', label);
  }
  function select(i, position = 0) {
    buttons[current].removeAttribute('aria-current');
    buttons[current].removeAttribute('aria-label');
    current = (i + tracks.length) % tracks.length;
    const track = tracks[current];
    buttons[current].setAttribute('aria-current', 'true');
    find('.now small').textContent = 'Track ' + two(current+1) + ' / Highest Signal';
    find('.now strong').textContent = track.title;
    if (miniTitle) miniTitle.textContent = track.title;
    notice.textContent = '';
    progress.max = track.seconds;
    find('.length').textContent = clock(Math.round(track.seconds));
    audio.src = new URL(track.id + '.mp3', media);
    // A seek made before metadata loads can otherwise carry over to another track.
    audio.currentTime = position;
    updateTime();
    updateButtons();
    if ('mediaSession' in navigator && 'MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({title:track.title, album:'Highest Signal'});
    }
  }
  async function start() {
    notice.textContent = '';
    if (miniTitle) miniTitle.textContent = tracks[current].title;
    if (audio.error) audio.load();
    try { await audio.play(); }
    catch (error) {
      if (error.name === 'AbortError') return;
      updateButtons();
      if (error.name === 'NotAllowedError') notice.textContent = 'Press play to continue.';
    }
  }
  function togglePlay() {
    if (audio.paused) start();
    else audio.pause();
  }
  function playTrack(i) {
    select(i);
    start();
  }
  function showPlayer() {
    if (panel.open) return;
    panel.showModal();
    panel.scrollTop = 0;
    toggle.focus({preventScroll:true});
  }

  select(current);
  buttons.forEach((button,i) => {
    button.onclick = () => i === current ? togglePlay() : playTrack(i);
  });
  if (mini) {
    mini.onclick = togglePlay;
    mini.hidden = false;
  }
  toggle.onclick = togglePlay;
  find('[data-prev]').onclick = () => playTrack(current-1);
  find('[data-next]').onclick = () => playTrack(current+1);
  progress.oninput = () => {
    audio.currentTime = Number(progress.value);
    updateTime();
  };
  volume.oninput = () => {
    audio.volume = volume.value / 100;
    paint(volume);
  };
  paint(volume);
  audio.addEventListener('play', updateButtons);
  audio.addEventListener('error', () => {
    notice.textContent = 'Track unavailable. Try again or choose another track.';
    if (miniTitle) miniTitle.textContent = 'Retry';
  });
  audio.addEventListener('pause', updateButtons);
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('ended', () => playTrack(current+1));
  if ('mediaSession' in navigator) {
    for (const [action, step] of [['previoustrack', -1], ['nexttrack', 1]]) {
      try {
        navigator.mediaSession.setActionHandler(action, () => {
          if (!document.querySelector('#viewer[open] video:not([hidden])')) playTrack(current+step);
        });
      } catch { /* Some browsers support only basic media keys. */ }
    }
  }

  opener.onclick = showPlayer;
  find('[data-close]').onclick = () => panel.close();
  panel.addEventListener('click', e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) panel.close();
  });
  panel.addEventListener('close', () => {
    if (direct()) history.replaceState(null, '', location.pathname + location.search);
    if (!opener.getClientRects().length) document.querySelector('#menu')?.focus();
  });
  addEventListener('hashchange', () => { if (direct()) showPlayer(); });
  if (direct()) showPlayer();
  // Hand the current song to the next edition in this tab only. A direct
  // visit, a refresh or a shared link must never start music on its own.
  const key = 'hs-soundtrack';
  const pages = ['.', 'pc-game/', 'board-game/', 'novel/'].map(path => new URL(path, document.currentScript.src).href);
  document.addEventListener('click', e => {
    if (audio.paused && !audio.currentTime && audio.volume === 1 && tracks[current].id === 'danger') return;
    const link = e.target.closest('a');
    if (!link || !pages.includes(link.href) || link.target || e.defaultPrevented ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        to: link.href, at: Date.now(), id: tracks[current].id, time: audio.currentTime,
        volume: audio.volume, playing: !audio.paused
      }));
    } catch { /* Browsing with storage disabled still allows playback. */ }
  });
  addEventListener('pagehide', () => audio.pause());
  addEventListener('pageshow', () => {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { return; }
    if (saved?.to !== location.href || Date.now() - saved.at > 15000) return;
    const i = tracks.findIndex(t => t.id === saved.id);
    if (i < 0) return;
    select(i, saved.time);
    volume.value = saved.volume * 100;
    volume.oninput();
    if (saved.playing) start();
  });
})();
