const IP_SEARCH_API = 'https://ip-service.dark-backend.workers.dev/';

const ipSearchWrap = document.querySelector('.ip-search-wrap');
// Open
const openIpSearchBtn = dashboardSidebar.querySelector('.open-ip-search-wrap');
openIpSearchBtn.addEventListener('click', () => {
  closeAllWraps();
  history.pushState({}, null, '#ipSearch');
  document.title = 'Dashboard ∙ IP search';
  ipSearchWrap.classList.add('show');

  if(userIpInput.value === 'my_ip') searchIpBtn.click();
})

const searchIpLoader = ipSearchWrap.querySelector('.loader');

const userIpInput = ipSearchWrap.querySelector('input');
const foundIpResultCont = ipSearchWrap.querySelector('div');

const searchIpBtn = ipSearchWrap.querySelector('button');
searchIpBtn.addEventListener('click', async () => {
  const ip = userIpInput.value.trim();
  if (!ip) return;

  searchIpLoader.style.display = 'block';
  searchIpBtn.disabled = true;

  try {
    const data = await fetch(IP_SEARCH_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', },
      body: JSON.stringify({ ip })
    }).then(r => r.json());

    const loc = data.location;
    const country = loc?.country;
    const continent = loc?.continent;
    const network = data.network;
    const security = data.security;
    const meta = data.meta;

    foundIpResultCont.innerHTML = `
    <!-- HEADER -->
    <div class="ip-search-header">
        <div>
          <p class="ip-search-label">IP ADDRESS</p>
          <h2>${escapeHtmlSymbols(data.ip)}</h2>
          <p class="ip-search-muted">${escapeHtmlSymbols(network?.isp ?? 'Unknown ISP')}</p>
        </div>

        <img src="https://flagsapi.com/${escapeHtmlSymbols(country?.code ?? '')}/flat/64.png" alt="${escapeHtmlSymbols(country?.name ?? 'Country')} flag" class="ip-search-flag">
    </div>

    <!-- LOCATION -->
    <section class="ip-search-section">
        <div class="ip-search-section-title"><h3>Location</h3></div>

        <div class="ip-search-grid">
            ${[
        ['City', loc?.city],
        ['Region', loc?.region],
        ['Country', country?.name],
        ['Country code', country?.code],
        ['Continent', continent?.name],
        ['Continent code', continent?.code],
        ['Postal code', loc?.postal_code],
        ['Timezone', loc?.timezone],
        ['Latitude', loc?.latitude],
        ['Longitude', loc?.longitude],
        ['Accuracy', loc?.accuracy_km != null ? `${loc.accuracy_km} km` : null]
      ].map(([label, value]) => `
                <div class="ip-search-item">
                    <p>${label}</p>
                    <strong>${escapeHtmlSymbols(value ?? '—')}</strong>
                </div>
            `).join('')}
        </div>

        ${loc?.latitude != null && loc?.longitude != null ? `
            <a
                href="https://www.google.com/maps?q=${encodeURIComponent(`${loc.latitude},${loc.longitude}`)}"
                target="_blank"
                rel="noopener noreferrer"
                class="ip-search-map-link"
            >View on Google Maps ↗</a>
        ` : ''}
    </section>

    <!-- NETWORK -->
    <section class="ip-search-section">
        <div class="ip-search-section-title"><h3>Network</h3></div>

        <div class="ip-search-grid">
            ${[
        ['ISP', network?.isp],
        ['ASN', network?.asn],
        ['Network type', network?.type]
      ].map(([label, value]) => `
                <div class="ip-search-item">
                    <p>${label}</p>
                    <strong>${escapeHtmlSymbols(value ?? '—')}</strong>
                </div>
            `).join('')}
        </div>
    </section>

    <!-- SECURITY -->
    <section class="ip-search-section">
        <div class="ip-search-section-title"><h3>Security & Detection</h3></div>

        <div class="ip-search-grid">
            ${[
        ['Tor', security?.is_tor],
        ['VPN', security?.is_vpn],
        ['Proxy', security?.is_proxy],
        ['Hosting / Datacenter', security?.is_hosting]
      ].map(([label, value]) => `
                <div class="ip-search-item ip-search-security-item">
                    <p>${label}</p>
                    <strong class="${value === true ? 'ip-search-danger' : value === false ? 'ip-search-safe' : ''}">
                        ${value === true ? 'Detected' : value === false ? 'Not detected' : 'Unknown'}
                    </strong>
                </div>
            `).join('')}
        </div>
    </section>

    <!-- METADATA -->
    <section class="ip-search-section">
        <div class="ip-search-section-title"><h3>Metadata</h3></div>

        <div class="ip-search-grid">
            <div class="ip-search-item">
                <p>Data source</p>
                <strong>${escapeHtmlSymbols(meta?.data_source ?? '—')}</strong>
            </div>
        </div>
    </section>
`;
  } catch (e) {
    showResponseFn(e.message);
    foundIpResultCont.innerHTML = `Error: ${e.message}`
  };

  searchIpLoader.style.display = 'none';
  searchIpBtn.disabled = false;
  userIpInput.value = '';
})