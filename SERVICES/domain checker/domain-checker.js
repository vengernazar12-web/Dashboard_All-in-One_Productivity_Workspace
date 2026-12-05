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

    domainCheckerResultCont.innerHTML = data.status === 'fail' ? escapeHtmlSymbols(data.message) : `
  <!-- Header -->
  <div class="domain-header">
    <div class="domain-title">
      <h2>${escapeHtmlSymbols(data.name) ?? 'Unknown domain'}</h2>
      <p>${escapeHtmlSymbols(data.idnName) ?? escapeHtmlSymbols(data.name) ?? ''}</p>
    </div>

    <p class="domain-status ${data.registered ? 'status-registered' : 'status-available'}">
      ${data.registered ? '● Registered' : '● Available'}
    </p>
  </div>

  <!-- Main information -->
  <div class="domain-overview">
    <div class="domain-stat">
      <p>Domain age</p>
      <strong>${data.age?.years ?? 0} years</strong>
      <small>${data.age?.months ?? 0} months</small>
      <small>${data.age?.days ?? 0} days</small>
    </div>

    <div class="domain-stat">
      <p>Expiration</p>
      <strong>${data.expiration?.daysLeft ?? '—'} days left</strong>
      <small>${data.expires ?? 'Unknown'}</small>
    </div>

    <div class="domain-stat">
      <p>Created</p>
      <strong>${data.created ?? 'Unknown'}</strong>
    </div>

    <div class="domain-stat">
      <p>Last updated</p>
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
        <p>Registrar</p>
        <strong>${escapeHtmlSymbols(data.registrar?.name) ?? 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <p>Registrar ID</p>
        <strong>${data.registrar?.id ?? 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <p>Email</p>
        <strong>${escapeHtmlSymbols(data.registrar?.email) ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <p>Phone</p>
        <strong>${data.registrar?.phone ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <p>DNSSEC</p>
        <strong class="${data.dnssec === 'signed' ? 'text-success' : ''}">
          ${escapeHtmlSymbols(data.dnssec) ?? 'Unknown'}
        </strong>
      </div>

      <div class="domain-info-item">
        <p>RDAP source</p>
        <strong>${escapeHtmlSymbols(data.source?.toUpperCase()) ?? 'Unknown'}</strong>
      </div>
    </div>
  </div>

  <!-- DNS -->
  <div class="domain-section">
    <h3>DNS information</h3>

    <div class="domain-info-grid">
      <div class="domain-info-item">
        <p>IP address</p>
        <strong>${data.ips ?? 'Not available'}</strong>
      </div>

      <div class="domain-info-item">
        <p>DNS provider</p>
        <strong>${escapeHtmlSymbols(data.nsAnalysis?.detectedProviders?.join(', ')) || 'Unknown'}</strong>
      </div>

      <div class="domain-info-item">
        <p>Name servers</p>
        <strong>${data.nsAnalysis?.count ?? data.nameserver?.length ?? 0}</strong>
      </div>

      <div class="domain-info-item">
        <p>Infrastructure</p>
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
          <p class="ns-dot"></p>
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
          <p class="status-indicator"></p>
          ${status.replaceAll('_', ' ')}
        </div>
      `).join('') || '<p>No status information available</p>'}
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
            <p>${contact.type ?? 'Registrant'}</p>
          </div>

          <div class="domain-info-grid">
            <div class="domain-info-item">
              <p>Organization</p>
              <strong>${escapeHtmlSymbols(contact.organization) ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <p>Country</p>
              <strong>${escapeHtmlSymbols(contact.country) ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <p>City</p>
              <strong>${escapeHtmlSymbols(contact.city) ?? 'Not available'}</strong>
            </div>

            <div class="domain-info-item">
              <p>Email</p>
              <strong>${escapeHtmlSymbols(contact.email) ?? 'Not available'}</strong>
            </div>
          </div>
        </div>
      `).join('')
      : '<p class="domain-muted">Registrant information is not available.</p>'}
  </div>

  <!-- Footer -->
  <div class="domain-footer">
    <p>RDAP: ${escapeHtmlSymbols(data.server) ?? 'Unknown server'}</p>
    <p>WHOIS: ${escapeHtmlSymbols(data.whoisserver) ?? 'Not available'}</p>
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