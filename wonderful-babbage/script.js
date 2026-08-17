/* ==========================================================================
   Glow & Style Salon - Interactive Frontend JavaScript Engine
   Location: Mantesh Nagar, Shahapur, Belagavi, Karnataka
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Init core features
  initNavigation();
  initThemeToggle();
  initServicesFilter();
  initPackageEstimator();
  initBeforeAfterSlider();
  initGalleryLightbox();
  initBookingEngine();
  initOfferTimer();
  initContactAndReviews();
  initWhatsAppWidget();
});

/* --------------------------------------------------------------------------
   1. Navigation & Header Scroll Behavior
   -------------------------------------------------------------------------- */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Navbar background change on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Scroll spy for active link
    let current = '';
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Mobile menu toggle
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }
}

/* --------------------------------------------------------------------------
   2. Theme Switcher (Dark / Light Elegance)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (!themeBtn) return;

  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeBtn.innerHTML = isLight ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    showToast(isLight ? 'Switched to Light Elegance Theme' : 'Switched to Obsidian Gold Theme');
  });
}

/* --------------------------------------------------------------------------
   3. Services Category Filter & Search
   -------------------------------------------------------------------------- */
function initServicesFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  const searchInput = document.getElementById('services-search');

  // Tab Filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');
      filterServices(filterValue, searchInput ? searchInput.value.toLowerCase() : '');
    });
  });

  // Search Filter
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
      filterServices(activeFilter, e.target.value.toLowerCase());
    });
  }

  function filterServices(category, query) {
    serviceCards.forEach(card => {
      const cardCategory = card.getAttribute('data-category');
      const cardTitle = card.querySelector('.service-card-title').textContent.toLowerCase();
      const cardDesc = card.querySelector('.service-card-desc').textContent.toLowerCase();

      const matchesCategory = category === 'all' || cardCategory === category;
      const matchesSearch = cardTitle.includes(query) || cardDesc.includes(query);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }
}

/* --------------------------------------------------------------------------
   4. Custom Package & Price Estimator Tool
   -------------------------------------------------------------------------- */
function initPackageEstimator() {
  const items = document.querySelectorAll('.package-item-checkbox');
  const subtotalEl = document.getElementById('estimator-subtotal');
  const discountEl = document.getElementById('estimator-discount');
  const totalEl = document.getElementById('estimator-total');
  const bookPkgBtn = document.getElementById('book-custom-package-btn');

  let selectedTotal = 0;
  let count = 0;

  items.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('selected');
      updatePackageTotal();
    });
  });

  function updatePackageTotal() {
    let subtotal = 0;
    count = 0;
    const selectedServices = [];

    document.querySelectorAll('.package-item-checkbox.selected').forEach(item => {
      const price = parseInt(item.getAttribute('data-price'), 10);
      const name = item.querySelector('.package-item-name').textContent;
      subtotal += price;
      count++;
      selectedServices.push(name);
    });

    // 15% Combo discount for 3+ items
    const discountRate = count >= 3 ? 0.15 : 0;
    const discountAmount = Math.round(subtotal * discountRate);
    const finalTotal = subtotal - discountAmount;

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    if (discountEl) discountEl.textContent = discountRate > 0 ? `-₹${discountAmount.toLocaleString('en-IN')} (15% OFF)` : '₹0';
    if (totalEl) totalEl.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;

    selectedTotal = finalTotal;

    if (bookPkgBtn) {
      bookPkgBtn.disabled = count === 0;
      bookPkgBtn.setAttribute('data-selected-services', selectedServices.join(', '));
      bookPkgBtn.setAttribute('data-estimated-price', finalTotal);
    }
  }

  if (bookPkgBtn) {
    bookPkgBtn.addEventListener('click', () => {
      const services = bookPkgBtn.getAttribute('data-selected-services');
      const price = bookPkgBtn.getAttribute('data-estimated-price');
      openBookingModal(services, price);
    });
  }
}

/* --------------------------------------------------------------------------
   5. Before & After Interactive Slider
   -------------------------------------------------------------------------- */
function initBeforeAfterSlider() {
  const container = document.getElementById('ba-slider');
  const handle = document.getElementById('ba-handle');
  const beforeImg = document.getElementById('ba-before-img');

  if (!container || !handle || !beforeImg) return;

  let isDragging = false;

  const setSliderPosition = (x) => {
    const rect = container.getBoundingClientRect();
    let offsetX = x - rect.left;
    if (offsetX < 0) offsetX = 0;
    if (offsetX > rect.width) offsetX = rect.width;

    const percentage = (offsetX / rect.width) * 100;
    handle.style.left = `${percentage}%`;
    beforeImg.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
  };

  handle.addEventListener('mousedown', () => isDragging = true);
  window.addEventListener('mouseup', () => isDragging = false);
  window.addEventListener('mousemove', (e) => {
    if (isDragging) setSliderPosition(e.clientX);
  });

  // Touch Support
  handle.addEventListener('touchstart', () => isDragging = true);
  window.addEventListener('touchend', () => isDragging = false);
  window.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches[0]) setSliderPosition(e.touches[0].clientX);
  });
}

/* --------------------------------------------------------------------------
   6. Gallery Lightbox Modal
   -------------------------------------------------------------------------- */
function initGalleryLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const imgEl = document.getElementById('lightbox-img');
  const captionEl = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!modal || !imgEl) return;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const imgSrc = item.querySelector('img').src;
      const title = item.querySelector('.gallery-title').textContent;
      imgEl.src = imgSrc;
      captionEl.textContent = title;
      modal.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

/* --------------------------------------------------------------------------
   7. Appointment Booking Engine & Confirmation Modal
   -------------------------------------------------------------------------- */
let bookingState = {
  service: 'Luxury Hair Cut & Styling',
  stylist: 'Any Senior Specialist',
  date: new Date().toISOString().split('T')[0],
  time: '11:30 AM',
  price: 899,
  name: '',
  phone: '',
  email: '',
  promo: ''
};

function initBookingEngine() {
  const modal = document.getElementById('booking-modal');
  const closeBtn = document.getElementById('booking-close-btn');
  const openBtns = document.querySelectorAll('.open-booking-btn');

  const step1 = document.getElementById('booking-step-1');
  const step2 = document.getElementById('booking-step-2');
  const step3 = document.getElementById('booking-step-3');

  const next1 = document.getElementById('btn-next-step-1');
  const next2 = document.getElementById('btn-next-step-2');
  const prev2 = document.getElementById('btn-prev-step-2');

  const form = document.getElementById('booking-form');

  // Open booking modal
  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const predefinedService = btn.getAttribute('data-service');
      const predefinedPrice = btn.getAttribute('data-price');
      openBookingModal(predefinedService, predefinedPrice);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  }

  // Step navigation
  if (next1) {
    next1.addEventListener('click', () => {
      updateStepUI(2);
      step1.style.display = 'none';
      step2.style.display = 'block';
    });
  }

  if (prev2) {
    prev2.addEventListener('click', () => {
      updateStepUI(1);
      step2.style.display = 'none';
      step1.style.display = 'block';
    });
  }

  // Time slot picker
  const timeBtns = document.querySelectorAll('.time-slot-btn');
  timeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      timeBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      bookingState.time = btn.getAttribute('data-time');
    });
  });

  // Form submission
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('client-name').value.trim();
      const phone = document.getElementById('client-phone').value.trim();
      const email = document.getElementById('client-email').value.trim();
      const serviceSelect = document.getElementById('booking-service-select');
      const stylistSelect = document.getElementById('booking-stylist-select');
      const dateVal = document.getElementById('booking-date-input').value;
      const promoVal = document.getElementById('booking-promo-code').value.trim();

      if (!name || !phone) {
        showToast('Please provide your name and phone number', 'error');
        return;
      }

      bookingState.name = name;
      bookingState.phone = phone;
      bookingState.email = email || 'N/A';
      bookingState.service = serviceSelect ? serviceSelect.value : bookingState.service;
      bookingState.stylist = stylistSelect ? stylistSelect.value : bookingState.stylist;
      bookingState.date = dateVal || bookingState.date;
      bookingState.promo = promoVal;

      // Show Ticket Confirmation Step
      step2.style.display = 'none';
      step3.style.display = 'block';
      updateStepUI(3);
      generateTicketPass();
      showToast('✨ Appointment Demo Confirmed!');
    });
  }

  // Ticket copy button
  const copyBtn = document.getElementById('copy-ticket-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const ref = document.getElementById('ticket-ref-id').textContent;
      navigator.clipboard.writeText(`Glow & Style Salon Booking Ref: ${ref}\nService: ${bookingState.service}\nDate: ${bookingState.date} at ${bookingState.time}`);
      showToast('Booking pass details copied to clipboard!');
    });
  }
}

function openBookingModal(serviceName, price) {
  const modal = document.getElementById('booking-modal');
  if (!modal) return;

  const serviceSelect = document.getElementById('booking-service-select');
  if (serviceSelect && serviceName) {
    serviceSelect.value = serviceName;
  }

  if (price) {
    bookingState.price = price;
  }

  modal.classList.add('active');
  updateStepUI(1);
  document.getElementById('booking-step-1').style.display = 'block';
  document.getElementById('booking-step-2').style.display = 'none';
  document.getElementById('booking-step-3').style.display = 'none';
}

function updateStepUI(stepNum) {
  const nodes = document.querySelectorAll('.step-node');
  nodes.forEach((node, index) => {
    node.classList.remove('active', 'completed');
    if (index + 1 === stepNum) {
      node.classList.add('active');
    } else if (index + 1 < stepNum) {
      node.classList.add('completed');
    }
  });
}

function generateTicketPass() {
  const randomRef = 'GS-' + Math.floor(1000 + Math.random() * 9000);
  document.getElementById('ticket-ref-id').textContent = randomRef;
  document.getElementById('ticket-name').textContent = bookingState.name;
  document.getElementById('ticket-service').textContent = bookingState.service;
  document.getElementById('ticket-date-time').textContent = `${bookingState.date} | ${bookingState.time}`;
  document.getElementById('ticket-stylist').textContent = bookingState.stylist;
  document.getElementById('ticket-price').textContent = `₹${bookingState.price}`;
}

/* --------------------------------------------------------------------------
   8. Offers Flash Deal Countdown Timer
   -------------------------------------------------------------------------- */
function initOfferTimer() {
  const timerEl = document.getElementById('offer-countdown');
  if (!timerEl) return;

  let totalSeconds = 2 * 24 * 3600 + 14 * 3600 + 35 * 60; // 2 days 14 hrs 35 mins

  setInterval(() => {
    totalSeconds--;
    if (totalSeconds < 0) totalSeconds = 0;

    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    timerEl.textContent = `${days}d ${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  }, 1000);
}

/* --------------------------------------------------------------------------
   9. Contact Form & Review Submission Logic
   -------------------------------------------------------------------------- */
function initContactAndReviews() {
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you! Your message has been received (Demo).');
      contactForm.reset();
    });
  }

  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const reviewer = document.getElementById('reviewer-name').value;
      const comment = document.getElementById('reviewer-comment').value;

      if (!reviewer || !comment) return;

      const reviewContainer = document.getElementById('testimonials-grid');
      if (reviewContainer) {
        const newCard = document.createElement('div');
        newCard.className = 'testimonial-card';
        newCard.innerHTML = `
          <div class="testimonial-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
          <p class="testimonial-text">"${comment}"</p>
          <div class="testimonial-author">
            <div class="author-avatar">${reviewer.charAt(0).toUpperCase()}</div>
            <div class="author-info">
              <span class="author-name">${reviewer}</span>
              <span class="author-loc">Verified Client • Belagavi</span>
            </div>
          </div>
        `;
        reviewContainer.prepend(newCard);
      }

      showToast('✨ Thank you for your demo review!');
      reviewForm.reset();
      const reviewModal = document.getElementById('review-modal');
      if (reviewModal) reviewModal.classList.remove('active');
    });
  }
}

/* --------------------------------------------------------------------------
   10. WhatsApp Chat Launcher Simulation
   -------------------------------------------------------------------------- */
function initWhatsAppWidget() {
  const waBtn = document.getElementById('whatsapp-btn');
  if (!waBtn) return;

  waBtn.addEventListener('click', () => {
    showToast('💬 Opening WhatsApp Chat with Glow & Style Reception...');
    setTimeout(() => {
      alert('Demo WhatsApp Chat: "Hello! Welcome to Glow & Style Salon at Mantesh Nagar, Shahapur, Belagavi, Karnataka. How can we assist with your beauty transformation today?"');
    }, 400);
  });
}

/* --------------------------------------------------------------------------
   11. Helper Toast Notification System
   -------------------------------------------------------------------------- */
function showToast(message, type = 'info') {
  let toastBox = document.getElementById('toast-container');
  if (!toastBox) {
    toastBox = document.createElement('div');
    toastBox.id = 'toast-container';
    toastBox.className = 'toast-container';
    document.body.appendChild(toastBox);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> <span>${message}</span>`;

  toastBox.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-30px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
