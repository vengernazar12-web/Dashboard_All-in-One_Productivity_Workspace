const WORKER_TIMEZONE_API = 'https://timezone-fetch.dark-backend.workers.dev';

async function initAllTimezones() {
  try {
    const resp = await fetch(WORKER_TIMEZONE_API, {
      method: 'POST',
      headers: {'Content-Type': 'application/json',},
      body: JSON.stringify({
        timeZone: '',
        need: 'list',
      })
    });
    const data = await resp.json();
    timezonesArr = data.zones;
  } catch {
    showPreloader(false);
    showBodyScroll();
    return showResponseFn('Something went wrong...');
  }

  renderTimezoneSelects();
  renderTimezones();
}

const timezoneWrap = document.querySelector('.timezone-wrap');
timezoneWrap.addEventListener('click', e => {
  const target = e.target;
  if(!target.closest('.time-zone-info-block') && showZoneTimeBlock.classList.contains('open')) {
    showZoneTimeBlock.classList.remove('open');
  }
})
// Open
const openTimezoneWrapBtn = dashboardSidebar.querySelector('.open-timezone-wrap');
openTimezoneWrapBtn.addEventListener('click', async () => {
  if(timezoneWrap.classList.contains('show')) return;
  closeAllWraps();
  history.pushState({}, null, '#timezones');
  document.title = 'Dashboard ∙ Timezones';
  preloaderProgress.max = 1;
  preloaderProgress.value = 0;
  whatIsLoadingText.textContent = 'Start...';
  showPreloader();

  searchTimezonesInput.value = '';

  if(!timezonesArr.length) await initAllTimezones();

  preloaderProgress.value = 1;

  setTimeout(() => showPreloader(false), 500);
  timezoneWrap.classList.add('show');
})

const timezonesLoader = timezoneWrap.querySelector('.loader');

// Timezones arr
let timezonesArr = [];
let initUsedTimezonesArr = [];

// Time zone info
const showZoneTimeBlock = timezoneWrap.querySelector('.time-zone-info-block');

// Show time zone info fn
let timeZoneInfoTimer = null;
function showTimeZoneInfo(timeZone) {
  if(timeZoneInfoTimer !== null) return showResponseFn('You already have a request in progress!');

  clearTimeout(timeZoneInfoTimer);
  timeZoneInfoTimer = setTimeout(async () => {
    timezonesLoader.style.display = 'block';

    try {
      const resp = await fetch(WORKER_TIMEZONE_API, {
        method: 'POST',
        headers: {'Content-Type': 'application/json',},
        body: JSON.stringify({
          timeZone: timeZone,
          need: 'time',
        })
      });
      const data = await resp.json();

      showZoneTimeBlock.innerHTML = `
    <div class="time-zone-header">
        <div>
            <p class="time-zone-label">LOCAL TIME</p>
            <h2>${hashHtmlSymbols(data.formatted)}</h2>
            <p>${hashHtmlSymbols(data.zoneName)}</p>
        </div>

        <div class="time-zone-clock-icon">◷</div>
    </div>

    <div class="time-zone-country">
        <img src="https://flagsapi.com/${hashHtmlSymbols(data.countryCode)}/flat/64.png" alt="${hashHtmlSymbols(data.countryName)} flag">
        <div>
            <strong>${hashHtmlSymbols(data.countryName)}</strong>
            <p>${hashHtmlSymbols(data.cityName || data.regionName || data.zoneName)}</p>
        </div>
    </div>

    <div class="time-zone-metrics">
        <div class="time-zone-item">
            <p>GMT offset</p>
            <strong>${data.gmtOffset >= 0 ? '+' : ''}${data.gmtOffset / 3600}h</strong>
        </div>

        <div class="time-zone-item">
            <p>Abbreviation</p>
            <strong>${hashHtmlSymbols(data.abbreviation)}</strong>
        </div>

        <div class="time-zone-item">
            <p>DST</p>
            <strong>${data.dst === '1' ? 'Active' : data.dst === '0' ? 'Inactive' : 'Unknown'}</strong>
        </div>

        <div class="time-zone-item">
            <p>Timestamp</p>
            <strong>${data.timestamp ?? '—'}</strong>
        </div>
    </div>

    <div class="time-zone-extra">
        <h3>Timezone details</h3>

        <div class="time-zone-details">
            <div>
                <p>Country code</p>
                <strong>${hashHtmlSymbols(data.countryCode)}</strong>
            </div>

            <div>
                <p>City</p>
                <strong>${hashHtmlSymbols(data.cityName || '—')}</strong>
            </div>

            <div>
                <p>Region</p>
                <strong>${hashHtmlSymbols(data.regionName || '—')}</strong>
            </div>

            <div>
                <p>Next abbreviation</p>
                <strong>${hashHtmlSymbols(data.nextAbbreviation || '—')}</strong>
            </div>

            <div>
                <p>Zone start</p>
                <strong>${data.zoneStart ?? '—'}</strong>
            </div>

            <div>
                <p>Zone end</p>
                <strong>${data.zoneEnd ?? '—'}</strong>
            </div>
        </div>
    </div>

    ${data.message ? `
        <div class="time-zone-message">
            ${hashHtmlSymbols(data.message)}
        </div>
    ` : ''}
`;

      showZoneTimeBlock.classList.add('open');
    } catch(e) {
      console.error(e);
      showResponseFn('Sorry, something went wrong...');
    } finally {
      timezonesLoader.style.display = 'none';
      timeZoneInfoTimer = null;
    }
  });
}

// All timezones container
const allTimezonesCont = timezoneWrap.querySelector('.all-timezones-container');
allTimezonesCont.addEventListener('click', e => {
  if(showZoneTimeBlock.classList.contains('open')) return showZoneTimeBlock.classList.remove('open');
  const val = e.target.dataset?.value;
  if(val) showTimeZoneInfo(val);
})

// Render select options
function renderTimezoneSelects() {
  const set = new Set(timezonesArr.map(o => o.zoneName.split('/')[0]));

  selectTimezone.textContent = '';

  const frag = document.createDocumentFragment();

  for(let reg of set) {
    const o = document.createElement('option');
    o.textContent = reg;
    o.value = reg;
    frag.appendChild(o);
  }
  // Add "all" option
  const option = document.createElement('option');
  option.textContent = 'All';
  option.value = 'All';
  frag.appendChild(option);
  // Add all options
  selectTimezone.appendChild(frag);

  const savedValue = localStorage.getItem('timezone');
  selectTimezone.value = savedValue ? savedValue : 'All';
}

// Render timezones
function renderTimezones() {
  initUsedTimezonesArr = [];
  const v = selectTimezone.value;

  allTimezonesCont.textContent = '';

  const frag = document.createDocumentFragment();

  if(v === 'All') {
    for(let t of timezonesArr) {
      const pre = document.createElement('pre');
      pre.textContent = `${t.countryCode} | ${t.countryName}\nZone: ${t.zoneName}`;
      pre.dataset.value = t.zoneName;
      frag.appendChild(pre);
      initUsedTimezonesArr.push(t);
    }
  }
  else {
    for(let t of timezonesArr) {
      if(t.zoneName.startsWith(v)) {
        const pre = document.createElement('pre');
        pre.textContent = `${t.countryCode} | ${t.countryName}\nZone: ${t.zoneName}`;
        pre.dataset.value = t.zoneName;
        frag.appendChild(pre);
        initUsedTimezonesArr.push(t);
      }
    }
  }

  allTimezonesCont.appendChild(frag);
}

// Select timezone
const selectTimezone = timezoneWrap.querySelector('.select-timezone');
selectTimezone.addEventListener('change', () => {
  searchTimezonesInput.value = '';
  renderTimezones();
  localStorage.setItem('timezone', selectTimezone.value);
})

// Search timezones input
let searchTimeZonesTimer = null;
const searchTimezonesInput = timezoneWrap.querySelector('.search-timezone-input');
searchTimezonesInput.addEventListener('keydown', e => {
  if(e.key === '|') return e.preventDefault();
})
searchTimezonesInput.addEventListener('input', () => {
  const val = searchTimezonesInput.value.toLowerCase().trim();
  if(!val) return renderTimezones();
  else renderFoundTimezones(val);
})

function renderFoundTimezones(val) {
  const safeVal = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regExp = new RegExp(safeVal, 'gi');

  allTimezonesCont.textContent = '';
  const frag = document.createDocumentFragment();

  for(let t of initUsedTimezonesArr) {
    const text = `${t.countryCode} | ${t.countryName}\nZone: ${t.zoneName}`;
    if(text.toLowerCase().includes(val)) {
      const pre = document.createElement('pre');
      pre.innerHTML = text.replace(regExp, '<mark>$&</mark>');
      pre.dataset.value = t.zoneName;
      frag.appendChild(pre);
    }
  }
  allTimezonesCont.appendChild(frag);
}