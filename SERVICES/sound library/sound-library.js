const SOUND_LIBRARY_API = "https://sound-library.dark-backend.workers.dev?query=";

function soundLibraryRenderResults(data) {
  soundLibraryResultCont.innerHTML = data
    ?.map(obj => `
      <div class="sound-card">
        <div class="sound-card-main">
          <button
            class="play-sound pause"
            type="button"
            data-sound="${obj.previews?.['preview-hq-mp3'] || ''}"
            aria-label="Play sound"
          ></button>

          <div class="sound-card-info">
            <a
              class="sound-card-name"
              href="${obj.url}"
              target="_blank"
              rel="noopener noreferrer"
            >${escapeHtmlSymbols(obj.name)}</a>

            <div class="sound-card-meta">
              <p class="sound-card-author">${escapeHtmlSymbols(obj.username) || 'Unknown'}</p>
              <p class="sound-card-duration">${soundLibraryFormatDuration(obj.duration)}</p>
              <p class="sound-card-downloads">${obj.num_downloads ?? 0} downloads</p>
              <p class="sound-card-rating">★ ${obj.avg_rating ?? '—'}</p>
            </div>
          </div>
        </div>

        <div class="sound-card-waveform">
          ${obj.images?.waveform_m || obj.images?.spectral_m
        ? `<img src="${obj.images.waveform_m || obj.images.spectral_m}" alt="" loading="lazy">`
        : ''
      }

          <div class="sound-card-progress"><div class="sound-progress-fill"></div></div>
        </div>

        <div class="sound-card-tags">${(obj.tags || []).map(tag => `<p class="sound-tag">${escapeHtmlSymbols(tag)}</p>`).join('')}</div>

        <div class="sound-card-footer">
          <a
            class="sound-card-license"
            href="${obj.license || '#'}"
            target="_blank"
            rel="noopener noreferrer"
          >License</a>

          <a href="${obj.previews?.['preview-hq-mp3'] || ''}" download="DASHBOARD_SOUND__${crypto.randomUUID()}">DOWNLOAD</a>

          <a
            class="sound-card-source"
            href="${obj.url}"
            target="_blank"
            rel="noopener noreferrer"
          >View on Freesound ↗</a>
        </div>
      </div>
`).join('') || '<h2>No sounds found.</h2>';
}

function soundLibraryFormatDuration(seconds = 0) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);

  return `${min}:${String(sec).padStart(2, '0')}`;
}

const soundLibraryWrap = document.querySelector('div.sound-library-wrap');
// Open
const openSoundLibraryBtn = dashboardSidebar.querySelector('button.open-sound-library-wrap');
openSoundLibraryBtn.addEventListener('click', async () => {
  if (!soundLibraryResultCont.childElementCount) {
    showPreloader();
    loadingTextEl.textContent = 'Loading sound library...';
    preloaderProgress.max = 1;
    preloaderProgress.value = 0;

    const data = await fetch(`${SOUND_LIBRARY_API}`)
      .then(r => r.json());

    soundLibraryRenderResults(data.results);

    soundLibrarySearchInput.value = '';

    preloaderProgress.value = 1;
    setTimeout(() => showPreloader(false), 400);
  }

  closeAllWraps();
  soundLibraryWrap.classList.add('show');
  history.pushState(null, null, '#soundLibrary');
  document.title = 'Dashboard ∙ Sound library';
});

// Logic
const soundLibraryLoader = soundLibraryWrap.querySelector('.loader');
const soundLibraryAudioTag = soundLibraryWrap.querySelector('audio');

const soundLibrarySearchInput = soundLibraryWrap.querySelector('input');

const soundLibrarySearchBtn = soundLibraryWrap.querySelector('button.search');
soundLibrarySearchBtn.addEventListener('click', async () => {
  const value = soundLibrarySearchInput.value.trim();
  if(!value) return;

  soundLibraryResultCont.textContent = 'Loading...';
  soundLibraryLoader.style.display = 'block';
  soundLibrarySearchInput.value = '';
  soundLibrarySearchBtn.disabled = true;

  try {
    const data = await fetch(`${SOUND_LIBRARY_API}${value}`)
      .then(r => r.json());

    soundLibraryRenderResults(data.results);
  } catch (e) { soundLibraryResultCont.textContent = `Error: ${e.message}`; }
  finally {
    soundLibrarySearchBtn.disabled = false;
    soundLibraryLoader.style.display = 'none';
  }
});

let activeSoundButton = null;
const soundLibraryResultCont = soundLibraryWrap.querySelector('div.result');
soundLibraryResultCont.addEventListener('click', async e => {
  const target = e.target;

  // PLAY / PAUSE BUTTON
  if (target.closest('.play-sound')) {
    const btn = target.closest('.play-sound');
    const sound = btn.dataset.sound;

    if (!sound) return;

    // Toggle active sound
    if (activeSoundButton === btn) {
      if (soundLibraryAudioTag.paused) {
        try {
          await soundLibraryAudioTag.play();
        } catch (error) {
          if (error.name !== 'AbortError') console.error(error);
        }
      } else {
        soundLibraryAudioTag.pause();
      }

      return;
    }

    // Stop previous sound
    soundLibraryAudioTag.pause();
    soundLibraryAudioTag.currentTime = 0;

    updateSoundButton();

    // Activate new sound
    activeSoundButton = btn;
    soundLibraryAudioTag.src = sound;

    try {
      await soundLibraryAudioTag.play();
    } catch (error) {
      if (error.name !== 'AbortError') console.error(error);
    }

    return;
  }

  // WAVEFORM SEEK
  const waveform = target.closest('.sound-card-waveform');
  if (waveform) {
    const card = waveform.closest('.sound-card');

    const btn = card?.querySelector('.play-sound');
    if (!btn) return;

    const sound = btn.dataset.sound;
    if (!sound) return;

    // Calculate click position
    const rect = waveform.getBoundingClientRect();
    const percent = Math.max(0, Math.min( 1, (e.clientX - rect.left) / rect.width ));

    // Switch audio if another sound is active
    if (activeSoundButton !== btn) return;

    // Wait until duration is available
    if (!Number.isFinite(soundLibraryAudioTag.duration)) {
      await new Promise(resolve => soundLibraryAudioTag.addEventListener( 'loadedmetadata', resolve, { once: true } ));
    }

    soundLibraryAudioTag.currentTime = percent * soundLibraryAudioTag.duration;

    // Start playback if needed
    if (soundLibraryAudioTag.paused) {
      try { await soundLibraryAudioTag.play(); }
      catch (error) { if (error.name !== 'AbortError') console.error(error); }
    }

    return;
  }
});

function updateSoundButton() {
  if (!activeSoundButton) return;

  if (soundLibraryAudioTag.paused) {
    activeSoundButton.classList.remove('play');
    activeSoundButton.classList.add('pause');
  } else {
    activeSoundButton.classList.remove('pause');
    activeSoundButton.classList.add('play');
  }
}

soundLibraryAudioTag.addEventListener('play', updateSoundButton);
soundLibraryAudioTag.addEventListener('pause', updateSoundButton);

soundLibraryAudioTag.addEventListener('ended', () => {
  soundLibraryAudioTag.currentTime = 0;
  updateSoundButton();
});

soundLibraryAudioTag.addEventListener('timeupdate', () => {
  if (!activeSoundButton) return;

  const duration = soundLibraryAudioTag.duration;
  const currentTime = soundLibraryAudioTag.currentTime;

  if (!Number.isFinite(duration) || duration <= 0) return;

  const progress = (currentTime / duration) * 100;

  const card = activeSoundButton.closest('.sound-card');
  const progressFill = card?.querySelector('.sound-progress-fill');

  if (progressFill) progressFill.style.left = `${progress}%`;
});