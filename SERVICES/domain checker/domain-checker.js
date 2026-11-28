const DOMAIN_CHECKER_API = 'https://domain-checker.dark-backend.workers.dev?domain=';

const domainCheckerWrap = document.querySelector('div.domain-checker-wrap');
// Open
const openDomainCheckerBtn = dashboardSidebar.querySelector('button.open-domain-checker-wrap');
openDomainCheckerBtn.addEventListener('click', () => {
  closeAllWraps();
  domainCheckerWrap.classList.add('show');

  history.pushState(null, null, '#domainChecker');
  document.title = 'Dashboard ∙ Domain checker';
});

const domainCheckerLoader = domainCheckerWrap.querySelector('.loader');

// Logic
const domainCheckerQueryInput = domainCheckerWrap.querySelector('input');
const domainCheckerResultCont = domainCheckerWrap.querySelector('div.result');

const domainCheckerCheckBtn = domainCheckerWrap.querySelector('button.send');
domainCheckerCheckBtn.addEventListener('click', async () => {
  const value = domainCheckerQueryInput.value.trim();
  if(!value) return;

  domainCheckerCheckBtn.disabled = true;
  domainCheckerLoader.style.display = 'block';
  domainCheckerResultCont.textContent = '';
  domainCheckerQueryInput.value = '';

  try {
    const data = await fetch(`${DOMAIN_CHECKER_API}${encodeURIComponent(value)}`).then(r => r.json());

    domainCheckerResultCont.innerHTML = data.status === 'fail' ? hashHtmlSymbols(data.message) : `
  <!-- Header -->
  <div class="domain-header">
    <div class="domain-title">
      <h2>${data.name ?? 'Unknown domain'}</h2>
      <span>${data.idnName ?? data.name ?? ''}</span>
    </div>

    <span class="domain-status ${data.registered ? 'status-registered' : 'status-available'}">
      ${data.registered ? '● Registered' : '● Available'}
    </span>
  </div>

  <!-- Main information -->
  <div class="domain-overview">
    <div class="domain-stat">
      <span>Domain age</span>
      <strong>${data.age?.years ?? 0} years</strong>
      <small>${data.age?.months ?? 0} months</small>
      <small>${data.age?.days ?? 0} days</small>
    </div>

    <div class="domain-stat">
      <span>Expiration</span>
      <strong>${data.expiration?.daysLeft ?? '—'} days left</strong>
      <small>${data.expires ?? 'Unknown'}</small>
    </div>

    <div class="domain-stat">
      <span>Created</span>
      <strong>${data.created ?? 'Unknown'}</strong>
    </div>

    <div class="domain-stat">
      <span>Last updated</span>
      <strong>${data.lastUpdated ?? 'Unknown'}</strong>
    </div>
  </div>

  <!-- Expiration warning -->
  ${data.expiration?.isExpired
    ? `<div class="domain-alert alert-danger">This domain has expired.</div>`
    : data.expiration?.isExpiringSoon
      ? `<div class="domain-alert alert-warning">This domain is expiring soon!</div>`
      : ''}

  <!-- Registrar -->
  <div class="domain-section">
    <h3>Registrar information</h3>

    <div class="domain-info-grid">
      <div class="domain-info-item">
        <span>Registrar</span>
        <strong>${data.registrar?.name ?? 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <span>Registrar ID</span>
        <strong>${data.registrar?.id ?? 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <span>Email</span>
        <strong>${data.registrar?.email ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <span>Phone</span>
        <strong>${data.registrar?.phone ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <span>DNSSEC</span>
        <strong class="${data.dnssec === 'signed' ? 'text-success' : ''}">
          ${data.dnssec ?? 'Unknown'}
        </strong>
      </div>

      <div class="domain-info-item">
        <span>RDAP source</span>
        <strong>${data.source?.toUpperCase() ?? 'Unknown'}</strong>
      </div>
    </div>
  </div>

  <!-- DNS -->
  <div class="domain-section">
    <h3>DNS information</h3>

    <div class="domain-info-grid">
      <div class="domain-info-item">
        <span>IP address</span>
        <strong>${data.ips ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <span>DNS provider</span>
        <strong>${data.nsAnalysis?.detectedProviders?.join(', ') || 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <span>Name servers</span>
        <strong>${data.nsAnalysis?.count ?? data.nameserver?.length ?? 0}</strong>
      </div>

      <div class="domain-info-item">
        <span>Infrastructure</span>
        <strong>${data.nsAnalysis?.singleInfrastructure
          ? 'Single provider'
          : data.nsAnalysis?.mixedInfrastructure
            ? 'Mixed infrastructure'
            : 'Multiple providers'}</strong>
      </div>
    </div>

    <div class="nameserver-list">
      ${(data.nameserver ?? []).map(ns => `
        <div class="nameserver-item">
          <span class="ns-dot"></span>
          <strong>${ns}</strong>
        </div>
      `).join('')}
    </div>
  </div>

  <!-- Domain status -->
  <div class="domain-section">
    <h3>Domain status</h3>

    <div class="domain-status-list">
      ${(data.status ?? []).map(status => `
        <div class="domain-status-item">
          <span class="status-indicator"></span>
          ${status.replaceAll('_', ' ')}
        </div>
      `).join('') || '<span>No status information available</span>'}
    </div>
  </div>

  <!-- Owner -->
  <div class="domain-section">
    <h3>Registrant information</h3>

      ${(data.contacts?.owner ?? []).length
        ? data.contacts.owner.map(contact => `
          <div class="contact-card">
          <div class="contact-heading">
            <strong>${contact.name ?? 'Unknown registrant'}</strong>
            <span>${contact.type ?? 'Registrant'}</span>
          </div>

          <div class="domain-info-grid">
            <div class="domain-info-item">
              <span>Organization</span>
              <strong>${contact.organization ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <span>Country</span>
              <strong>${contact.country ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <span>City</span>
              <strong>${contact.city ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <span>Email</span>
              <strong>${contact.email ?? 'Not available'}</strong>
            </div>
          </div>
        </div>
      `).join('')
      : '<p class="domain-muted">Registrant information is not available.</p>'}
  </div>

  <!-- Footer -->
  <div class="domain-footer">
    <span>RDAP: ${data.server ?? 'Unknown server'}</span>
    <span>WHOIS: ${data.whoisserver ?? 'Not available'}</span>
  </div>
`;

  } catch(e) {
    showResponseFn(`Error: ${e.message}`);
    console.error(e);
    domainCheckerResultCont.textContent = e.message;
  } finally {
    domainCheckerCheckBtn.disabled = false;
    domainCheckerLoader.style.display = 'none';
  }
})