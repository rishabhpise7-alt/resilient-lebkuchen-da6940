/**
 * DEALNEST CLASSIFIEDS MARKETPLACE - MAIN CLIENT ENGINE (app.js)
 * Fully interactive SPA with LocalStorage State Management, User Authentication (Login/Register/Logout),
 * Real-time Chat, Free Seller Calls, Post Ad Flow, Search Filters, Admin Panel & Dark Mode.
 */

// ==========================================================================
// 1. STATE INITIALIZATION & PERSISTENCE
// ==========================================================================

class DealNestStore {
  constructor() {
    // Purge legacy demo Priya sessions from browser storage if present
    try {
      const oldUser = localStorage.getItem("dn_user");
      const oldSession = localStorage.getItem("dn_session_user");
      if ((oldUser && oldUser.includes("Priya")) || (oldSession && oldSession.includes("Priya"))) {
        localStorage.removeItem("dn_user");
        localStorage.removeItem("dn_session_user");
      }
    } catch (e) {}

    this.listings = this.load("dn_listings", INITIAL_LISTINGS);
    this.categories = DEALNEST_CATEGORIES;
    this.locations = DEALNEST_LOCATIONS;
    
    // User database & session management
    this.usersDb = this.load("dn_users_db", INITIAL_USERS_DB);
    this.user = this.load("dn_session_user", null); // Default LOGGED OUT if no active session
    
    this.chats = this.load("dn_chats", INITIAL_CHATS);
    this.notifications = this.load("dn_notifications", INITIAL_NOTIFICATIONS);
    this.currentLocation = this.load("dn_location", { city: "Belagavi", state: "Karnataka", area: "Tilakwadi", radiusKm: 15 });
    this.theme = this.load("dn_theme", "light");
    this.recentlyViewed = this.load("dn_recently_viewed", ["dn-101", "dn-102"]);
    this.adminMode = false;
  }

  load(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data !== null ? JSON.parse(data) : fallback;
    } catch (e) {
      console.warn("LocalStorage load error:", e);
      return fallback;
    }
  }

  save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  }

  isLoggedIn() {
    return !!this.user;
  }

  registerUser({ name, phoneOrEmail, password, city }) {
    const cleanInput = phoneOrEmail.trim().toLowerCase();
    
    // Check if account already exists
    const existing = this.usersDb.find(u => 
      u.phone.replace(/\D/g, '') === cleanInput.replace(/\D/g, '') || 
      u.email.toLowerCase() === cleanInput
    );

    if (existing) {
      return { success: false, message: "An account with this mobile number or email already exists. Please log in." };
    }

    const newUser = {
      id: "usr-" + Date.now(),
      name: name.trim(),
      phone: cleanInput.includes('@') ? "+91 98450 99887" : (cleanInput.startsWith('+') ? cleanInput : `+91 ${cleanInput}`),
      email: cleanInput.includes('@') ? cleanInput : `${cleanInput.replace(/\D/g, '')}@dealnest.in`,
      password: password,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
      city: city || "Belagavi",
      state: "Karnataka",
      area: "Central",
      joinedDate: "Just now",
      isVerified: true,
      favorites: [],
      savedSearches: [],
      myListings: []
    };

    this.usersDb.push(newUser);
    this.save("dn_users_db", this.usersDb);
    
    // Set logged-in session
    this.user = newUser;
    this.save("dn_session_user", newUser);
    
    this.showToast(`Welcome to DealNest, ${newUser.name}!`, "success");
    return { success: true, user: newUser };
  }

  loginUser(phoneOrEmail, password) {
    const cleanInput = phoneOrEmail.trim().toLowerCase();
    const cleanDigits = cleanInput.replace(/\D/g, '');

    const found = this.usersDb.find(u => {
      const uDigits = u.phone.replace(/\D/g, '');
      const isIdentifierMatch = (cleanDigits && uDigits.endsWith(cleanDigits)) || u.email.toLowerCase() === cleanInput;
      return isIdentifierMatch && u.password === password;
    });

    if (!found) {
      return { success: false, message: "Invalid Mobile/Email or Password. Please try again." };
    }

    this.user = found;
    this.save("dn_session_user", found);
    this.showToast(`Welcome back, ${found.name}!`, "success");
    return { success: true, user: found };
  }

  logoutUser() {
    this.user = null;
    localStorage.removeItem("dn_session_user");
    this.showToast("Logged out successfully", "info");
    const menu = document.getElementById("profileMenu");
    if (menu) menu.classList.add("hidden");
    navigateTo("#home");
    renderApp();
  }

  toggleFavorite(listingId) {
    if (!this.isLoggedIn()) {
      openAuthRequiredModal("Save Favorites", "Log in to save your favorite listings across devices.");
      return;
    }

    if (!this.user.favorites) this.user.favorites = [];
    const idx = this.user.favorites.indexOf(listingId);
    if (idx > -1) {
      this.user.favorites.splice(idx, 1);
      this.showToast("Removed from Favorites", "info");
    } else {
      this.user.favorites.push(listingId);
      this.showToast("Added to Saved Favorites!", "success");
    }

    this.save("dn_session_user", this.user);
    // Sync with usersDb
    const uDbItem = this.usersDb.find(u => u.id === this.user.id);
    if (uDbItem) {
      uDbItem.favorites = this.user.favorites;
      this.save("dn_users_db", this.usersDb);
    }
    this.updateBadges();
  }

  isFavorite(listingId) {
    return this.isLoggedIn() && this.user.favorites && this.user.favorites.includes(listingId);
  }

  addRecentlyViewed(listingId) {
    if (!this.recentlyViewed.includes(listingId)) {
      this.recentlyViewed.unshift(listingId);
      if (this.recentlyViewed.length > 8) this.recentlyViewed.pop();
      this.save("dn_recently_viewed", this.recentlyViewed);
    }
  }

  addListing(newAd) {
    if (!this.isLoggedIn()) {
      openAuthRequiredModal("Post Ads", "Please log in to publish listings on DealNest.");
      return;
    }
    this.listings.unshift(newAd);
    if (!this.user.myListings) this.user.myListings = [];
    this.user.myListings.unshift(newAd);
    
    this.save("dn_listings", this.listings);
    this.save("dn_session_user", this.user);
    
    const uDbItem = this.usersDb.find(u => u.id === this.user.id);
    if (uDbItem) {
      uDbItem.myListings = this.user.myListings;
      this.save("dn_users_db", this.usersDb);
    }
    this.showToast("Your Ad was published successfully!", "success");
  }

  updateListingStatus(listingId, status) {
    const item = this.listings.find(l => l.id === listingId) || (this.user && this.user.myListings && this.user.myListings.find(l => l.id === listingId));
    if (item) {
      item.status = status;
      this.save("dn_listings", this.listings);
      if (this.user && this.user.myListings) {
        this.save("dn_session_user", this.user);
      }
      this.showToast(`Listing marked as ${status.toUpperCase()}`, "success");
    }
  }

  deleteListing(listingId) {
    this.listings = this.listings.filter(l => l.id !== listingId);
    if (this.user && this.user.myListings) {
      this.user.myListings = this.user.myListings.filter(l => l.id !== listingId);
      this.save("dn_session_user", this.user);
    }
    this.save("dn_listings", this.listings);
    this.showToast("Listing deleted successfully", "info");
  }

  sendMessage(chatId, text) {
    if (!this.isLoggedIn()) {
      openAuthRequiredModal("Chat with Sellers", "Please log in to send messages.");
      return;
    }
    const chat = this.chats.find(c => c.id === chatId);
    if (chat) {
      const msg = {
        id: "msg-" + Date.now(),
        senderId: this.user.id,
        text: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: true
      };
      chat.messages.push(msg);
      chat.lastUpdated = new Date().toISOString();
      this.save("dn_chats", this.chats);

      // Auto seller reply simulation after 1.5 seconds
      setTimeout(() => {
        const replyText = "Thanks for your inquiry on DealNest! Let me know if you would like to arrange a call or physical meeting.";
        chat.messages.push({
          id: "msg-reply-" + Date.now(),
          senderId: chat.sellerId,
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: true
        });
        this.save("dn_chats", this.chats);
        if (window.location.hash.startsWith("#chat")) {
          renderApp();
        }
      }, 1500);
    }
  }

  showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast-msg ${type}`;
    const iconClass = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-exclamation" : "fa-circle-info";
    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(20px)";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  updateBadges() {
    const favBadge = document.getElementById("favBadgeCount");
    const count = (this.isLoggedIn() && this.user.favorites) ? this.user.favorites.length : 0;
    if (favBadge) favBadge.textContent = count;

    const chatBadge = document.getElementById("chatBadgeCount");
    const bottomBadge = document.getElementById("bottomChatBadge");
    const unreadChats = this.chats.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
    if (chatBadge) chatBadge.textContent = unreadChats;
    if (bottomBadge) bottomBadge.textContent = unreadChats;
  }
}

const store = new DealNestStore();

// ==========================================================================
// 2. ROUTING ENGINE
// ==========================================================================

function getRoute() {
  const hash = window.location.hash || "#home";
  const parts = hash.slice(1).split("/");
  return {
    raw: hash,
    view: parts[0] || "home",
    id: parts[1] || null,
    subView: parts[2] || null,
    query: parseQueryParams(hash)
  };
}

function parseQueryParams(hash) {
  const qIdx = hash.indexOf("?");
  if (qIdx === -1) return {};
  const queryString = hash.slice(qIdx + 1);
  const params = {};
  queryString.split("&").forEach(pair => {
    const [k, v] = pair.split("=");
    if (k) params[k] = decodeURIComponent(v || "");
  });
  return params;
}

function navigateTo(hash) {
  window.location.hash = hash;
}

// ==========================================================================
// 3. MAIN RENDER CONTROLLER
// ==========================================================================

function renderApp() {
  const route = getRoute();
  const main = document.getElementById("mainContent");
  if (!main) return;

  // Update theme class on html
  if (store.theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  // Update Navbar Profile Area dynamically based on session
  renderNavProfileArea();

  // Update active state on bottom nav tabs
  document.querySelectorAll(".bottom-tab").forEach(tab => {
    const targetView = tab.getAttribute("data-tab");
    if (route.view === targetView || (route.view === "home" && targetView === "home")) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });

  // Route handlers
  switch (route.view) {
    case "home":
      renderHomeView(main);
      break;
    case "search":
      renderSearchView(main, route.query);
      break;
    case "listing":
      renderListingDetailsView(main, route.id);
      break;
    case "post-ad":
      if (!store.isLoggedIn()) {
        renderAuthView(main, "login", "post-ad");
      } else {
        renderPostAdView(main);
      }
      break;
    case "profile":
      if (!store.isLoggedIn()) {
        renderAuthView(main, "login", "profile");
      } else {
        renderProfileView(main, route.id || "my-listings");
      }
      break;
    case "chat":
      if (!store.isLoggedIn()) {
        renderAuthView(main, "login", "chat");
      } else {
        renderChatView(main, route.id);
      }
      break;
    case "login":
      renderAuthView(main, "login", route.query.redirect || null);
      break;
    case "register":
      renderAuthView(main, "register", route.query.redirect || null);
      break;
    case "monetization":
      renderMonetizationView(main);
      break;
    case "admin":
      renderAdminView(main);
      break;
    case "safety":
      renderSafetyView(main);
      break;
    default:
      renderHomeView(main);
  }

  store.updateBadges();
  window.scrollTo(0, 0);
}

// Update Top Navbar Profile vs Login Button
function renderNavProfileArea() {
  const container = document.querySelector(".profile-dropdown-wrapper");
  if (!container) return;

  if (store.isLoggedIn()) {
    container.innerHTML = `
      <button class="nav-profile-btn" id="navProfileBtn">
        <img src="${store.user.avatar}" alt="User Avatar" class="user-avatar" id="navUserAvatar">
        <span class="user-name desktop-only" id="navUserName">${store.user.name}</span>
        <i class="fa-solid fa-chevron-down desktop-only"></i>
      </button>
      
      <div class="profile-menu hidden" id="profileMenu">
        <div class="menu-header">
          <img src="${store.user.avatar}" alt="Avatar" class="menu-avatar">
          <div class="menu-user-info">
            <div class="menu-user-name">${store.user.name}</div>
            <div class="menu-user-phone">${store.user.phone}</div>
            <span class="verification-tag verified"><i class="fa-solid fa-circle-check"></i> Verified Member</span>
          </div>
        </div>
        <div class="menu-divider"></div>
        <a href="#profile/my-listings" class="menu-item"><i class="fa-solid fa-boxes-stacked"></i> My Listings</a>
        <a href="#profile/favorites" class="menu-item"><i class="fa-solid fa-heart"></i> Saved Favorites</a>
        <a href="#profile/saved-searches" class="menu-item"><i class="fa-solid fa-bookmark"></i> Saved Searches</a>
        <a href="#chat" class="menu-item"><i class="fa-solid fa-comments"></i> Messages & Chats</a>
        <a href="#monetization" class="menu-item"><i class="fa-solid fa-rocket text-amber"></i> Boost Listings & Pricing</a>
        <a href="#safety" class="menu-item"><i class="fa-solid fa-shield-cat"></i> Safety Center</a>
        <div class="menu-divider"></div>
        <button class="menu-item text-danger" onclick="store.logoutUser()"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
      </div>
    `;

    // Reattach dropdown event listener
    const btn = document.getElementById("navProfileBtn");
    const menu = document.getElementById("profileMenu");
    if (btn && menu) {
      btn.onclick = (e) => {
        e.stopPropagation();
        menu.classList.toggle("hidden");
      };
    }
  } else {
    container.innerHTML = `
      <a href="#login" class="nav-login-btn">
        <i class="fa-solid fa-user"></i>
        <span>Login / Register</span>
      </a>
    `;
  }
}

// ==========================================================================
// 4. VIEWS IMPLEMENTATION
// ==========================================================================

/* --- AUTH VIEW (LOGIN / REGISTER) --- */
function renderAuthView(container, mode = "login", redirectTarget = null) {
  const isLogin = mode === "login";

  container.innerHTML = `
    <div class="dn-container auth-page-wrapper">
      <div class="auth-card">
        
        <div class="auth-header">
          <div class="brand-symbol auth-logo-symbol">
            <svg viewBox="0 0 100 100" class="logo-svg">
              <defs>
                <linearGradient id="authLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#2563EB" />
                  <stop offset="100%" stop-color="#0D9488" />
                </linearGradient>
              </defs>
              <rect width="100" height="100" rx="26" fill="#0F172A" />
              <path d="M30 68 L50 24 L70 68 Z" fill="none" stroke="url(#authLogoGrad)" stroke-width="9" stroke-linejoin="round" />
              <circle cx="50" cy="52" r="11" fill="url(#authLogoGrad)" />
            </svg>
          </div>
          <h1 class="auth-title">${isLogin ? 'Log in to DealNest' : 'Create an Account'}</h1>
          <p class="auth-subtitle">${isLogin ? 'Enter your details to manage ads, chats & favorites' : 'Join India\'s modern classifieds marketplace'}</p>
        </div>

        <div id="authErrorBox" class="auth-error-box hidden"></div>

        <form id="authForm" onsubmit="handleAuthSubmit(event, '${mode}', '${redirectTarget || ''}')">
          
          ${!isLogin ? `
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" id="authName" class="form-control" placeholder="e.g. Anand Verma" required>
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label">Mobile Number or Email *</label>
            <input type="text" id="authInput" class="form-control" placeholder="e.g. 9845012345 or user@dealnest.in" required>
          </div>

          ${!isLogin ? `
            <div class="form-group">
              <label class="form-label">City *</label>
              <select id="authCity" class="form-control" required>
                ${DEALNEST_LOCATIONS.map(l => `<option value="${l.city}" ${l.city === store.currentLocation.city ? 'selected' : ''}>${l.city}</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label">Password *</label>
            <input type="password" id="authPassword" class="form-control" placeholder="Enter password" required>
          </div>

          <button type="submit" class="btn-primary" style="width:100%; padding:0.9rem; font-size:1rem; margin-top:0.5rem;">
            ${isLogin ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <!-- Quick Demo Account Fillers -->
        ${isLogin ? `
          <div style="margin-top:1.25rem; font-size:0.78rem; color:var(--text-muted); text-align:center;">
            <div style="font-weight:700; margin-bottom:0.4rem;">Testing Quick Fill Accounts:</div>
            <div style="display:flex; justify-content:center; gap:0.5rem; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="quickFillAuth('9845012345', 'password123')">Rajesh (9845012345)</button>
              <button type="button" class="btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="quickFillAuth('9740199887', 'password123')">Anita (9740199887)</button>
            </div>
          </div>
        ` : ''}

        <div class="auth-footer">
          ${isLogin ? `
            Don't have an account? <a href="#register${redirectTarget ? '?redirect=' + redirectTarget : ''}">Register Now</a>
          ` : `
            Already have an account? <a href="#login${redirectTarget ? '?redirect=' + redirectTarget : ''}">Log In</a>
          `}
        </div>

        <div class="backend-note-card">
          <strong><i class="fa-solid fa-code"></i> Integration Point:</strong> Client session authentication is active via <code>localStorage</code>. For live server deployment, update <code>store.loginUser()</code> and <code>store.registerUser()</code> in <code>app.js</code> with your API / Firebase / Supabase auth endpoint.
        </div>

      </div>
    </div>
  `;
}

function quickFillAuth(phone, pass) {
  const input = document.getElementById("authInput");
  const passInput = document.getElementById("authPassword");
  if (input) input.value = phone;
  if (passInput) passInput.value = pass;
}

function handleAuthSubmit(e, mode, redirectTarget) {
  e.preventDefault();
  const errorBox = document.getElementById("authErrorBox");
  if (errorBox) errorBox.classList.add("hidden");

  const phoneOrEmail = document.getElementById("authInput").value;
  const password = document.getElementById("authPassword").value;

  if (mode === "login") {
    const res = store.loginUser(phoneOrEmail, password);
    if (!res.success) {
      if (errorBox) {
        errorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${res.message}</span>`;
        errorBox.classList.remove("hidden");
      }
      return;
    }
  } else {
    const name = document.getElementById("authName").value;
    const city = document.getElementById("authCity").value;
    const res = store.registerUser({ name, phoneOrEmail, password, city });
    if (!res.success) {
      if (errorBox) {
        errorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${res.message}</span>`;
        errorBox.classList.remove("hidden");
      }
      return;
    }
  }

  if (redirectTarget) {
    navigateTo(`#${redirectTarget}`);
  } else {
    navigateTo("#home");
  }
}

function openAuthRequiredModal(actionName, description) {
  openModal(`
    <div style="text-align:center; padding:1rem;">
      <div style="width:54px; height:54px; border-radius:50%; background:#EEF2FF; color:var(--brand-blue); display:flex; align-items:center; justify-content:center; font-size:1.5rem; margin:0 auto 1rem;">
        <i class="fa-solid fa-lock"></i>
      </div>
      <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.35rem; margin-bottom:0.4rem;">Login Required</h2>
      <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1.5rem;">${description || `Please log in to continue with ${actionName}.`}</p>
      
      <a href="#login" class="btn-primary" style="display:block; text-decoration:none; margin-bottom:0.75rem;" onclick="closeModal()">
        Log In to DealNest
      </a>
      <a href="#register" class="btn-secondary" style="display:block; text-decoration:none;" onclick="closeModal()">
        Create New Account
      </a>
    </div>
  `);
}

/* --- VIEW: HOME VIEW --- */
function renderHomeView(container) {
  const featured = store.listings.filter(l => l.isFeatured);
  const latest = store.listings.slice(0, 8);
  const nearby = store.listings.filter(l => l.city === store.currentLocation.city);
  const recIds = store.recentlyViewed;
  const recListings = store.listings.filter(l => recIds.includes(l.id));

  container.innerHTML = `
    <!-- Hero Banner & Quick Search -->
    <section class="dn-hero-banner">
      <div class="hero-bg-shapes"></div>
      <div class="dn-container hero-grid">
        <div class="hero-content-col">
          <h1 class="hero-title">Buy. Sell. Discover. <br><span>Near You in ${store.currentLocation.city}.</span></h1>
          <p class="hero-subtitle">India's modern classifieds marketplace with 100% Free Seller Calling & Verified Listings.</p>
          
          <div class="hero-search-box">
            <i class="fa-solid fa-magnifying-glass search-icon"></i>
            <input type="text" id="heroSearchInput" placeholder="Search smartphones, bikes, cars, furniture in ${store.currentLocation.city}...">
            <button class="hero-search-btn" id="heroSearchBtn">
              <span>Search</span> <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>

          <div class="hero-trust-row">
            <div class="trust-item"><i class="fa-solid fa-shield-check"></i> 100% Free Calling</div>
            <div class="trust-item"><i class="fa-solid fa-circle-check"></i> Verified Sellers</div>
            <div class="trust-item"><i class="fa-solid fa-bolt"></i> Instant Chat</div>
          </div>
        </div>

        <div class="hero-card-banner">
          <span class="hero-banner-tag">DEALNEST BOOST</span>
          <h3 class="hero-banner-heading">Sell 10x Faster with Featured Spotlights</h3>
          <p class="hero-banner-text">Boost your ad visibility to thousands of active buyers in Belagavi & across Karnataka.</p>
          <a href="#monetization" class="btn-primary" style="display:inline-block; font-size:0.85rem; padding:0.6rem 1.25rem;">Explore Premium Plans</a>
        </div>
      </div>
    </section>

    <!-- Categories Grid Section -->
    <section class="dn-container" style="padding-top: 1.5rem;">
      <div class="section-header">
        <div class="section-title-group">
          <i class="fa-solid fa-grid-2 section-icon"></i>
          <h2 class="section-title">Explore Categories</h2>
        </div>
        <a href="#search" class="section-link">View All <i class="fa-solid fa-chevron-right"></i></a>
      </div>

      <div class="categories-grid">
        ${store.categories.map(cat => `
          <div class="category-card" onclick="navigateTo('#search?category=${cat.id}')">
            <div class="cat-icon-box" style="background-color: ${cat.bgColor}; color: ${cat.color};">
              <i class="fa-solid ${cat.icon}"></i>
            </div>
            <span class="cat-name">${cat.name}</span>
            <span class="cat-count">${cat.count.toLocaleString()} Ads</span>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Featured Listings Section -->
    <section class="dn-container">
      <div class="section-header">
        <div class="section-title-group">
          <i class="fa-solid fa-crown text-amber section-icon"></i>
          <h2 class="section-title">Featured Listings</h2>
        </div>
        <a href="#search?featured=true" class="section-link">See All Featured <i class="fa-solid fa-chevron-right"></i></a>
      </div>
      <div class="listings-grid">
        ${featured.map(item => renderListingCardHTML(item)).join('')}
      </div>
    </section>

    <!-- Nearby Listings Section -->
    <section class="dn-container">
      <div class="section-header">
        <div class="section-title-group">
          <i class="fa-solid fa-location-dot section-icon text-teal"></i>
          <h2 class="section-title">Nearby in ${store.currentLocation.city}</h2>
        </div>
        <a href="#search?city=${encodeURIComponent(store.currentLocation.city)}" class="section-link">Explore Nearby <i class="fa-solid fa-chevron-right"></i></a>
      </div>
      <div class="listings-grid">
        ${nearby.map(item => renderListingCardHTML(item)).join('')}
      </div>
    </section>

    <!-- Latest Listings Section -->
    <section class="dn-container">
      <div class="section-header">
        <div class="section-title-group">
          <i class="fa-solid fa-sparkles section-icon"></i>
          <h2 class="section-title">Fresh Recommendations</h2>
        </div>
      </div>
      <div class="listings-grid">
        ${latest.map(item => renderListingCardHTML(item)).join('')}
      </div>
    </section>

    <!-- Recently Viewed (If any) -->
    ${recListings.length > 0 ? `
      <section class="dn-container">
        <div class="section-header">
          <div class="section-title-group">
            <i class="fa-solid fa-clock-rotate-left section-icon"></i>
            <h2 class="section-title">Recently Viewed</h2>
          </div>
        </div>
        <div class="listings-grid">
          ${recListings.map(item => renderListingCardHTML(item)).join('')}
        </div>
      </section>
    ` : ''}
  `;

  // Attach search listener
  const heroInput = document.getElementById("heroSearchInput");
  const heroBtn = document.getElementById("heroSearchBtn");
  if (heroBtn && heroInput) {
    const doSearch = () => {
      const q = heroInput.value.trim();
      if (q) navigateTo(`#search?q=${encodeURIComponent(q)}`);
    };
    heroBtn.addEventListener("click", doSearch);
    heroInput.addEventListener("keypress", e => { if (e.key === "Enter") doSearch(); });
  }
}

/* Helper to render Product Listing Card HTML */
function renderListingCardHTML(item) {
  const isFav = store.isFavorite(item.id);
  const formattedPrice = "₹ " + Number(item.price).toLocaleString("en-IN");

  return `
    <div class="listing-card" onclick="handleCardClick('${item.id}', event)">
      <div class="card-img-wrapper">
        <img src="${item.images[0]}" alt="${item.title}" class="card-img" loading="lazy">
        ${item.isFeatured ? `<span class="badge-featured"><i class="fa-solid fa-bolt"></i> FEATURED</span>` : ''}
        <span class="badge-condition">${item.condition}</span>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="handleFavToggle('${item.id}', event)" title="Favorite">
          <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
        </button>
      </div>

      <div class="card-content">
        <div class="card-price-row">
          <span class="card-price">${formattedPrice}</span>
          ${item.isNegotiable ? `<span class="negotiable-tag">Negotiable</span>` : ''}
        </div>
        <h3 class="card-title">${item.title}</h3>
        <div class="card-footer">
          <span class="card-location">
            <i class="fa-solid fa-location-dot"></i> ${item.area}, ${item.city}
            ${item.seller && item.seller.isVerified ? `<i class="fa-solid fa-circle-check seller-verified-badge" title="Verified Seller"></i>` : ''}
          </span>
          <span class="card-time">${item.postedTimeAgo || 'Today'}</span>
        </div>
      </div>
    </div>
  `;
}

function handleCardClick(id, event) {
  if (event.target.closest('.fav-btn')) return;
  navigateTo(`#listing/${id}`);
}

function handleFavToggle(id, event) {
  event.stopPropagation();
  store.toggleFavorite(id);
  renderApp();
}

/* --- VIEW: PRODUCT DETAILS VIEW --- */
function renderListingDetailsView(container, listingId) {
  const item = store.listings.find(l => l.id === listingId) || (store.user && store.user.myListings && store.user.myListings.find(l => l.id === listingId));
  if (!item) {
    container.innerHTML = `<div class="dn-container" style="padding:4rem; text-align:center;"><h2>Listing Not Found</h2><a href="#home" class="btn-primary" style="display:inline-block; margin-top:1rem;">Back to Home</a></div>`;
    return;
  }

  store.addRecentlyViewed(item.id);
  const isFav = store.isFavorite(item.id);
  const formattedPrice = "₹ " + Number(item.price).toLocaleString("en-IN");
  const seller = item.seller || { name: "Seller", rating: 4.8, phone: "+91 98450 12345", isVerified: true, joinedDate: "Jan 2024" };

  container.innerHTML = `
    <div class="dn-container product-details-container">
      
      <!-- Breadcrumb -->
      <div class="breadcrumb-bar">
        <a href="#home">Home</a> <i class="fa-solid fa-chevron-right"></i>
        <a href="#search?category=${item.category}">${item.category.toUpperCase()}</a> <i class="fa-solid fa-chevron-right"></i>
        <span>${item.subcategory || 'Details'}</span>
      </div>

      <div class="product-layout">
        
        <!-- Left Column: Gallery & Product Meta -->
        <div class="product-main-col">
          
          <!-- Image Gallery -->
          <div class="gallery-section">
            <div class="main-image-box">
              <img id="mainDetailImg" src="${item.images[0]}" alt="${item.title}">
              <button class="fav-btn ${isFav ? 'active' : ''}" style="top:16px; right:16px; width:44px; height:44px;" onclick="handleFavToggle('${item.id}', event)">
                <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
              </button>
            </div>
            ${item.images.length > 1 ? `
              <div class="gallery-thumbs">
                ${item.images.map((img, i) => `
                  <div class="thumb-item ${i === 0 ? 'active' : ''}" onclick="switchDetailThumb('${img}', this)">
                    <img src="${img}" alt="Thumbnail ${i+1}">
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Product Details Card -->
          <div class="details-box">
            <h1 class="details-title">${item.title}</h1>
            
            <div class="details-price-row">
              <span class="details-price">${formattedPrice}</span>
              ${item.isNegotiable ? `<span class="negotiable-tag" style="font-size:0.85rem; padding:0.3rem 0.75rem;">Price Negotiable</span>` : ''}
              <span class="badge-condition" style="position:static; font-size:0.85rem;">${item.condition}</span>
            </div>

            <!-- Specs Table -->
            <div class="specs-table">
              <div class="spec-item"><span class="spec-key">Category</span><span class="spec-val">${item.category.toUpperCase()}</span></div>
              <div class="spec-item"><span class="spec-key">Location</span><span class="spec-val">${item.area}, ${item.city}</span></div>
              <div class="spec-item"><span class="spec-key">Brand / Make</span><span class="spec-val">${item.brand || 'N/A'}</span></div>
              <div class="spec-item"><span class="spec-key">Posted Date</span><span class="spec-val">${item.postedTimeAgo || 'Today'}</span></div>
              ${item.specs ? Object.entries(item.specs).map(([k, v]) => `
                <div class="spec-item"><span class="spec-key">${k}</span><span class="spec-val">${v}</span></div>
              `).join('') : ''}
            </div>

            <!-- Description Text -->
            <div class="description-box">
              <h3>Description</h3>
              <p class="description-text">${item.description}</p>
            </div>
          </div>

        </div>

        <!-- Right Column: FREE CALL SELLER & Seller Card -->
        <div class="product-side-col">
          
          <div class="seller-sidebar-card">
            <div class="seller-profile-row">
              <img src="${seller.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}" alt="${seller.name}" class="seller-avatar-lg">
              <div>
                <h3 class="seller-name">${seller.name} ${seller.isVerified ? `<i class="fa-solid fa-circle-check seller-verified-badge" title="Verified Seller"></i>` : ''}</h3>
                <div class="seller-rating"><i class="fa-solid fa-star"></i> ${seller.rating || 4.9} (${seller.reviewCount || 12} reviews)</div>
                <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">Member since ${seller.joinedDate}</div>
              </div>
            </div>

            <!-- Seller CTAs -->
            <div class="seller-cta-group">
              
              <!-- FREE CALL SELLER BUTTON -->
              <button class="btn-call-seller" onclick="triggerCallSeller('${seller.phone}', '${seller.name}')">
                <i class="fa-solid fa-phone-flip"></i>
                <span>Call Seller</span>
                <span class="free-tag-badge">FREE</span>
              </button>

              <!-- CHAT WITH SELLER BUTTON -->
              <button class="btn-chat-seller" onclick="triggerStartChat('${item.id}')">
                <i class="fa-solid fa-comments"></i>
                <span>Chat with Seller</span>
              </button>

              <!-- WHATSAPP SELLER BUTTON -->
              <button class="btn-whatsapp-seller" onclick="triggerWhatsAppSeller('${seller.whatsapp || seller.phone}', '${item.title}')">
                <i class="fa-brands fa-whatsapp" style="font-size:1.2rem;"></i>
                <span>WhatsApp Seller</span>
              </button>

            </div>

            <!-- Safety Box -->
            <div class="safety-card">
              <h4><i class="fa-solid fa-shield-halved"></i> Safety Guidance</h4>
              <p>Meet seller in person in public places like ${item.area}. Never send advance UPI payments or scan QR codes before inspecting the item!</p>
            </div>

            <button onclick="openReportModal('${item.id}')" style="font-size:0.82rem; color:var(--coral-red); text-align:center; font-weight:700;">
              <i class="fa-solid fa-flag"></i> Report Suspicious Ad
            </button>
          </div>

        </div>

      </div>
    </div>
  `;
}

function switchDetailThumb(src, el) {
  document.getElementById("mainDetailImg").src = src;
  document.querySelectorAll(".thumb-item").forEach(t => t.classList.remove("active"));
  el.classList.add("active");
}

/* FREE Seller Call Handler */
function triggerCallSeller(phone, sellerName) {
  openModal(`
    <div style="text-align:center; padding:1rem;">
      <div style="width:60px; height:60px; border-radius:50%; background:#D1FAE5; color:#059669; display:flex; align-items:center; justify-content:center; font-size:1.75rem; margin:0 auto 1rem;">
        <i class="fa-solid fa-phone-volume"></i>
      </div>
      <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.35rem; margin-bottom:0.3rem;">Call ${sellerName}</h2>
      <p style="color:var(--text-muted); font-size:0.88rem; margin-bottom:1.25rem;">DealNest Direct Phone Connect (100% Free)</p>
      
      <div style="background:var(--bg-surface); padding:1rem; border-radius:var(--radius-lg); font-family:'Outfit'; font-size:1.5rem; font-weight:800; color:var(--brand-blue); letter-spacing:1px; margin-bottom:1.25rem;">
        ${phone}
      </div>

      <a href="tel:${phone.replace(/\s+/g, '')}" class="btn-call-seller" style="display:flex; text-decoration:none; margin-bottom:0.75rem;">
        <i class="fa-solid fa-phone"></i> Open Dialer Now
      </a>
      <button class="btn-secondary" style="width:100%;" onclick="closeModal()">Close</button>
    </div>
  `);
}

function triggerStartChat(listingId) {
  if (!store.isLoggedIn()) {
    openAuthRequiredModal("Chat with Sellers", "Please log in to chat with sellers on DealNest.");
    return;
  }

  let chat = store.chats.find(c => c.listingId === listingId && (c.buyerId === store.user.id || !c.buyerId));
  if (!chat) {
    const item = store.listings.find(l => l.id === listingId);
    chat = {
      id: "chat-" + Date.now(),
      listingId: item.id,
      listingTitle: item.title,
      listingPrice: item.price,
      listingImage: item.images[0],
      buyerId: store.user.id,
      sellerId: item.seller.id,
      sellerName: item.seller.name,
      sellerAvatar: item.seller.avatar,
      sellerPhone: item.seller.phone,
      unreadCount: 0,
      lastUpdated: new Date().toISOString(),
      messages: []
    };
    store.chats.unshift(chat);
    store.save("dn_chats", store.chats);
  }
  navigateTo(`#chat/${chat.id}`);
}

function triggerWhatsAppSeller(phone, title) {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  const text = encodeURIComponent(`Hi, I saw your ad for "${title}" on DealNest. Is it still available?`);
  window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
}

/* --- VIEW: SEARCH & FILTER VIEW --- */
function renderSearchView(container, queryParams) {
  const q = (queryParams.q || "").toLowerCase();
  const cat = queryParams.category || "";
  const city = queryParams.city || store.currentLocation.city;
  const isFeaturedOnly = queryParams.featured === "true";

  let filtered = store.listings.filter(item => {
    if (q && !item.title.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) return false;
    if (cat && item.category !== cat) return false;
    if (city && item.city !== city) return false;
    if (isFeaturedOnly && !item.isFeatured) return false;
    return true;
  });

  container.innerHTML = `
    <div class="dn-container" style="padding: 2rem 0;">
      
      <div class="section-header" style="margin-top:0;">
        <div>
          <h1 class="section-title">Search Marketplace</h1>
          <p style="font-size:0.88rem; color:var(--text-muted);">Showing ${filtered.length} listings in ${city}</p>
        </div>
      </div>

      <div class="listings-grid">
        ${filtered.length > 0 
          ? filtered.map(item => renderListingCardHTML(item)).join('') 
          : `<div style="grid-column: 1/-1; padding: 4rem; text-align: center;">
              <i class="fa-solid fa-magnifying-glass-slash" style="font-size:3rem; color:var(--text-muted); margin-bottom:1rem;"></i>
              <h3>No listings match your search</h3>
              <p style="color:var(--text-muted); margin-bottom:1.5rem;">Try clearing your search terms or picking another city.</p>
              <a href="#search" class="btn-primary">View All Listings</a>
            </div>`
        }
      </div>

    </div>
  `;
}

/* --- VIEW: POST YOUR AD VIEW --- */
function renderPostAdView(container) {
  container.innerHTML = `
    <div class="dn-container">
      <div class="post-ad-container">
        
        <div class="form-header">
          <h1 style="font-family:'Outfit'; font-weight:800; font-size:1.75rem;">Post Your Ad on DealNest</h1>
          <p style="color:var(--text-muted); font-size:0.9rem;">Reach thousands of local buyers as <strong>${store.user.name}</strong>.</p>
        </div>

        <form id="postAdForm" onsubmit="handleAdFormSubmit(event)">
          
          <!-- Image Upload Dropzone -->
          <div class="form-group">
            <label class="form-label">Upload Photos (Max 5)</label>
            <div class="image-upload-zone" onclick="triggerFileInput()">
              <i class="fa-solid fa-cloud-arrow-up upload-icon"></i>
              <h4 style="font-weight:700;">Drag & drop photos or Click to Upload</h4>
              <p style="font-size:0.8rem; color:var(--text-muted);">PNG, JPG or WEBP (Up to 5MB each)</p>
            </div>
            <input type="file" id="adFileInput" multiple accept="image/*" class="hidden" onchange="handleAdFilesSelected(this)">
            <div class="preview-grid" id="adPreviewGrid"></div>
          </div>

          <!-- Ad Title -->
          <div class="form-group">
            <label class="form-label">Ad Title *</label>
            <input type="text" id="adTitle" class="form-control" placeholder="e.g. Apple iPhone 13 128GB Starlight White (With Bill & Box)" required>
          </div>

          <!-- Category & Subcategory -->
          <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
            <div>
              <label class="form-label">Category *</label>
              <select id="adCategory" class="form-control" required onchange="populateSubcategories(this.value)">
                <option value="">Select Category</option>
                ${store.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">Subcategory</label>
              <select id="adSubcategory" class="form-control">
                <option value="">Select Subcategory</option>
              </select>
            </div>
          </div>

          <!-- Price & Negotiable -->
          <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
            <div>
              <label class="form-label">Price (₹ INR) *</label>
              <input type="number" id="adPrice" class="form-control" placeholder="e.g. 42500" required>
            </div>
            <div style="display:flex; flex-direction:column; justify-content:center;">
              <label class="form-label">Negotiable?</label>
              <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; font-weight:600;">
                <input type="checkbox" id="adNegotiable" style="width:18px; height:18px;"> Price is Negotiable
              </label>
            </div>
          </div>

          <!-- Condition & Brand -->
          <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
            <div>
              <label class="form-label">Item Condition *</label>
              <select id="adCondition" class="form-control" required>
                <option value="Brand New">Brand New</option>
                <option value="Like New" selected>Like New</option>
                <option value="Used - Good">Used - Good</option>
                <option value="Used - Fair">Used - Fair</option>
              </select>
            </div>
            <div>
              <label class="form-label">Brand / Make</label>
              <input type="text" id="adBrand" class="form-control" placeholder="e.g. Apple, Royal Enfield, Samsung">
            </div>
          </div>

          <!-- Location -->
          <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
            <div>
              <label class="form-label">City *</label>
              <select id="adCity" class="form-control" required>
                ${DEALNEST_LOCATIONS.map(l => `<option value="${l.city}" ${l.city === store.currentLocation.city ? 'selected' : ''}>${l.city}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">Local Area *</label>
              <input type="text" id="adArea" class="form-control" placeholder="e.g. Tilakwadi, Shahapur" required>
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Description *</label>
            <textarea id="adDescription" class="form-control" rows="4" placeholder="Mention key details like age, condition, bill status, reason for selling..." required></textarea>
          </div>

          <!-- Contact Phone -->
          <div class="form-group">
            <label class="form-label">Contact Phone Number * (Free Calling Enabled)</label>
            <input type="text" id="adPhone" class="form-control" value="${store.user.phone}" required>
          </div>

          <!-- Form Actions -->
          <div class="form-actions-row">
            <button type="button" class="btn-secondary" onclick="saveAdDraft()">Save Draft</button>
            <button type="submit" class="btn-primary">Publish Ad Now</button>
          </div>

        </form>
      </div>
    </div>
  `;
}

let uploadedImages = ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80"];

function triggerFileInput() {
  document.getElementById("adFileInput").click();
}

function handleAdFilesSelected(input) {
  if (input.files && input.files[0]) {
    uploadedImages = [];
    Array.from(input.files).forEach(file => {
      uploadedImages.push(URL.createObjectURL(file));
    });
    renderUploadPreviews();
  }
}

function renderUploadPreviews() {
  const grid = document.getElementById("adPreviewGrid");
  if (!grid) return;
  grid.innerHTML = uploadedImages.map((src, idx) => `
    <div class="preview-thumb">
      <img src="${src}">
      <button type="button" class="remove-thumb-btn" onclick="uploadedImages.splice(${idx},1); renderUploadPreviews();"><i class="fa-solid fa-xmark"></i></button>
    </div>
  `).join('');
}

function populateSubcategories(catId) {
  const catObj = store.categories.find(c => c.id === catId);
  const subSelect = document.getElementById("adSubcategory");
  if (!subSelect) return;
  if (!catObj) {
    subSelect.innerHTML = `<option value="">Select Subcategory</option>`;
    return;
  }
  subSelect.innerHTML = catObj.subcategories.map(sub => `<option value="${sub}">${sub}</option>`).join('');
}

function handleAdFormSubmit(e) {
  e.preventDefault();
  const newAd = {
    id: "dn-user-" + Date.now(),
    title: document.getElementById("adTitle").value,
    category: document.getElementById("adCategory").value,
    subcategory: document.getElementById("adSubcategory").value,
    price: Number(document.getElementById("adPrice").value),
    isNegotiable: document.getElementById("adNegotiable").checked,
    condition: document.getElementById("adCondition").value,
    brand: document.getElementById("adBrand").value,
    city: document.getElementById("adCity").value,
    state: "Karnataka",
    area: document.getElementById("adArea").value,
    description: document.getElementById("adDescription").value,
    images: uploadedImages.length > 0 ? uploadedImages : ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80"],
    postedDate: new Date().toISOString(),
    postedTimeAgo: "Just now",
    viewsCount: 1,
    isFeatured: false,
    seller: {
      id: store.user.id,
      name: store.user.name,
      avatar: store.user.avatar,
      rating: 5.0,
      phone: document.getElementById("adPhone").value,
      isVerified: true,
      joinedDate: store.user.joinedDate || "Just now"
    }
  };

  store.addListing(newAd);
  if (window.confetti) {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }
  navigateTo(`#listing/${newAd.id}`);
}

function saveAdDraft() {
  store.showToast("Ad saved to your local drafts!", "info");
}

/* --- VIEW: USER PROFILE VIEW --- */
function renderProfileView(container, subTab) {
  const myListings = (store.user && store.user.myListings) ? store.user.myListings : [];
  const favIds = (store.user && store.user.favorites) ? store.user.favorites : [];
  const favListings = store.listings.filter(l => favIds.includes(l.id));

  container.innerHTML = `
    <div class="dn-container" style="padding: 2rem 0;">
      
      <!-- Profile Header Box -->
      <div style="background-color:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-xl); padding:1.75rem; margin-bottom:1.5rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
        <div style="display:flex; align-items:center; gap:1.25rem;">
          <img src="${store.user.avatar}" style="width:72px; height:72px; border-radius:50%; object-fit:cover;">
          <div>
            <h1 style="font-family:'Outfit'; font-size:1.5rem; font-weight:800;">${store.user.name}</h1>
            <p style="color:var(--text-muted); font-size:0.88rem;">${store.user.phone} • ${store.user.city}</p>
            <span class="verification-tag verified" style="font-size:0.78rem; margin-top:4px;"><i class="fa-solid fa-circle-check"></i> Account Verified</span>
          </div>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <a href="#post-ad" class="btn-primary">+ Post New Ad</a>
          <button class="btn-secondary" style="color:var(--coral-red);" onclick="store.logoutUser()"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="admin-tabs">
        <button class="admin-tab-btn ${subTab === 'my-listings' ? 'active' : ''}" onclick="navigateTo('#profile/my-listings')">My Listings (${myListings.length})</button>
        <button class="admin-tab-btn ${subTab === 'favorites' ? 'active' : ''}" onclick="navigateTo('#profile/favorites')">Favorites (${favListings.length})</button>
        <button class="admin-tab-btn ${subTab === 'saved-searches' ? 'active' : ''}" onclick="navigateTo('#profile/saved-searches')">Saved Searches</button>
      </div>

      <!-- Tab Contents -->
      ${subTab === 'my-listings' ? `
        <div class="listings-grid">
          ${myListings.length > 0 ? myListings.map(item => `
            <div class="listing-card">
              <div class="card-img-wrapper">
                <img src="${item.images[0]}" class="card-img">
                <span class="badge-condition">${(item.status || 'active').toUpperCase()}</span>
              </div>
              <div class="card-content">
                <h3 class="card-title">${item.title}</h3>
                <span class="card-price">₹ ${Number(item.price).toLocaleString('en-IN')}</span>
                <div style="display:flex; gap:0.5rem; margin-top:1rem;">
                  <button class="btn-secondary" style="flex:1; font-size:0.8rem; padding:0.4rem;" onclick="store.updateListingStatus('${item.id}', '${item.status === 'active' ? 'sold' : 'active'}'); renderApp();">
                    ${item.status === 'active' ? 'Mark SOLD' : 'Reactivate'}
                  </button>
                  <button class="btn-secondary" style="color:var(--coral-red); font-size:0.8rem; padding:0.4rem;" onclick="store.deleteListing('${item.id}'); renderApp();">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          `).join('') : `
            <div style="grid-column:1/-1; padding:3rem; text-align:center; color:var(--text-muted);">
              <i class="fa-solid fa-box-open" style="font-size:2.5rem; margin-bottom:0.75rem;"></i>
              <h3>No Listings Yet</h3>
              <p style="margin-bottom:1rem;">You have not posted any classified ads yet.</p>
              <a href="#post-ad" class="btn-primary">+ Post Your First Ad</a>
            </div>
          `}
        </div>
      ` : subTab === 'favorites' ? `
        <div class="listings-grid">
          ${favListings.length > 0 ? favListings.map(item => renderListingCardHTML(item)).join('') : `
            <div style="grid-column:1/-1; padding:3rem; text-align:center; color:var(--text-muted);">
              <i class="fa-regular fa-heart" style="font-size:2.5rem; margin-bottom:0.75rem;"></i>
              <h3>No Saved Favorites</h3>
              <p>Tap the heart icon on any listing card to save items here.</p>
            </div>
          `}
        </div>
      ` : `
        <div style="background:var(--bg-card); padding:1.5rem; border-radius:var(--radius-xl); border:1px solid var(--border-light);">
          <h3>Saved Search Alerts</h3>
          <p style="color:var(--text-muted);">Get instant notifications when new ads matching your criteria are posted.</p>
        </div>
      `}

    </div>
  `;
}

/* --- VIEW: CHAT VIEW --- */
function renderChatView(container, activeChatId) {
  const userChats = store.chats.filter(c => c.buyerId === store.user.id || c.sellerId === store.user.id || true);
  const activeChat = userChats.find(c => c.id === activeChatId) || userChats[0];

  container.innerHTML = `
    <div class="dn-container">
      <div class="chat-page-container ${activeChat ? 'viewing-chat' : ''}">
        
        <!-- Left Sidebar Inbox -->
        <div class="chat-inbox-sidebar">
          <div class="inbox-header">Messages (${userChats.length})</div>
          ${userChats.map(c => `
            <div class="chat-thread-item ${activeChat && activeChat.id === c.id ? 'active' : ''}" onclick="navigateTo('#chat/${c.id}')">
              <img src="${c.sellerAvatar}" class="thread-avatar">
              <div class="thread-info">
                <div class="thread-name">${c.sellerName}</div>
                <div class="thread-snippet">${c.messages.length > 0 ? c.messages[c.messages.length-1].text : 'No messages'}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Right Main Chat Window -->
        <div class="chat-window">
          ${activeChat ? `
            <div class="chat-pinned-product">
              <div class="pinned-product-left">
                <img src="${activeChat.listingImage}" class="pinned-img">
                <div>
                  <div class="pinned-title">${activeChat.listingTitle}</div>
                  <div class="pinned-price">₹ ${Number(activeChat.listingPrice).toLocaleString('en-IN')}</div>
                </div>
              </div>
              <a href="#listing/${activeChat.listingId}" class="btn-secondary" style="font-size:0.8rem; padding:0.4rem 0.75rem;">View Item</a>
            </div>

            <div class="messages-stream" id="messagesStream">
              ${activeChat.messages.map(m => `
                <div class="msg-bubble ${m.senderId === store.user.id ? 'outgoing' : 'incoming'}">
                  <div>${m.text}</div>
                  <div class="msg-time">${m.timestamp}</div>
                </div>
              `).join('')}
            </div>

            <div class="chat-input-bar">
              <input type="text" id="chatInput" placeholder="Type a message..." onkeypress="if(event.key==='Enter') sendChatMessage('${activeChat.id}')">
              <button class="chat-send-btn" onclick="sendChatMessage('${activeChat.id}')"><i class="fa-solid fa-paper-plane"></i></button>
            </div>
          ` : `
            <div style="display:flex; align-items:center; justify-content:center; height:100%; color:var(--text-muted);">
              Select a conversation to start chatting
            </div>
          `}
        </div>

      </div>
    </div>
  `;

  const stream = document.getElementById("messagesStream");
  if (stream) stream.scrollTop = stream.scrollHeight;
}

function sendChatMessage(chatId) {
  const input = document.getElementById("chatInput");
  if (!input || !input.value.trim()) return;
  store.sendMessage(chatId, input.value.trim());
  input.value = "";
  renderApp();
}

/* --- VIEW: MONETIZATION & BOOST VIEW --- */
function renderMonetizationView(container) {
  container.innerHTML = `
    <div class="dn-container" style="padding:2.5rem 0;">
      <div style="text-align:center; max-width:600px; margin:0 auto 2.5rem;">
        <span class="hero-banner-tag" style="margin-bottom:0.5rem;">DEALNEST FREEMIUM MODEL</span>
        <h1 style="font-family:'Outfit'; font-weight:800; font-size:2.25rem;">Boost Your Ads & Sell Faster</h1>
        <p style="color:var(--text-muted);">Normal seller calls, chatting, searching & posting are ALWAYS 100% FREE on DealNest. Optional Boost packages offer 10x visibility!</p>
      </div>

      <div class="listings-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
        
        <div class="details-box" style="margin:0; text-align:center;">
          <h3>Free Listing</h3>
          <div style="font-size:2rem; font-family:'Outfit'; font-weight:800; margin:1rem 0;">₹ 0</div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem;">Normal Marketplace Search</p>
          <ul style="list-style:none; text-align:left; font-size:0.9rem; line-height:2; margin-bottom:1.5rem;">
            <li><i class="fa-solid fa-check text-teal"></i> 100% Free Seller Calling</li>
            <li><i class="fa-solid fa-check text-teal"></i> Unlimited Chat Messages</li>
            <li><i class="fa-solid fa-check text-teal"></i> Active for 30 Days</li>
          </ul>
          <button class="btn-secondary" style="width:100%;">Currently Active</button>
        </div>

        <div class="details-box" style="margin:0; text-align:center; border-color:var(--brand-blue); box-shadow:var(--shadow-lg);">
          <span class="badge-featured" style="position:static; display:inline-block; margin-bottom:0.5rem;">POPULAR</span>
          <h3>Featured Ad</h3>
          <div style="font-size:2rem; font-family:'Outfit'; font-weight:800; color:var(--brand-blue); margin:0.5rem 0;">₹ 199 <span style="font-size:0.9rem; font-weight:500;">/ 7 days</span></div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem;">3x More Buyer Inquiries</p>
          <ul style="list-style:none; text-align:left; font-size:0.9rem; line-height:2; margin-bottom:1.5rem;">
            <li><i class="fa-solid fa-check text-teal"></i> Gold Featured Badge</li>
            <li><i class="fa-solid fa-check text-teal"></i> Top of Category Search</li>
            <li><i class="fa-solid fa-check text-teal"></i> 100% Free Seller Calling</li>
          </ul>
          <button class="btn-primary" style="width:100%;" onclick="openCheckoutModal('Featured Ad', 199)">Boost Now</button>
        </div>

        <div class="details-box" style="margin:0; text-align:center;">
          <h3>Spotlight Pass</h3>
          <div style="font-size:2rem; font-family:'Outfit'; font-weight:800; color:var(--amber-gold); margin:1rem 0;">₹ 499 <span style="font-size:0.9rem; font-weight:500;">/ 15 days</span></div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem;">10x Maximum Exposure</p>
          <ul style="list-style:none; text-align:left; font-size:0.9rem; line-height:2; margin-bottom:1.5rem;">
            <li><i class="fa-solid fa-check text-teal"></i> Frontpage Banner Placement</li>
            <li><i class="fa-solid fa-check text-teal"></i> Top Search Priority</li>
            <li><i class="fa-solid fa-check text-teal"></i> Instant Buyer Notifications</li>
          </ul>
          <button class="btn-primary" style="width:100%;" onclick="openCheckoutModal('Spotlight Pass', 499)">Get Spotlight</button>
        </div>

      </div>
    </div>
  `;
}

function openCheckoutModal(planName, price) {
  openModal(`
    <div style="padding:1rem;">
      <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.35rem; margin-bottom:0.5rem;">Checkout: ${planName}</h2>
      <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1.25rem;">Total Amount Payable: <strong style="color:var(--brand-blue);">₹ ${price}</strong></p>
      
      <div class="form-group">
        <label class="form-label">Select Payment Method (India UPI / Cards)</label>
        <div style="display:flex; flex-direction:column; gap:0.5rem;">
          <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border:1px solid var(--border-light); border-radius:var(--radius-md); cursor:pointer;">
            <input type="radio" name="payMethod" checked> <i class="fa-solid fa-mobile-screen text-teal"></i> Google Pay / PhonePe / Paytm UPI
          </label>
          <label style="display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border:1px solid var(--border-light); border-radius:var(--radius-md); cursor:pointer;">
            <input type="radio" name="payMethod"> <i class="fa-solid fa-credit-card text-amber"></i> Credit / Debit Card (Visa / MasterCard / RuPay)
          </label>
        </div>
      </div>

      <button class="btn-primary" style="width:100%; margin-top:1rem;" onclick="processDemoPayment('${planName}')">
        Pay ₹ ${price} & Activate Boost
      </button>
    </div>
  `);
}

function processDemoPayment(planName) {
  store.showToast(`${planName} activated successfully!`, "success");
  if (window.confetti) confetti({ particleCount: 80, spread: 60 });
  closeModal();
}

/* --- VIEW: ADMIN DASHBOARD VIEW --- */
function renderAdminView(container) {
  container.innerHTML = `
    <div class="dn-container admin-container">
      <div class="section-header" style="margin-top:0;">
        <div>
          <h1 class="section-title"><i class="fa-solid fa-shield-halved text-amber"></i> DealNest Admin Dashboard</h1>
          <p style="font-size:0.88rem; color:var(--text-muted);">Platform Moderation, Analytics & Revenue</p>
        </div>
      </div>

      <!-- Key Stats Grid -->
      <div class="admin-stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background:#EFF6FF; color:#2563EB;"><i class="fa-solid fa-users"></i></div>
          <div><div class="stat-number">${store.usersDb.length}</div><div class="stat-label">Registered Users</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#CCFBF1; color:#0D9488;"><i class="fa-solid fa-boxes-stacked"></i></div>
          <div><div class="stat-number">${store.listings.length}</div><div class="stat-label">Total Listings</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#FEF3C7; color:#D97706;"><i class="fa-solid fa-clock-rotate-left"></i></div>
          <div><div class="stat-number">3</div><div class="stat-label">Pending Approval</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#D1FAE5; color:#10B981;"><i class="fa-solid fa-indian-rupee-sign"></i></div>
          <div><div class="stat-number">₹ 48,200</div><div class="stat-label">Boost Revenue</div></div>
        </div>
      </div>

      <!-- Admin Actions Table -->
      <div style="background-color:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-xl); padding:1.5rem;">
        <h3 style="font-family:'Outfit'; margin-bottom:1rem;">Active Listings Moderation Queue</h3>
        <table style="width:100%; border-collapse:collapse; font-size:0.9rem;">
          <thead>
            <tr style="border-bottom:1px solid var(--border-light); text-align:left; color:var(--text-muted);">
              <th style="padding:0.75rem;">Listing Title</th>
              <th style="padding:0.75rem;">Price</th>
              <th style="padding:0.75rem;">Seller</th>
              <th style="padding:0.75rem;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${store.listings.slice(0,5).map(l => `
              <tr style="border-bottom:1px solid var(--border-light);">
                <td style="padding:0.75rem; font-weight:700;">${l.title}</td>
                <td style="padding:0.75rem;">₹ ${Number(l.price).toLocaleString('en-IN')}</td>
                <td style="padding:0.75rem;">${l.seller ? l.seller.name : 'User'}</td>
                <td style="padding:0.75rem;">
                  <button style="color:var(--emerald-green); font-weight:700; margin-right:0.75rem;" onclick="store.showToast('Listing approved', 'success')">Approve</button>
                  <button style="color:var(--coral-red); font-weight:700;" onclick="store.deleteListing('${l.id}'); renderApp();">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

    </div>
  `;
}

/* --- VIEW: SAFETY & TRUST CENTER VIEW --- */
function renderSafetyView(container) {
  container.innerHTML = `
    <div class="dn-container" style="padding:2.5rem 0; max-width:800px;">
      <h1 style="font-family:'Outfit'; font-weight:800; font-size:2rem; margin-bottom:1rem;"><i class="fa-solid fa-shield-cat text-teal"></i> DealNest Safety & Trust Guidelines</h1>
      <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:1.75rem;">Your safety is our top priority. Follow these 5 golden rules for safe trading in India.</p>

      <div class="details-box" style="margin:0 0 1rem 0;">
        <h4>1. Always Meet in Person in Public Places</h4>
        <p style="color:var(--text-secondary); font-size:0.9rem; margin-top:0.3rem;">Inspect the product thoroughly before making any payment. Preferred spots: Metro stations, shopping centers, or popular cafes.</p>
      </div>

      <div class="details-box" style="margin:0 0 1rem 0;">
        <h4>2. Beware of Advance Payment Scams</h4>
        <p style="color:var(--text-secondary); font-size:0.9rem; margin-top:0.3rem;">Never transfer token amounts or delivery charges via UPI before seeing the physical item. Sellers asking for advance shipping fees are often fake.</p>
      </div>

      <div class="details-box" style="margin:0 0 1rem 0;">
        <h4>3. Use the FREE Call Seller Feature</h4>
        <p style="color:var(--text-secondary); font-size:0.9rem; margin-top:0.3rem;">DealNest provides 100% Free calling for buyers and sellers. Speaking directly on call helps verify genuine identity.</p>
      </div>
    </div>
  `;
}

// ==========================================================================
// 5. GLOBAL MODALS & EVENT HANDLERS
// ==========================================================================

function openModal(contentHTML) {
  const overlay = document.getElementById("modalOverlay");
  const box = document.getElementById("modalBox");
  if (!overlay || !box) return;
  box.innerHTML = `
    <button class="modal-close-btn" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
    ${contentHTML}
  `;
  overlay.classList.remove("hidden");
}

function closeModal() {
  const overlay = document.getElementById("modalOverlay");
  if (overlay) overlay.classList.add("hidden");
}

function openLocationModal() {
  openModal(`
    <div>
      <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.35rem; margin-bottom:1rem;">Select Your Location</h2>
      <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1rem;">Choose your city to discover local marketplace ads near you.</p>
      
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; margin-bottom:1.25rem;">
        ${DEALNEST_LOCATIONS.map(loc => `
          <button class="btn-secondary" style="justify-content:flex-start; text-align:left;" onclick="setStoreLocation('${loc.city}', '${loc.state}')">
            <i class="fa-solid fa-location-dot text-teal"></i> ${loc.city} (${loc.state})
          </button>
        `).join('')}
      </div>

      <button class="btn-primary" style="width:100%;" onclick="setStoreLocation('Belagavi', 'Karnataka')">
        <i class="fa-solid fa-crosshairs"></i> Detect Current Location (GPS)
      </button>
    </div>
  `);
}

function setStoreLocation(city, state) {
  store.currentLocation.city = city;
  store.currentLocation.state = state;
  store.save("dn_location", store.currentLocation);
  const display = document.getElementById("currentLocDisplay");
  if (display) display.textContent = `${city}, KA`;
  closeModal();
  renderApp();
}

function openReportModal(listingId) {
  openModal(`
    <div>
      <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.25rem; margin-bottom:0.75rem;">Report Suspicious Listing</h2>
      <div class="form-group">
        <label class="form-label">Reason for reporting</label>
        <select id="reportReason" class="form-control">
          <option>Fraud / Fake Ad</option>
          <option>Advance Payment Demand</option>
          <option>Item Already Sold</option>
          <option>Incorrect Category / Duplicate</option>
        </select>
      </div>
      <button class="btn-primary" style="width:100%;" onclick="submitReport()">Submit Report to Admin</button>
    </div>
  `);
}

function submitReport() {
  store.showToast("Report submitted. Our moderation team will investigate within 2 hours.", "success");
  closeModal();
}

function openNotificationsModal() {
  const notifs = store.notifications;
  openModal(`
    <div>
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1rem;">
        <h2 style="font-family:'Outfit'; font-weight:800; font-size:1.35rem;">Notifications (${notifs.length})</h2>
        <button class="btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="markAllNotifsRead()">Mark All Read</button>
      </div>

      <div style="display:flex; flex-direction:column; gap:0.75rem; max-height:60vh; overflow-y:auto;">
        ${notifs.map(n => `
          <div style="background:var(--bg-surface); padding:0.85rem; border-radius:var(--radius-lg); border-left:4px solid ${n.type==='chat'?'var(--brand-blue)':n.type==='price'?'var(--amber-gold)':'var(--nest-teal)'}; cursor:pointer;" onclick="closeModal(); navigateTo('${n.link}');">
            <div style="font-weight:700; font-size:0.9rem; margin-bottom:0.2rem;">${n.title} ${n.isUnread ? '<span style="background:var(--coral-red); color:white; font-size:0.6rem; padding:1px 5px; border-radius:10px;">NEW</span>' : ''}</div>
            <div style="font-size:0.82rem; color:var(--text-secondary); margin-bottom:0.35rem;">${n.body}</div>
            <div style="font-size:0.72rem; color:var(--text-muted);">${n.time}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `);

  notifs.forEach(n => n.isUnread = false);
  store.save("dn_notifications", notifs);
  store.updateBadges();
}

function markAllNotifsRead() {
  store.notifications.forEach(n => n.isUnread = false);
  store.save("dn_notifications", store.notifications);
  store.updateBadges();
  closeModal();
  store.showToast("All notifications marked as read", "success");
}

// ==========================================================================
// 6. INITIALIZATION & EVENT LISTENERS
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Theme Toggle Listener
  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      store.theme = store.theme === "dark" ? "light" : "dark";
      store.save("dn_theme", store.theme);
      renderApp();
    });
  }

  // Location Selector Listener
  const locBtn = document.getElementById("locSelectorBtn");
  if (locBtn) locBtn.addEventListener("click", openLocationModal);

  // Admin Toggle
  const adminBtn = document.getElementById("adminToggleBtn");
  if (adminBtn) adminBtn.addEventListener("click", () => navigateTo("#admin"));

  // Notifications Bell Listener
  const notifBtn = document.getElementById("notificationsBtn");
  if (notifBtn) notifBtn.addEventListener("click", openNotificationsModal);

  // Favorites Quick Link Listener
  const favNavBtn = document.getElementById("navFavoritesBtn");
  if (favNavBtn) {
    favNavBtn.addEventListener("click", () => {
      if (!store.isLoggedIn()) {
        openAuthRequiredModal("Saved Favorites", "Please log in to view your saved favorites.");
      } else {
        navigateTo("#profile/favorites");
      }
    });
  }

  // Messages Quick Link Listener
  const msgNavBtn = document.getElementById("navMessagesBtn");
  if (msgNavBtn) {
    msgNavBtn.addEventListener("click", () => {
      if (!store.isLoggedIn()) {
        openAuthRequiredModal("Messages", "Please log in to view your messages.");
      } else {
        navigateTo("#chat");
      }
    });
  }

  // Header Search Input & Autocomplete Listeners
  const navInput = document.getElementById("navSearchInput");
  const navSubmit = document.getElementById("navSearchSubmit");
  const navClear = document.getElementById("navSearchClear");
  const suggestBox = document.getElementById("searchSuggestions");
  const suggestList = document.getElementById("suggestList");

  if (navInput) {
    const doNavSearch = () => {
      const q = navInput.value.trim();
      if (q) {
        if (suggestBox) suggestBox.classList.add("hidden");
        navigateTo(`#search?q=${encodeURIComponent(q)}`);
      }
    };

    if (navSubmit) navSubmit.addEventListener("click", doNavSearch);

    navInput.addEventListener("keypress", e => {
      if (e.key === "Enter") doNavSearch();
    });

    navInput.addEventListener("focus", () => {
      if (suggestBox) suggestBox.classList.remove("hidden");
    });

    navInput.addEventListener("input", () => {
      const val = navInput.value.trim();
      if (navClear) {
        if (val.length > 0) navClear.classList.remove("hidden");
        else navClear.classList.add("hidden");
      }

      if (suggestList && val.length > 0) {
        const matches = store.listings.filter(l => l.title.toLowerCase().includes(val.toLowerCase())).slice(0, 4);
        if (matches.length > 0) {
          suggestList.innerHTML = matches.map(m => `
            <div class="suggestion-item" onclick="document.getElementById('navSearchInput').value='${m.title.replace(/'/g, "\\'")}'; navigateTo('#search?q=${encodeURIComponent(m.title)}'); document.getElementById('searchSuggestions').classList.add('hidden');">
              <span><i class="fa-solid fa-magnifying-glass text-teal"></i> ${m.title}</span>
              <span style="font-weight:700; color:var(--brand-blue);">₹ ${Number(m.price).toLocaleString('en-IN')}</span>
            </div>
          `).join('');
        } else {
          suggestList.innerHTML = `<div style="font-size:0.82rem; color:var(--text-muted); padding:0.5rem;">No exact match. Press Enter to search everywhere.</div>`;
        }
      }
    });
  }

  // Clear Search Input Button
  if (navClear && navInput) {
    navClear.addEventListener("click", () => {
      navInput.value = "";
      navClear.classList.add("hidden");
      if (suggestBox) suggestBox.classList.add("hidden");
      navInput.focus();
    });
  }

  // Popular Chips Click Handler
  document.querySelectorAll(".chip-item").forEach(chip => {
    chip.addEventListener("click", () => {
      const query = chip.getAttribute("data-query");
      if (query) {
        if (navInput) navInput.value = query;
        if (suggestBox) suggestBox.classList.add("hidden");
        navigateTo(`#search?q=${encodeURIComponent(query)}`);
      }
    });
  });

  // Modal Backdrop Click Handler
  const overlay = document.getElementById("modalOverlay");
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    });
  }

  // Handle Hash Changes
  window.addEventListener("hashchange", renderApp);

  // Initial Render
  renderApp();
});

