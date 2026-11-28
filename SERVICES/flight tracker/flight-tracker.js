const FLIGHT_TRACKER_API = 'https://flight-tracker.dark-backend.workers.dev?data=';

const flightTrackerWrap = document.querySelector('div.flight-tracker-wrap');
// Open
const openFlightTrackerBtn = dashboardSidebar.querySelector('button.open-flight-tracker-wrap');
openFlightTrackerBtn.addEventListener('click', () => {
  closeAllWraps();
  flightTrackerWrap.classList.add('show');

  history.pushState(null, null, '#flightTracker');
  document.title = 'Dashboard ∙ Flight tracker';
});

const flightTrackerLoader = flightTrackerWrap.querySelector('.loader');

// Logic
const flightTrackerQueryInput = flightTrackerWrap.querySelector('input');
const flightTrackerResultCont = flightTrackerWrap.querySelector('div.result');

const flightTrackerSearchBtn = flightTrackerWrap.querySelector('button.send');
flightTrackerSearchBtn.addEventListener('click', async () => {
  const value = flightTrackerQueryInput.value.trim();
  if(!value) return;

  flightTrackerSearchBtn.disabled = true;
  flightTrackerLoader.style.display = 'block';
  flightTrackerResultCont.textContent = '';

  try {
    const data = await fetch(`${FLIGHT_TRACKER_API}${value}`)
      .then(r => r.json()).then(d => d.data);

    flightTrackerResultCont.innerHTML = data.map(obj => `
  <div class="result-cont">

    <div class="flight-header">
      <div class="airline-info">
        <p class="airline-name">${obj.airline?.name ?? 'Unknown airline'}</p>
        <p class="flight-number">${obj.airline?.iata ?? ''}</p>
      </div>
    </div>

    <div class="flight-route">
      <div class="route-point">
        <p class="route-time">
          ${obj.departure?.scheduled
              ? new Date(obj.departure.scheduled).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: obj.departure.timezone,
                hour: '2-digit',
                minute: '2-digit',
              })
              : 'Date unknown'}
        </p>

        <strong>${obj.departure?.iata ?? '---'}</strong>
        <p class="airport-name">${obj.departure?.airport ?? 'Unknown airport'}</p>

        <p class="airport-terminal">
          ${obj.departure?.terminal ? `Terminal ${obj.departure.terminal}` : ''}
          ${obj.departure?.gate ? ` · Gate ${obj.departure.gate}` : ''}
        </p>
      </div>

      <div class="route-middle">
        <p class="route-duration">Flight route</p>
        <div class="route-line">
          <p class="route-dot"></p>
          <p class="route-plane">✈</p>
          <p class="route-dot"></p>
        </div>
        <p class="route-codes">
          ${obj.departure?.iata ?? '---'} → ${obj.arrival?.iata ?? '---'}
        </p>
      </div>

      <div class="route-point arrival-point">
        <p class="route-time">
          ${obj.departure?.scheduled
              ? new Date(obj.departure.scheduled).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: obj.departure.timezone,
                hour: '2-digit',
                minute: '2-digit',
              })
              : 'Date unknown'}
        </p>

        <strong>${obj.arrival?.iata ?? '---'}</strong>
        <p class="airport-name">${obj.arrival?.airport ?? 'Unknown airport'}</p>
        <p class="airport-terminal">
          ${obj.arrival?.terminal ? `Terminal ${obj.arrival.terminal}` : ''}
          ${obj.arrival?.gate ? ` · Gate ${obj.arrival.gate}` : ''}
        </p>
      </div>

    </div>

    <hr>

    <div class="flight-details">
      <div class="detail-item">
        <p>Airline</p>
        <strong>${obj.airline?.name ?? 'Unknown'}</strong>
      </div>

      <div class="detail-item">
        <p>Aircraft</p>
        <strong>${obj.aircraft?.iata ?? 'Unknown'}</strong>
      </div>

      <div class="detail-item">
        <p>Registration</p>
        <strong>${obj.aircraft?.registration ?? 'Unknown'}</strong>
      </div>

      <div class="detail-item">
        <p>Departure delay</p>
        <strong>${obj.departure?.delay != null
          ? `${obj.departure.delay} min`
          : 'Unknown'}</strong>
      </div>

      <div class="detail-item">
        <p>Departure status</p>
        <strong>${obj.departure?.actual ? 'Departed' : 'Not confirmed'}</strong>
      </div>

      <div class="detail-item">
        <p>Arrival status</p>
        <strong>${obj.arrival?.actual ? 'Arrived' : 'Not confirmed'}</strong>
      </div>
    </div>

    <div class="flight-footer">
      <p>Aircraft registration: ${obj.aircraft?.icao24 ?? 'N/A'}</p>
      <p>${obj.airline?.icao ?? ''}</p>
    </div>
  </div>
`).join('') || 'No results.';
  } catch(e) {
    console.error(e);
    flightTrackerResultCont.textContent = `Error: ${e.message}`;
  } finally {
    flightTrackerSearchBtn.disabled = false;
    flightTrackerLoader.style.display = 'none';
    flightTrackerQueryInput.value = '';
  }
})