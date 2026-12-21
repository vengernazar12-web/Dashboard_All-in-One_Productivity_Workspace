const WORKER_WEATHER_API = 'https://weather-fetch.dark-backend.workers.dev/';

const weatherWrap = document.querySelector('.weather-wrap');
weatherWrap.addEventListener('click', e => {
  if(
    searchCityWindow.classList.contains('open')
    && e.target.tagName !== 'BUTTON'
    && !e.target.closest('.search-city-window')
  ) searchCityWindow.classList.remove('open');

  else if(!e.target.closest('.weather-map') && !e.target.closest('.toggle-map')) {
    weatherMapBlock.classList.remove('open');
    weatherMapBlock.firstElementChild.src = '';
  }
})
// Open
const openWeatherWrapBtn = dashboardSidebar.querySelector('.open-weather-wrap');
openWeatherWrapBtn.addEventListener('click', async () => {
  if(weatherWrap.classList.contains('show')) return;
  closeAllWraps();
  history.pushState({}, null, '#weather');
  document.title = 'Dashboard ∙ Weather';

  const savedCityInfo = JSON.parse(localStorage.getItem('city-info'));

  if(savedCityInfo) {
    showPreloader();
    preloaderProgress.max = 1;
    preloaderProgress.value = 0;
    loadingTextEl.textContent = 'Loading saved point weather...';

    await renderInfo(savedCityInfo.coord);

    preloaderProgress.value = 1;
    setTimeout(() => showPreloader(false), 400);
  }

  weatherWrap.classList.add('show');
});

// All weather blocks
const searchCityWindow = weatherWrap.querySelector('.search-city-window');

// Container delegation
const searchCityCont = searchCityWindow.querySelector('.all-found-cities-cont');
searchCityCont.addEventListener('click', async e => {
  if(e.target.tagName === 'P') {
    searchCityWindow.classList.remove('open');
    const city = e.target.textContent;
    const coord = e.target.dataset.coordinates;
    await renderInfo(coord);
    localStorage.setItem('city-info', JSON.stringify({city, coord}))
  }
})

const weatherInfoBlock = weatherWrap.querySelector('.weather-info-block');

// Open search city window
weatherWrap.querySelector('.open-search-city-window')
.addEventListener('click', () => searchCityWindow.classList.add('open'));

// Search city input
const searchCityInput = searchCityWindow.querySelector('.search-city-input');
searchCityInput.addEventListener('input', () => {
  const value = searchCityInput.value;
  if(value) renderFoundCities(value);
  else {
    clearTimeout(searchCityTimer);
    searchCityCont.innerHTML = '<h2>City/country...</h2>';
  };
})

// City search
let searchCityTimer = null;
let weatherFetchController;
function renderFoundCities(txt) {
  weatherFetchController?.abort();
  clearTimeout(searchCityTimer);
  searchCityTimer = setTimeout(async () => {
    weatherFetchController = new AbortController();

    try {
      const resp = await fetch(WORKER_WEATHER_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', },
        body: JSON.stringify({
          point: txt,
          need: 'search',
        }),
        signal: weatherFetchController.signal
      });
      const data = await resp.json();

      if(!data.length) return showResponseFn('Not found...');

      searchCityCont.textContent = '';
      const frag = document.createDocumentFragment();
      for (let obj of data) {
        const p = document.createElement('p');
        p.textContent = `${obj.country}, ${obj.name}`;
        p.dataset.coordinates = `${obj.lat},${obj.lon}`;
        frag.appendChild(p);
      }
      searchCityCont.appendChild(frag);
    } catch (e) { e.name !== 'AbortError' ? showResponseFn(`Error: ${e.message}`) : '' }
    finally { weatherFetchController = undefined; }
  }, 1250);
}

// render info
async function renderInfo(coordinates) {
  const data = await fetch(WORKER_WEATHER_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', },
    body: JSON.stringify({
      point: coordinates,
      need: 'info',
    })
  }).then(r => r.json());

  const forecastDays = data.forecast?.forecastday ?? [];
  const alerts = data.alerts?.alert ?? [];
  const airQuality = data.current?.air_quality;

  weatherInfoBlock.innerHTML = `
    <!-- LOCATION -->
    <div class="weather-location">
        <div>
            <h2>${escapeHtmlSymbols(data.location?.name)}</h2>
            <p>${escapeHtmlSymbols(data.location?.region)}, ${escapeHtmlSymbols(data.location?.country)}</p>
            <p>Local time: ${escapeHtmlSymbols(data.location?.localtime)}</p>
        </div>

        <div class="weather-coordinates">${data.location?.lat ?? '—'}°, ${data.location?.lon ?? '—'}°</div>
    </div>

    <!-- CURRENT WEATHER -->
    <section class="weather-current">
        <div class="weather-current-main">
            <div>
                <p class="weather-label">Current weather</p>
                <div class="weather-temperature">${data.current?.temp_c ?? '—'}<p>°C</p></div>
                <p>${escapeHtmlSymbols(data.current?.condition?.text)}</p>
                <p class="weather-muted">Feels like ${data.current?.feelslike_c ?? '—'}°C</p>
            </div>

            <img src="https:${escapeHtmlSymbols(data.current?.condition?.icon)}" alt="${escapeHtmlSymbols(data.current?.condition?.text)}" class="weather-main-icon" >
        </div>

        <div class="weather-metrics">
            ${[
      ['Wind', `${data.current?.wind_kph ?? '—'} km/h`],
      ['Wind gust', `${data.current?.gust_kph ?? '—'} km/h`],
      ['Direction', data.current?.wind_dir ?? '—'],
      ['Humidity', `${data.current?.humidity ?? '—'}%`],
      ['Pressure', `${data.current?.pressure_mb ?? '—'} mb`],
      ['Precipitation', `${data.current?.precip_mm ?? '—'} mm`],
      ['Cloud cover', `${data.current?.cloud ?? '—'}%`],
      ['Visibility', `${data.current?.vis_km ?? '—'} km`],
      ['UV index', data.current?.uv ?? '—'],
      ['Dew point', `${data.current?.dewpoint_c ?? '—'}°C`],
      ['Wind chill', `${data.current?.windchill_c ?? '—'}°C`],
      ['Heat index', `${data.current?.heatindex_c ?? '—'}°C`],
      ['Is daytime', data.current?.is_day ? 'Yes' : 'No']
    ].map(([label, value]) => `
                <div class="weather-metric">
                    <p>${label}</p>
                    <strong>${value}</strong>
                </div>
            `).join('')}
        </div>
    </section>

    <!-- AIR QUALITY -->
    ${airQuality ? `
        <section class="weather-section">
            <div class="weather-section-title">
                <h3>Air quality</h3>
                <p class="weather-section-subtitle">Current conditions</p>
            </div>

            <div class="weather-metrics">
                ${[
        ['CO', airQuality.co, 'μg/m³'],
        ['NO₂', airQuality.no2, 'μg/m³'],
        ['O₃', airQuality.o3, 'μg/m³'],
        ['SO₂', airQuality.so2, 'μg/m³'],
        ['PM2.5', airQuality.pm2_5, 'μg/m³'],
        ['PM10', airQuality.pm10, 'μg/m³'],
        ['EPA index', airQuality['us-epa-index'], ''],
        ['DEFRA index', airQuality['gb-defra-index'], '']
      ].map(([label, value, unit]) => `
                    <div class="weather-metric">
                        <p>${label}</p>
                        <strong>${value ?? '—'} ${unit}</strong>
                    </div>
                `).join('')}
            </div>
        </section>` : ''}

    <!-- 3 DAY FORECAST -->
    <section class="weather-section">
        <div class="weather-section-title"><h3>3-day forecast</h3></div>

        <div class="weather-forecast-list">
            ${forecastDays.map((forecastDay, index) => {
        const day = forecastDay.day;
        const astro = forecastDay.astro;

        return `
                    <div class="weather-day">
                        <div class="weather-day-header">
                            <div>
                                <h4>${index === 0 ? 'Today' : escapeHtmlSymbols(forecastDay.date)}</h4>
                                <p>${escapeHtmlSymbols(day?.condition?.text)}</p>
                            </div>

                            <img src="https:${escapeHtmlSymbols(day?.condition?.icon)}" alt="" >

                            <div class="weather-day-temperature">
                                <strong>${day?.maxtemp_c ?? '—'}°</strong>
                                <p>${day?.mintemp_c ?? '—'}°</p>
                            </div>
                        </div>

                        <div class="weather-metrics">
                            ${[
            ['Average temp', `${day?.avgtemp_c ?? '—'}°C`],
            ['Max wind', `${day?.maxwind_kph ?? '—'} km/h`],
            ['Precipitation', `${day?.totalprecip_mm ?? '—'} mm`],
            ['Snowfall', `${day?.totalsnow_cm ?? '—'} cm`],
            ['Humidity', `${day?.avghumidity ?? '—'}%`],
            ['Visibility', `${day?.avgvis_km ?? '—'} km`],
            ['UV index', day?.uv ?? '—'],
            ['Rain chance', `${day?.daily_chance_of_rain ?? '—'}%`],
            ['Snow chance', `${day?.daily_chance_of_snow ?? '—'}%`],
            ['Rain expected', day?.daily_will_it_rain ? 'Yes' : 'No'],
            ['Snow expected', day?.daily_will_it_snow ? 'Yes' : 'No']
          ].map(([label, value]) => `
                                <div class="weather-metric">
                                    <p>${label}</p>
                                    <strong>${value}</strong>
                                </div>
                            `).join('')}
                        </div>

                        <div class="weather-astro">
                            <div>
                                <p>Sunrise</p>
                                <strong>${escapeHtmlSymbols(astro?.sunrise)}</strong>
                            </div>
                            <div>
                                <p>Sunset</p>
                                <strong>${escapeHtmlSymbols(astro?.sunset)}</strong>
                            </div>
                            <div>
                                <p>Moonrise</p>
                                <strong>${escapeHtmlSymbols(astro?.moonrise)}</strong>
                            </div>
                            <div>
                                <p>Moonset</p>
                                <strong>${escapeHtmlSymbols(astro?.moonset)}</strong>
                            </div>
                            <div>
                                <p>Moon phase</p>
                                <strong>${escapeHtmlSymbols(astro?.moon_phase)}</strong>
                            </div>
                            <div>
                                <p>Moon illumination</p>
                                <strong>${astro?.moon_illumination ?? '—'}%</strong>
                            </div>
                        </div>

                        ${forecastDay.air_quality ? `
                            <details class="weather-extra">
                                <summary>Daily air quality</summary>
                                <div class="weather-metrics">
                                    ${[
              ['CO', forecastDay.air_quality.co],
              ['NO₂', forecastDay.air_quality.no2],
              ['O₃', forecastDay.air_quality.o3],
              ['SO₂', forecastDay.air_quality.so2],
              ['PM2.5', forecastDay.air_quality.pm2_5],
              ['PM10', forecastDay.air_quality.pm10],
              ['EPA index', forecastDay.air_quality['us-epa-index']],
              ['DEFRA index', forecastDay.air_quality['gb-defra-index']]
            ].map(([label, value]) => `
                                        <div class="weather-metric">
                                            <p>${label}</p>
                                            <strong>${value ?? '—'}</strong>
                                        </div>
                                    `).join('')}
                                </div>
                            </details>` : ''}

                        ${forecastDay.pollen ? `
                            <details class="weather-extra">
                                <summary>Pollen information</summary>
                                <div class="weather-metrics">
                                    ${Object.entries(forecastDay.pollen).map(([label, value]) => `
                                        <div class="weather-metric">
                                            <p>${escapeHtmlSymbols(label)}</p>
                                            <strong>${escapeHtmlSymbols(value)}</strong>
                                        </div>
                                    `).join('')}
                                </div>
                            </details>` : ''}

                        <!-- HOURLY FORECAST -->
                        <details class="weather-extra">
                            <summary>Hourly forecast (${forecastDay.hour?.length ?? 0} hours)</summary>

                            <div class="weather-hourly-wrapper">
                                <table class="weather-hourly">
                                    <thead>
                                        <tr>
                                            <th>Time</th>
                                            <th>Weather</th>
                                            <th>Temp.</th>
                                            <th>Feels like</th>
                                            <th>Rain</th>
                                            <th>Precip.</th>
                                            <th>Wind</th>
                                            <th>Direction</th>
                                            <th>Humidity</th>
                                            <th>Pressure</th>
                                            <th>Cloud</th>
                                            <th>Visibility</th>
                                            <th>UV</th>
                                            <th>Gust</th>
                                            <th>Snow</th>
                                            <th>Day</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        ${(forecastDay.hour ?? []).map(hour => `
                                            <tr>
                                                <td>${escapeHtmlSymbols(hour.time?.split(' ')[1])}</td>
                                                <td>
                                                    <div class="weather-hour-condition">
                                                        <img src="https:${escapeHtmlSymbols(hour.condition?.icon)}" alt="">
                                                        <p>${escapeHtmlSymbols(hour.condition?.text)}</p>
                                                    </div>
                                                </td>
                                                <td>${hour.temp_c ?? '—'}°</td>
                                                <td>${hour.feelslike_c ?? '—'}°</td>
                                                <td>${hour.chance_of_rain ?? '—'}%</td>
                                                <td>${hour.precip_mm ?? '—'} mm</td>
                                                <td>${hour.wind_kph ?? '—'} km/h</td>
                                                <td>${escapeHtmlSymbols(hour.wind_dir)}</td>
                                                <td>${hour.humidity ?? '—'}%</td>
                                                <td>${hour.pressure_mb ?? '—'} mb</td>
                                                <td>${hour.cloud ?? '—'}%</td>
                                                <td>${hour.vis_km ?? '—'} km</td>
                                                <td>${hour.uv ?? '—'}</td>
                                                <td>${hour.gust_kph ?? '—'} km/h</td>
                                                <td>${hour.chance_of_snow ?? '—'}%</td>
                                                <td>${hour.is_day ? 'Yes' : 'No'}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </details>
                    </div>
                `;
      }).join('')}
        </div>
    </section>

    <!-- WEATHER ALERTS -->
    <section class="weather-section">
        <div class="weather-section-title">
            <h3>Weather alerts</h3>
            <p class="weather-section-subtitle">${alerts.length} alerts</p>
        </div>

        ${alerts.length ? alerts.map(alert => `
            <div class="weather-alert">
                <div class="weather-alert-header">
                    <h4>${escapeHtmlSymbols(alert.headline || alert.event)}</h4>
                    <p>${escapeHtmlSymbols(alert.severity)}</p>
                </div>

                <div class="weather-metrics">
                    ${[
          ['Event', alert.event],
          ['Type', alert.msgType],
          ['Urgency', alert.urgency],
          ['Category', alert.category],
          ['Certainty', alert.certainty],
          ['Areas', alert.areas],
          ['Effective', alert.effective],
          ['Expires', alert.expires],
          ['Note', alert.note]
        ].map(([label, value]) => `
                        ${value ? `
                            <div class="weather-metric">
                                <p>${label}</p>
                                <strong>${escapeHtmlSymbols(value)}</strong>
                            </div>
                        ` : ''}
                    `).join('')}
                </div>

                <div class="weather-alert-description">
                    <strong>Description</strong>
                    <p>${escapeHtmlSymbols(alert.desc)}</p>
                </div>

                ${alert.instruction ? `
                    <div class="weather-alert-description">
                        <strong>Instructions</strong>
                        <p>${escapeHtmlSymbols(alert.instruction)}</p>
                    </div>
                ` : ''}
            </div>
        `).join('') : `
            <div class="weather-empty">
                No active weather alerts
            </div>
        `}
    </section>
`;
  weatherInfoBlock.dataset.coord = coordinates;
}

// Weather map
const weatherMapBlock = weatherWrap.querySelector('.weather-map');
// Toggle weather map
weatherWrap.querySelector('.toggle-map')
  .addEventListener('click', () => {
    weatherMapBlock.classList.toggle('open');

    if(weatherMapBlock.classList.contains('open')) {
      const coord = weatherInfoBlock.dataset.coord.split(',');
      weatherMapBlock.firstElementChild.src = `https://embed.windy.com/embed2.html?lat=${coord[0]}&lon=${coord[1]}&detailLat=${coord[0]}&detailLon=${coord[1]}&zoom=7&level=surface&overlay=wind`;
    } else weatherMapBlock.firstElementChild.src = '';
  });