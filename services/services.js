(() => {
  const inquiryMount = document.querySelector('[data-inquiry-form]');
  const serviceOptions = [
    'Website Creation',
    'Hosting & Maintenance',
    'Custom Website Quote',
    'Analytics Foundation',
    'Conversion Tracking',
    'SEO Audit & Basic Fixes',
    'Local SEO Foundation',
    'AEO/GEO Content Review',
    'Looker Studio Dashboard',
    'Visibility Monitoring',
    'SEO & Content Support'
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
      <form class="inquiry-form" id="projectInquiryForm">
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
            <label for="inquiryWebsite">Website URL</label>
            <input id="inquiryWebsite" name="website" type="text" inputmode="url" placeholder="https://example.com or Not yet launched" required>
          </div>
        </div>
        <div class="inquiry-field">
          <label for="inquiryService">Selected service</label>
          <select id="inquiryService" name="service" required>
            <option value="">Choose a service</option>
            ${serviceOptions.map((service) => `<option value="${escapeHtml(service)}">${escapeHtml(service)}</option>`).join('')}
          </select>
        </div>
        <div class="inquiry-field">
          <label for="inquiryDetails">Project details</label>
          <textarea id="inquiryDetails" name="details" placeholder="Tell me what you need, what is already in place, and your preferred timeline." required></textarea>
        </div>
        <div class="inquiry-field">
          <label for="inquiryBudget">Optional budget <span>(helps with recommendations)</span></label>
          <select id="inquiryBudget" name="budget">
            <option value="">Prefer not to say</option>
            <option value="Under $250">Under $250</option>
            <option value="$250–$499">$250–$499</option>
            <option value="$500–$999">$500–$999</option>
            <option value="$1,000+">$1,000+</option>
            <option value="Not sure">Not sure</option>
          </select>
        </div>
        <label class="inquiry-consent" for="inquiryConsent">
          <input id="inquiryConsent" name="consent" type="checkbox" required>
          <span>I understand this form prepares an email in my mail app. Nothing is sent until I review and send that email.</span>
        </label>
        <p class="inquiry-form__note">No form service is connected yet. This workflow opens a draft addressed to tomdigital.dev@gmail.com.</p>
        <button class="service-button service-button--primary inquiry-form__submit" type="submit">
          <i data-lucide="mail-plus" aria-hidden="true"></i>
          <span>Prepare Email Inquiry</span>
        </button>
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

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const formData = new FormData(form);
      const subject = `Tom Digital inquiry: ${formData.get('service')}`;
      const body = [
        `Name: ${formData.get('name')}`,
        `Email: ${formData.get('email')}`,
        `Business: ${formData.get('business')}`,
        `Website: ${formData.get('website')}`,
        `Service: ${formData.get('service')}`,
        `Budget: ${formData.get('budget') || 'Not provided'}`,
        '',
        'Project details:',
        formData.get('details')
      ].join('\n');

      status.textContent = 'Opening an email draft. Review and send it to complete your inquiry.';
      window.location.href = `mailto:tomdigital.dev@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
