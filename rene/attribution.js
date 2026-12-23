// Attribution only. Stanley access is managed by Store, independent of this campaign.
(function () {
  const end = Date.parse('2027-01-01T00:00:00-08:00');
  const links = document.querySelectorAll('a[href^="https://admin.stan.store/register?"]');
  const incoming = new URLSearchParams(location.search);
  for (const link of document.querySelectorAll('a[href="https://stan.store/"], a[href="https://getstanley.ai/"], a[href^="https://admin.stan.store/register?"]')) {
    const url = new URL(link.href);
    for (const key of ['ref','utm_campaign','utm_term','utm_content','gclid','fbclid']) {
      if (!url.searchParams.has(key) && incoming.has(key)) url.searchParams.set(key, incoming.get(key));
    }
    url.searchParams.set('utm_source','stan.com');
    url.searchParams.set('utm_medium','referral');
    link.href = url.href;
  }
  function updateCampaign() {
    if (incoming.get('utm_campaign')) return;
    const active = Date.now() < end;
    for (const link of links) {
      const url = new URL(link.href);
      if (active) url.searchParams.set('utm_campaign', 'gift_of_stan_2026');
      else url.searchParams.delete('utm_campaign');
      link.href = url.href;
    }
  }
  updateCampaign();
  window.addEventListener('pageshow', updateCampaign);
  if (Date.now() < end) setTimeout(updateCampaign, end - Date.now());
})();
