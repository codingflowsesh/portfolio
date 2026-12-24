(() => {
  const inquiryMount = document.querySelector('[data-inquiry-form]');
  const formEndpoint = inquiryMount?.dataset.formspreeEndpoint || '';
  const hasFormEndpoint = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(formEndpoint);
  const serviceOptions = [
    'Website project',
    'Website updates or maintenance',
    'Booking or inquiry path',
    'Analytics or tracking',
    'Visibility / Google Business Profile',
    'Analytics Foundation',
    'Conversion Tracking',
    'SEO Audit & Basic Fixes',
    'Local SEO Foundation',
    'AEO/GEO Content Review',
    'Looker Studio Dashboard',
    'Visibility Monitoring',
    'SEO & Content Support',
    'Not sure yet'
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character]));
  }

  function renderInquiryForm() {
    if (!inquiryMount) return;

    inquiryMount.innerHTML = `
      <form class="inquiry-form" id="projectInquiryForm" method="post"${hasFormEndpoint ? ` action="${escapeHtml(formEndpoint)}"` : ''}>
        <div hidden aria-hidden="true"><label for="inquiryTrap">Leave this blank</label><input id="inquiryTrap" name="_gotcha" type="text" tabindex="-1" autocomplete="off"></div>
        <input type="hidden" name="_subject" value="New Tom Digital project inquiry">
        <div class="inquiry-form__row">
          <div class="inquiry-field">
            <label for="inquiryName">Name</label>
            <input id="inquiryName" name="name" type="text" autocomplete="name" placeholder="Your name" required>
          </div>
          <div class="inquiry-field">
            <label for="inquiryEmail">Email</label>
            <input id="inquiryEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
          </div>
        </div>
        <div class="inquiry-form__row">
          <div class="inquiry-field">
            <label for="inquiryBusiness">Business name</label>
            <input id="inquiryBusiness" name="business" type="text" autocomplete="organization" placeholder="Your business" required>
          </div>
          <div class="inquiry-field">
            <label for="inquiryWebsite">Website or social link</label>
            <input id="inquiryWebsite" name="website" type="text" inputmode="url" placeholder="https://example.com or your social profile">
          </div>
        </div>
        <div class="inquiry-field">
          <label for="inquiryService">What do you need help with?</label>
          <select id="inquiryService" name="service" required>
            <option value="">Choose the closest option</option>
            ${serviceOptions.map((service) => `<option value="${escapeHtml(service)}">${escapeHtml(service)}</option>`).join('')}
          </select>
        </div>
        <div class="inquiry-field">
          <label for="inquiryCustomerAction">What should customers be able to do on the website?</label>
          <textarea id="inquiryCustomerAction" name="customerAction" placeholder="For example: request a quote, view services, place an order, inquire, or book." required></textarea>
        </div>
        <div class="inquiry-form__row">
          <div class="inquiry-field">
            <label for="inquiryTimeline">Preferred timeline</label>
            <select id="inquiryTimeline" name="timeline" required>
              <option value="">Choose a timeline</option>
              <option value="As soon as practical">As soon as practical</option>
              <option value="Within 1–2 months">Within 1–2 months</option>
              <option value="Within 3–4 months">Within 3–4 months</option>
              <option value="Flexible / not sure">Flexible / not sure</option>
            </select>
          </div>
          <div class="inquiry-field">
            <label for="inquiryBudget">Estimated budget range</label>
            <select id="inquiryBudget" name="budget" required>
              <option value="">Choose a range</option>
              <option value="Under $500">Under $500</option>
              <option value="$500–$999">$500–$999</option>
              <option value="$1,000–$2,499">$1,000–$2,499</option>
              <option value="$2,500+">$2,500+</option>
              <option value="Not sure yet">Not sure yet</option>
            </select>
          </div>
        </div>
        <div class="inquiry-field">
          <label for="inquiryDetails">Project details</label>
          <textarea id="inquiryDetails" name="details" placeholder="Tell me what is already in place, what is not working, and anything else I should know." required></textarea>
        </div>
        <button class="service-button service-button--primary inquiry-form__submit" type="submit">
          <i data-lucide="mail-plus" aria-hidden="true"></i>
          <span>Send Project Inquiry</span>
        </button>
        <p class="inquiry-form__note">Your inquiry is sent to Tom Digital via Formspree. I&apos;ll review the information before confirming availability, scope, and pricing. You can also <a href="mailto:tomdigital.dev@gmail.com">email me directly</a>.</p>
        <p class="inquiry-form__status" id="inquiryStatus" role="status" aria-live="polite"></p>
      </form>
    `;
  }

  function selectService(serviceName, shouldFocus = false) {
    const serviceSelect = document.getElementById('inquiryService');
    if (!serviceSelect || !serviceOptions.includes(serviceName)) return;
    serviceSelect.value = serviceName;
    if (shouldFocus) serviceSelect.focus({ preventScroll: true });
  }

  function initPricingCtas() {
    document.querySelectorAll('[data-service-choice]').forEach((cta) => {
      cta.addEventListener('click', () => {
        selectService(cta.dataset.serviceChoice);
      });
    });

    const requestedService = new URLSearchParams(window.location.search).get('service');
    if (requestedService) selectService(requestedService);
  }

  function initInquiryForm() {
    const form = document.getElementById('projectInquiryForm');
    const status = document.getElementById('inquiryStatus');
    if (!form || !status) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const buttonLabel = submitButton?.querySelector('span');
    let sending = false;

    if (!hasFormEndpoint) {
      if (submitButton) submitButton.disabled = true;
      status.textContent = 'Online inquiries are temporarily unavailable. Please email tomdigital.dev@gmail.com.';
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending || !hasFormEndpoint || !form.reportValidity()) return;
      sending = true;
      if (submitButton) submitButton.disabled = true;
      if (buttonLabel) buttonLabel.textContent = 'Sending…';
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Sending your inquiry…';

      try {
        const formData = new FormData(form);
        const service = formData.get('service');
        formData.set('_subject', serviceOptions.includes(service)
          ? `Tom Digital inquiry: ${service}` : 'Tom Digital project inquiry');
        // Source path is useful for the inbox; no personal fields enter analytics.
        formData.set('source_page', window.location.pathname);
        const response = await fetch(formEndpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
          redirect: 'error'
        });
        if (!response.ok) throw new Error(`Formspree request failed: ${response.status}`);
        const payload = await response.json();
        if (!payload || payload.ok === false || payload.errors?.length) {
          throw new Error('Formspree did not confirm the inquiry');
        }
        form.reset();
        status.textContent = 'Thank you! Your inquiry was sent. I will review your details and get back to you.';
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'generate_lead' });
      } catch {
        status.textContent = 'We could not confirm delivery. Your details are still here. Please try again or email tomdigital.dev@gmail.com directly using the link above.';
      } finally {
        sending = false;
        if (submitButton) submitButton.disabled = false;
        if (buttonLabel) buttonLabel.textContent = 'Send Project Inquiry';
        form.removeAttribute('aria-busy');
      }
    });
  }

  function initMobileMenu() {
    const button = document.getElementById('mobileMenuBtn');
    const menu = document.getElementById('mobileMenu');
    if (!button || !menu) return;

    const setOpen = (isOpen) => {
      menu.classList.toggle('hidden', !isOpen);
      menu.setAttribute('aria-hidden', String(!isOpen));
      button.setAttribute('aria-expanded', String(isOpen));
      button.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      button.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}" class="h-5 w-5" aria-hidden="true"></i>`;
      window.lucide?.createIcons();
    };

    button.addEventListener('click', () => {
      setOpen(menu.classList.contains('hidden'));
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  renderInquiryForm();
  initPricingCtas();
  initInquiryForm();
  initMobileMenu();

  document.querySelectorAll('[data-year]').forEach((year) => {
    year.textContent = new Date().getFullYear();
  });

  window.lucide?.createIcons();
})();
