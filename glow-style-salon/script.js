/**
 * GLOW & STYLE SALON - CORE INTERACTIVE ENGINE
 * Location: Shahapur, Mantesh Nagar, Belagavi, Karnataka
 * ====================================================
 * Handles dynamic data rendering, live search, category filtering,
 * lightbox gallery, FAQ accordion, instant appointment booking pass,
 * review submissions, and toast notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Fallback config if SALON_CONFIG is not found externally
  const config = (typeof SALON_CONFIG !== 'undefined') ? SALON_CONFIG : getFallbackConfig();

  initBrandAndHero(config);
  initOffers(config);
  initServices(config);
  initAboutSection(config);
  initGallery(config);
  initReviews(config);
  initFAQ(config);
  initAppointmentForm(config);
  initContact(config);
  initFooter(config);
  initUIControls(config);
});

/* --------------------------------------------------------------------------
   1. BRAND & HERO SECTION INITIALIZATION
   -------------------------------------------------------------------------- */
function initBrandAndHero(config) {
  document.title = `${config.brand.name} | ${config.brand.tagline} | Luxury Salon Belagavi`;

  document.querySelectorAll('.js-logo-title').forEach(el => el.textContent = config.brand.logoTitle);
  document.querySelectorAll('.js-logo-subtitle').forEach(el => el.textContent = config.brand.logoSubtitle);

  const heroTitleEl = document.getElementById('hero-title');
  if (heroTitleEl) {
    heroTitleEl.innerHTML = `<span class="text-gold">${config.brand.name}</span>`;
  }

  const heroTaglineEl = document.getElementById('hero-tagline');
  if (heroTaglineEl) {
    heroTaglineEl.textContent = `"${config.brand.tagline}"`;
  }

  const heroDescEl = document.getElementById('hero-description');
  if (heroDescEl) {
    heroDescEl.textContent = config.brand.taglineSub;
  }

  // Hero Stats Grid
  const statsContainer = document.getElementById('hero-stats-grid');
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="stat-item">
        <span class="stat-number">${config.brand.ratingScore} ★</span>
        <span class="stat-label">Google Rating</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${config.brand.happyClients}</span>
        <span class="stat-label">Happy Clients</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${config.brand.masterStylistsCount}</span>
        <span class="stat-label">Master Stylists</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">100%</span>
        <span class="stat-label">Sterilized Tools</span>
      </div>
    `;
  }

  // WhatsApp & Phone Buttons
  const waUrl = `https://wa.me/${config.contact.whatsappNumber}?text=${encodeURIComponent(`Hi ${config.brand.name}, I am reaching out from your website to inquire about salon services in Shahapur, Belagavi.`)}`;
  document.querySelectorAll('.js-whatsapp-link').forEach(btn => {
    btn.href = waUrl;
    btn.target = '_blank';
  });

  document.querySelectorAll('.js-call-link').forEach(btn => {
    btn.href = `tel:${config.contact.phoneTel}`;
  });
}

/* --------------------------------------------------------------------------
   2. SPECIAL OFFERS SECTION
   -------------------------------------------------------------------------- */
function initOffers(config) {
  const offersGrid = document.getElementById('offers-grid');
  if (!offersGrid || !config.offers) return;

  offersGrid.innerHTML = config.offers.map(offer => `
    <div class="offer-card">
      <div class="offer-image-wrap">
        <img src="${offer.image}" alt="${offer.title}" loading="lazy">
        <span class="offer-badge">${offer.badge}</span>
      </div>
      <div class="offer-content">
        <h3 class="offer-title">${offer.title}</h3>
        <p class="offer-desc">${offer.description}</p>
        <div class="offer-price-row">
          <span class="offer-price">₹${offer.offerPrice.toLocaleString()}</span>
          <span class="offer-orig-price">₹${offer.originalPrice.toLocaleString()}</span>
        </div>
        <div class="offer-code-bar">
          <div>
            <span class="text-muted" style="font-size: 0.75rem;">CODE:</span>
            <span class="offer-code">${offer.code}</span>
          </div>
          <button class="btn-copy-code" data-code="${offer.code}">
            <i class="fa-regular fa-copy"></i> Copy Code
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Copy Code Click Handler
  offersGrid.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('.btn-copy-code');
    if (!copyBtn) return;

    const code = copyBtn.getAttribute('data-code');
    navigator.clipboard.writeText(code).then(() => {
      showToast(`Promo code <strong>${code}</strong> copied to clipboard!`, 'fa-circle-check');
    }).catch(() => {
      showToast(`Use promo code: <strong>${code}</strong> at booking!`, 'fa-ticket');
    });
  });
}

/* --------------------------------------------------------------------------
   3. SERVICES CATALOG & LIVE SEARCH
   -------------------------------------------------------------------------- */
function initServices(config) {
  const servicesGrid = document.getElementById('services-grid');
  const filterTabsContainer = document.getElementById('services-filter-tabs');
  const searchInput = document.getElementById('services-search-input');

  if (!servicesGrid || !config.services) return;

  const categories = [
    { id: 'all', label: 'All Services' },
    { id: 'hair', label: 'Hair & Styling' },
    { id: 'skin', label: 'Skincare & Facials' },
    { id: 'bridal', label: 'Royal Bridal' },
    { id: 'treatments', label: 'Treatments & Keratin' },
    { id: 'nails', label: 'Nails & Spa' },
    { id: 'grooming', label: 'Men\'s Grooming' }
  ];

  if (filterTabsContainer) {
    filterTabsContainer.innerHTML = categories.map(cat => `
      <button class="filter-btn ${cat.id === 'all' ? 'active' : ''}" data-category="${cat.id}">
        ${cat.label}
      </button>
    `).join('');

    filterTabsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      filterTabsContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      filterAndRenderServices(config.services);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterAndRenderServices(config.services);
    });
  }

  // Initial Render
  filterAndRenderServices(config.services);
}

function filterAndRenderServices(servicesList) {
  const servicesGrid = document.getElementById('services-grid');
  const activeTab = document.querySelector('.filter-btn.active');
  const selectedCategory = activeTab ? activeTab.getAttribute('data-category') : 'all';
  const searchTerm = (document.getElementById('services-search-input')?.value || '').toLowerCase().trim();

  let filtered = servicesList;

  if (selectedCategory !== 'all') {
    filtered = filtered.filter(s => s.category === selectedCategory);
  }

  if (searchTerm) {
    filtered = filtered.filter(s => 
      s.title.toLowerCase().includes(searchTerm) ||
      s.description.toLowerCase().includes(searchTerm) ||
      (s.highlights && s.highlights.some(h => h.toLowerCase().includes(searchTerm)))
    );
  }

  if (filtered.length === 0) {
    servicesGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <i class="fa-solid fa-scissors" style="font-size: 3rem; color: var(--gold-primary); margin-bottom: 1rem;"></i>
        <h3>No matching salon services found</h3>
        <p style="font-size: 0.9rem;">Try adjusting your search terms or selecting another category.</p>
      </div>
    `;
    return;
  }

  servicesGrid.innerHTML = filtered.map(service => `
    <div class="service-card">
      <div class="service-img-wrap">
        <img src="${service.image}" alt="${service.title}" loading="lazy">
        ${service.popular ? `<span class="service-popular-badge"><i class="fa-solid fa-fire"></i> Popular</span>` : ''}
        <span class="service-duration-tag"><i class="fa-regular fa-clock"></i> ${service.duration}</span>
      </div>
      <div class="service-body">
        <h3 class="service-title">${service.title}</h3>
        <p class="service-desc">${service.description}</p>
        <ul class="service-highlights">
          ${(service.highlights || []).map(h => `<li><i class="fa-solid fa-check"></i> ${h}</li>`).join('')}
        </ul>
        <div class="service-footer">
          <div>
            <span class="service-price">₹${service.price.toLocaleString()}</span>
            ${service.originalPrice ? `<span class="service-price-orig">₹${service.originalPrice.toLocaleString()}</span>` : ''}
          </div>
          <button class="btn btn-sm btn-gold btn-book-service" data-service-id="${service.id}" data-service-price="${service.price}">
            Book <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Handle "Book Service" button click inside grid
  servicesGrid.querySelectorAll('.btn-book-service').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceId = btn.getAttribute('data-service-id');
      const serviceSelect = document.getElementById('appointment-service');
      if (serviceSelect) {
        serviceSelect.value = serviceId;
        updateEstimatedPrice();
      }

      const appointmentSection = document.getElementById('appointment');
      if (appointmentSection) {
        appointmentSection.scrollIntoView({ behavior: 'smooth' });
        showToast('Service selected! Choose your date & time below.', 'fa-calendar-check');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. ABOUT & STYLISTS SHOWCASE
   -------------------------------------------------------------------------- */
function initAboutSection(config) {
  const storyTitleEl = document.getElementById('about-story-title');
  if (storyTitleEl && config.about.title) storyTitleEl.textContent = config.about.title;

  const storyTextEl = document.getElementById('about-story-text');
  if (storyTextEl && config.about.story) storyTextEl.textContent = config.about.story;

  const featuresGrid = document.getElementById('about-features-grid');
  if (featuresGrid && config.about.features) {
    featuresGrid.innerHTML = config.about.features.map(f => `
      <div class="about-feature-item">
        <div class="feature-icon-wrap"><i class="fa-solid ${f.icon}"></i></div>
        <div>
          <h4 class="feature-title">${f.title}</h4>
          <p class="feature-desc">${f.description}</p>
        </div>
      </div>
    `).join('');
  }

  // Render Stylists Grid
  const stylistsGrid = document.getElementById('stylists-grid');
  if (stylistsGrid && config.about.stylists) {
    stylistsGrid.innerHTML = config.about.stylists.map(s => `
      <div class="stylist-card">
        <div class="stylist-img-wrap">
          <img src="${s.image}" alt="${s.name} - Master Stylist Belagavi" loading="lazy">
        </div>
        <div class="stylist-info">
          <h3 class="stylist-name">${s.name}</h3>
          <p class="stylist-title">${s.title}</p>
          <span class="stylist-exp">${s.exp}</span>
          <p class="stylist-specialty"><i class="fa-solid fa-sparkles text-gold"></i> ${s.specialty}</p>
          <button class="btn btn-sm btn-outline-gold btn-book-stylist" data-stylist-id="${s.id}" style="width: 100%; margin-top: 0.5rem;">
            Book with ${s.name.split(' ')[0]}
          </button>
        </div>
      </div>
    `).join('');

    stylistsGrid.querySelectorAll('.btn-book-stylist').forEach(btn => {
      btn.addEventListener('click', () => {
        const stylistId = btn.getAttribute('data-stylist-id');
        const stylistSelect = document.getElementById('appointment-stylist');
        if (stylistSelect) {
          stylistSelect.value = stylistId;
        }

        const appointmentSection = document.getElementById('appointment');
        if (appointmentSection) {
          appointmentSection.scrollIntoView({ behavior: 'smooth' });
          showToast(`Stylist selected! Complete your appointment details.`, 'fa-user-check');
        }
      });
    });
  }
}

/* --------------------------------------------------------------------------
   5. GALLERY GRID & LIGHTBOX
   -------------------------------------------------------------------------- */
function initGallery(config) {
  const galleryGrid = document.getElementById('gallery-grid');
  if (!galleryGrid || !config.gallery) return;

  galleryGrid.innerHTML = config.gallery.map((g, idx) => `
    <div class="gallery-item" data-index="${idx}">
      <img src="${g.image}" alt="${g.title}" loading="lazy">
      <div class="gallery-overlay">
        <i class="fa-solid fa-magnifying-glass-plus gallery-zoom-icon"></i>
        <h4 class="gallery-title">${g.title}</h4>
      </div>
    </div>
  `).join('');

  // Lightbox Modal Triggers
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  galleryGrid.addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;

    const idx = parseInt(item.getAttribute('data-index'), 10);
    const data = config.gallery[idx];
    if (!data) return;

    if (lightboxImg) lightboxImg.src = data.image;
    if (lightboxCaption) lightboxCaption.textContent = data.title;
    if (lightboxModal) lightboxModal.classList.add('active');
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
      lightboxModal.classList.remove('active');
    });
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   6. REVIEWS & DEMO REVIEW SUBMISSION
   -------------------------------------------------------------------------- */

let currentReviews = [];

function initReviews(config) {
  currentReviews = [...(config.reviews || [])];
  renderReviewsList();

  // Add Demo Review Modal Handlers
  const addBtn = document.getElementById('add-review-modal-btn');
  const reviewModal = document.getElementById('review-modal');
  const cancelBtn = document.getElementById('review-modal-cancel');
  const reviewForm = document.getElementById('demo-review-form');

  if (addBtn && reviewModal) {
    addBtn.addEventListener('click', () => reviewModal.classList.add('active'));
  }

  if (cancelBtn && reviewModal) {
    cancelBtn.addEventListener('click', () => reviewModal.classList.remove('active'));
  }

  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = document.getElementById('review-author').value;
      const location = document.getElementById('review-location').value;
      const service = document.getElementById('review-service').value;
      const rating = parseInt(document.getElementById('review-rating').value, 10);
      const text = document.getElementById('review-text').value;

      const newReview = {
        name: author,
        location: location || "Shahapur, Belagavi",
        rating: rating,
        date: "Just now",
        service: service || "Salon Service",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
        comment: text
      };

      currentReviews.unshift(newReview);
      renderReviewsList();
      reviewModal.classList.remove('active');
      reviewForm.reset();
      showToast('Thank you! Demo review added successfully.', 'fa-star');
    });
  }
}

function renderReviewsList() {
  const reviewsGrid = document.getElementById('reviews-grid');
  if (!reviewsGrid) return;

  reviewsGrid.innerHTML = currentReviews.map(r => `
    <div class="review-card">
      <div class="review-header">
        <img src="${r.avatar}" alt="${r.name}" class="review-avatar" loading="lazy">
        <div>
          <h4 class="review-author-name">${r.name}</h4>
          <span class="review-author-location"><i class="fa-solid fa-location-dot"></i> ${r.location} • ${r.date}</span>
        </div>
      </div>
      <div class="review-stars">
        ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
      </div>
      <span class="review-service-badge"><i class="fa-solid fa-check-double"></i> ${r.service}</span>
      <p class="review-text">"${r.comment}"</p>
    </div>
  `).join('');
}

/* --------------------------------------------------------------------------
   7. FREQUENTLY ASKED QUESTIONS (FAQ) ACCORDION
   -------------------------------------------------------------------------- */
function initFAQ(config) {
  const container = document.getElementById('faq-accordion');
  if (!container || !config.faqs) return;

  container.innerHTML = config.faqs.map((faq, idx) => `
    <div class="faq-item ${idx === 0 ? 'active' : ''}">
      <button class="faq-question">
        <span>${faq.q}</span>
        <i class="fa-solid fa-chevron-down faq-icon"></i>
      </button>
      <div class="faq-answer">
        <p>${faq.a}</p>
      </div>
    </div>
  `).join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;

    const item = btn.parentElement;
    const isActive = item.classList.contains('active');

    // Close all other FAQ items
    container.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

    if (!isActive) {
      item.classList.add('active');
    }
  });
}

/* --------------------------------------------------------------------------
   8. APPOINTMENT BOOKING FORM & CONFIRMATION PASS
   -------------------------------------------------------------------------- */
function initAppointmentForm(config) {
  const serviceSelect = document.getElementById('appointment-service');
  const stylistSelect = document.getElementById('appointment-stylist');
  const dateInput = document.getElementById('appointment-date');
  const slotsContainer = document.getElementById('time-slots-container');
  const form = document.getElementById('appointment-form');

  if (!form) return;

  // Populate Services Dropdown
  if (serviceSelect && config.services) {
    serviceSelect.innerHTML = config.services.map(s => `
      <option value="${s.id}" data-price="${s.price}">
        ${s.title} — ₹${s.price.toLocaleString()} (${s.duration})
      </option>
    `).join('');

    serviceSelect.addEventListener('change', updateEstimatedPrice);
    updateEstimatedPrice();
  }

  // Populate Stylists Dropdown
  if (stylistSelect && config.about?.stylists) {
    stylistSelect.innerHTML = `
      <option value="any">Any Available Master Stylist</option>
      ${config.about.stylists.map(s => `<option value="${s.id}">${s.name} (${s.title})</option>`).join('')}
    `;
  }

  // Set min date to today
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  // Time Slot Buttons
  if (slotsContainer && config.appointmentTimeSlots) {
    slotsContainer.innerHTML = config.appointmentTimeSlots.map((slot, idx) => `
      <button type="button" class="time-slot-pill ${idx === 0 ? 'active' : ''}" data-slot="${slot}">
        ${slot}
      </button>
    `).join('');

    slotsContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.time-slot-pill');
      if (!pill) return;

      slotsContainer.querySelectorAll('.time-slot-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  }

  // Form Submit Handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('appointment-name').value;
    const mobile = document.getElementById('appointment-mobile').value;
    const selectedServiceObj = config.services.find(s => s.id === serviceSelect.value) || config.services[0];
    const selectedStylistId = stylistSelect.value;
    const stylistObj = config.about.stylists.find(s => s.id === selectedStylistId);
    const stylistName = stylistObj ? stylistObj.name : "Any Master Stylist";
    const date = dateInput.value;
    const activeSlotPill = slotsContainer.querySelector('.time-slot-pill.active');
    const timeSlot = activeSlotPill ? activeSlotPill.getAttribute('data-slot') : config.appointmentTimeSlots[0];
    const notes = document.getElementById('appointment-notes').value;

    const refId = `GS-BEL-${Math.floor(1000 + Math.random() * 9000)}`;

    // Populate Modal Summary Box
    const summaryBox = document.getElementById('booking-summary-box');
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="summary-row"><strong>Booking Reference:</strong> <span class="text-gold" style="font-family: monospace; font-weight: 700;">${refId}</span></div>
        <div class="summary-row"><strong>Client Name:</strong> <span>${escapeHtml(name)}</span></div>
        <div class="summary-row"><strong>Mobile:</strong> <span>${escapeHtml(mobile)}</span></div>
        <div class="summary-row"><strong>Service:</strong> <span>${selectedServiceObj.title}</span></div>
        <div class="summary-row"><strong>Assigned Stylist:</strong> <span>${stylistName}</span></div>
        <div class="summary-row"><strong>Date & Time:</strong> <span>${date} @ ${timeSlot}</span></div>
        <div class="summary-row"><strong>Estimated Investment:</strong> <span class="text-gold font-serif" style="font-weight: 700;">₹${selectedServiceObj.price.toLocaleString()}</span></div>
        <div class="summary-row"><strong>Salon Location:</strong> <span>${config.contact.address.full}</span></div>
      `;
    }

    // Set WhatsApp Share Link
    const waShareBtn = document.getElementById('js-share-whatsapp-btn');
    if (waShareBtn) {
      const msg = `Hi Glow & Style Salon Shahapur Belagavi,\nI have reserved an appointment pass via your website demo:\n\n📌 Ref ID: ${refId}\n👤 Name: ${name}\n📱 Mobile: ${mobile}\n✂️ Service: ${selectedServiceObj.title} (₹${selectedServiceObj.price})\n👤 Stylist: ${stylistName}\n📅 Date: ${date}\n⏰ Time: ${timeSlot}\n📍 Location: Shahapur, Belagavi\n\nPlease confirm my slot!`;
      waShareBtn.href = `https://wa.me/${config.contact.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      waShareBtn.target = '_blank';
    }

    // Open Modal
    const modal = document.getElementById('confirmation-modal');
    if (modal) modal.classList.add('active');
  });

  // Modal Close Button
  const closeBtn = document.getElementById('close-confirmation-btn');
  const modal = document.getElementById('confirmation-modal');
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      form.reset();
      updateEstimatedPrice();
    });
  }
}

function updateEstimatedPrice() {
  const serviceSelect = document.getElementById('appointment-service');
  const estimateVal = document.getElementById('estimate-price-value');
  if (!serviceSelect || !estimateVal) return;

  const selectedOpt = serviceSelect.options[serviceSelect.selectedIndex];
  if (selectedOpt) {
    const price = selectedOpt.getAttribute('data-price');
    if (price) {
      estimateVal.textContent = `₹${parseInt(price, 10).toLocaleString()}`;
    }
  }
}

/* --------------------------------------------------------------------------
   9. CONTACT SECTION & MAPS
   -------------------------------------------------------------------------- */
function initContact(config) {
  const phoneEl = document.getElementById('contact-phone');
  if (phoneEl) phoneEl.innerHTML = `<a href="tel:${config.contact.phoneTel}">${config.contact.phoneDisplay}</a>`;

  const waEl = document.getElementById('contact-whatsapp');
  if (waEl) waEl.innerHTML = `<a href="https://wa.me/${config.contact.whatsappNumber}" target="_blank">${config.contact.whatsappDisplay}</a>`;

  const emailEl = document.getElementById('contact-email');
  if (emailEl) emailEl.innerHTML = `<a href="mailto:${config.contact.email}">${config.contact.email}</a>`;

  const hoursEl = document.getElementById('contact-hours');
  if (hoursEl && config.contact.openingHours) {
    hoursEl.innerHTML = config.contact.openingHours.map(h => `<p><strong>${h.days}:</strong> ${h.time}</p>`).join('');
  }

  const addressEl = document.getElementById('contact-address');
  if (addressEl) addressEl.textContent = config.contact.address.full;

  const mapIframe = document.getElementById('google-maps-iframe');
  if (mapIframe && config.contact.googleMapsEmbedUrl) {
    mapIframe.src = config.contact.googleMapsEmbedUrl;
  }
}

/* --------------------------------------------------------------------------
   10. FOOTER & LEGAL MODAL
   -------------------------------------------------------------------------- */
function initFooter(config) {
  const currentYearEl = document.getElementById('current-year');
  if (currentYearEl) currentYearEl.textContent = new Date().getFullYear();

  const legalModal = document.getElementById('legal-modal');
  const legalTitle = document.getElementById('legal-modal-title');
  const legalBody = document.getElementById('legal-modal-body');
  const legalClose = document.getElementById('legal-modal-close');

  const privacyLink = document.getElementById('privacy-policy-link');
  const termsLink = document.getElementById('terms-link');

  if (privacyLink && legalModal) {
    privacyLink.addEventListener('click', (e) => {
      e.preventDefault();
      legalTitle.textContent = "Demo Privacy Policy";
      legalBody.innerHTML = `
        <p>This website is built exclusively as a fictional demonstration template for <strong>Glow & Style Salon, Shahapur, Belagavi</strong>.</p>
        <p>No real sensitive personal data, phone numbers, or credit card information is collected, stored, or processed on external servers.</p>
        <p>All appointment reservations are frontend-only demo passes designed to illustrate user experience for salon owners and clients.</p>
      `;
      legalModal.classList.add('active');
    });
  }

  if (termsLink && legalModal) {
    termsLink.addEventListener('click', (e) => {
      e.preventDefault();
      legalTitle.textContent = "Demo Terms & Conditions";
      legalBody.innerHTML = `
        <p>1. <strong>Demonstration Purpose:</strong> All service descriptions, offers, prices in INR (₹), and customer reviews are sample demo data.</p>
        <p>2. <strong>Fictional Entity:</strong> Glow & Style Salon in Shahapur, Belagavi is represented here for client pitch & presentation showcase.</p>
        <p>3. <strong>Intellectual Property:</strong> All layout code, design systems, and custom UI components are crafted for responsive web standards.</p>
      `;
      legalModal.classList.add('active');
    });
  }

  if (legalClose && legalModal) {
    legalClose.addEventListener('click', () => legalModal.classList.remove('active'));
  }
}

/* --------------------------------------------------------------------------
   11. UI CONTROLS & UTILITIES
   -------------------------------------------------------------------------- */
function initUIControls(config) {
  // Mobile Navigation Drawer Toggle
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('mobile-drawer-overlay');
  const closeBtn = document.getElementById('drawer-close-btn');

  function openDrawer() {
    drawer?.classList.add('active');
    overlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer?.classList.remove('active');
    overlay?.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (toggleBtn) toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  // Sticky Navbar & Back to Top Scroll Listener
  const navbar = document.getElementById('navbar');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }

    if (window.scrollY > 300) {
      backToTopBtn?.classList.add('visible');
    } else {
      backToTopBtn?.classList.remove('visible');
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* TOAST NOTIFICATION UTILITY */
function showToast(message, iconClass = 'fa-circle-info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `<i class="fa-solid ${iconClass} text-gold"></i> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getFallbackConfig() {
  return {
    brand: { name: "Glow & Style Salon", tagline: "Your Style, Our Passion", taglineSub: "Premium Salon Belagavi", logoTitle: "GLOW & STYLE", logoSubtitle: "LUXURY SALON", ratingScore: "4.9", happyClients: "15,000+", masterStylistsCount: "10+" },
    contact: { phoneDisplay: "+91 98450 12345", phoneTel: "+919845012345", whatsappDisplay: "+91 98450 12345", whatsappNumber: "919845012345", email: "contact@glowandstylesalon-demo.com", address: { full: "Shop 04 & 05, Mantesh Nagar Main Road, Shahapur, Belagavi - 590003" } },
    services: [], offers: [], about: { features: [], stylists: [] }, gallery: [], reviews: [], faqs: [], appointmentTimeSlots: ["10:00 AM", "02:00 PM"]
  };
}
