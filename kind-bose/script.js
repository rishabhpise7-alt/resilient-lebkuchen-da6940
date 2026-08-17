/* ==========================================================================
   THE SPICE COURTYARD - INTERACTIVE JAVASCRIPT
   Shahapur, Belagavi, Karnataka – 590001, India
   Phone & WhatsApp: +91 8088184592
   ========================================================================== */

// 1. DIGITAL MENU DATA
const MENU_ITEMS = [
    // STARTERS
    { id: 1, name: 'Paneer Tikka', category: 'starters', price: 249, type: 'veg', spice: '🌶️🌶️', desc: 'Cottage cheese marinated in smoked yogurt & tandoori spices.' },
    { id: 2, name: 'Chicken Tikka', category: 'starters', price: 299, type: 'non-veg', spice: '🌶️🌶️', desc: 'Tender chicken skewers marinated in Kashmiri red chilli & garlic.' },
    { id: 3, name: 'Crispy Chicken', category: 'starters', price: 279, type: 'non-veg', spice: '🌶️', desc: 'Double-battered chicken strips fried with oriental black pepper glaze.' },
    { id: 4, name: 'Hara Bhara Kebab', category: 'starters', price: 219, type: 'veg', spice: '🌶️', desc: 'Spinach, green pea & paneer patties shallow fried with aromatic spices.' },
    { id: 5, name: 'Chilli Paneer', category: 'starters', price: 239, type: 'veg', spice: '🌶️🌶️', desc: 'Crispy paneer tossed in dark soy sauce, bell peppers & spring onions.' },

    // MAIN COURSE
    { id: 6, name: 'Butter Chicken', category: 'main', price: 329, type: 'non-veg', spice: '🌶️', desc: 'Smoked tandoori chicken simmered in rich creamy tomato butter gravy.' },
    { id: 7, name: 'Chicken Handi', category: 'main', price: 349, type: 'non-veg', spice: '🌶️🌶️', desc: 'Traditional Belagavi style spiced chicken curry slow-cooked in handi.' },
    { id: 8, name: 'Veg Handi', category: 'main', price: 229, type: 'veg', spice: '🌶️', desc: 'Fresh garden vegetables cooked in earthen pot with onion tomato masala.' },
    { id: 9, name: 'Paneer Butter Masala', category: 'main', price: 249, type: 'veg', spice: '🌶️', desc: 'Fresh cottage cheese cubes in rich velvet tomato butter gravy.' },
    { id: 10, name: 'Dal Makhani', category: 'main', price: 199, type: 'veg', spice: '✨', desc: 'Black lentils slow-cooked overnight with cream, butter & dry fenugreek.' },
    { id: 11, name: 'Kadai Chicken', category: 'main', price: 339, type: 'non-veg', spice: '🌶️🌶️', desc: 'Chicken cooked with freshly ground kadai masala, capsicum & coriander.' },

    // BIRYANI
    { id: 12, name: 'Chicken Biryani', category: 'biryani', price: 299, type: 'non-veg', spice: '🌶️🌶️', desc: 'Basmati rice cooked dum-style with spiced chicken, saffron & kewra.' },
    { id: 13, name: 'Mutton Biryani', category: 'biryani', price: 399, type: 'non-veg', spice: '🌶️🌶️', desc: 'Tender goat meat layered with aged aromatic rice & secret courtyard spices.' },
    { id: 14, name: 'Veg Biryani', category: 'biryani', price: 229, type: 'veg', spice: '🌶️', desc: 'Fragrant basmati rice layered with garden veggies, mint & caramelised onions.' },
    { id: 15, name: 'Egg Biryani', category: 'biryani', price: 249, type: 'non-veg', spice: '🌶️', desc: 'Boiled eggs marinated in tandoori masala cooked with dum biryani rice.' },

    // BREADS
    { id: 16, name: 'Butter Naan', category: 'breads', price: 49, type: 'veg', spice: '✨', desc: 'Leavened clay oven flatbread brushed with fresh creamy butter.' },
    { id: 17, name: 'Garlic Naan', category: 'breads', price: 69, type: 'veg', spice: '✨', desc: 'Tandoori naan topped with roasted garlic & fresh coriander leaves.' },
    { id: 18, name: 'Tandoori Roti', category: 'breads', price: 35, type: 'veg', spice: '✨', desc: 'Whole wheat flatbread baked crisp in traditional clay oven.' },
    { id: 19, name: 'Cheese Garlic Naan', category: 'breads', price: 89, type: 'veg', spice: '✨', desc: 'Stuffed molten cheese naan sprinkled with roasted garlic.' },

    // DESSERTS
    { id: 20, name: 'Chocolate Brownie', category: 'desserts', price: 149, type: 'veg', spice: '🍫', desc: 'Hot fudgy Belgian chocolate brownie served with vanilla ice cream.' },
    { id: 21, name: 'Gulab Jamun', category: 'desserts', price: 99, type: 'veg', spice: '🍯', desc: 'Soft warm milk solids dumplings soaked in cardamom saffron syrup.' },
    { id: 22, name: 'Ice Cream', category: 'desserts', price: 99, type: 'veg', spice: '🍦', desc: 'Gourmet scoops of Belgian Chocolate or Madagascar Vanilla Bean.' },
    { id: 23, name: 'Saffron Rasmalai', category: 'desserts', price: 129, type: 'veg', spice: '✨', desc: 'Soft cottage cheese discs soaked in saffron cardamom milk.' },

    // BEVERAGES
    { id: 24, name: 'Fresh Lime Soda', category: 'beverages', price: 79, type: 'veg', spice: '🍋', desc: 'Refreshing squeezed lime with sparkling soda (Sweet / Salted / Mixed).' },
    { id: 25, name: 'Cold Coffee', category: 'beverages', price: 129, type: 'veg', spice: '☕', desc: 'Rich espresso blended with chilled milk & vanilla ice cream scoop.' },
    { id: 26, name: 'Masala Chai', category: 'beverages', price: 49, type: 'veg', spice: '🍵', desc: 'Authentic Indian milk tea brewed with crushed ginger & cardamom.' },
    { id: 27, name: 'Soft Drink', category: 'beverages', price: 59, type: 'veg', spice: '🥤', desc: 'Chilled carbonated beverages (Coke, Thums Up, Sprite).' }
];

// CART STATE
let cart = [];

// DOM CONTENT LOADED INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    renderMenu('all');
    initMenuTabs();
    initMenuSearch();
    initReservationModals();
    initCartSystem();
    initLightbox();
    setDefaultDateInputs();
});

/* -------------------------------------------------------------------------- */
/* 2. NAVIGATION & MOBILE DRAWER                                              */
/* -------------------------------------------------------------------------- */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerClose = document.getElementById('drawerClose');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    // Sticky navbar on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        highlightActiveNavLink();
    });

    // Mobile Hamburger Toggle
    hamburgerBtn.addEventListener('click', () => {
        mobileDrawer.classList.add('open');
    });

    drawerClose.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
    });

    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileDrawer.classList.remove('open');
        });
    });

    // Mobile drawer reserve button
    document.getElementById('drawerReserveBtn')?.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        openReservationModal();
    });
}

function highlightActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLink?.classList.add('active');
        } else {
            navLink?.classList.remove('active');
        }
    });
}

/* -------------------------------------------------------------------------- */
/* 3. DIGITAL MENU RENDER & SEARCH                                            */
/* -------------------------------------------------------------------------- */
function renderMenu(categoryFilter = 'all', searchQuery = '') {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = '';

    const filteredItems = MENU_ITEMS.filter(item => {
        const matchesCategory = (categoryFilter === 'all') || (item.category === categoryFilter);
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              item.desc.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredItems.length === 0) {
        menuGrid.innerHTML = `
            <div class="no-results text-center w-100" style="grid-column: 1 / -1; padding: 3rem 0;">
                <i class="fa-solid fa-utensils text-muted" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <h4 style="color: var(--text-secondary);">No dishes match your selection</h4>
                <p class="text-muted" style="font-size: 0.85rem;">Try searching for another dish or switch category tabs.</p>
            </div>
        `;
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-item-card';
        card.innerHTML = `
            <div class="menu-item-info">
                <div class="menu-item-header">
                    <span class="diet-badge ${item.type}">${item.type === 'veg' ? '🟢' : '🔴'}</span>
                    <h3 class="menu-item-title">${item.name}</h3>
                    <div class="menu-item-dots"></div>
                    <span class="menu-item-price">₹${item.price}</span>
                </div>
                <p class="menu-item-desc">${item.desc}</p>
            </div>
            <button class="btn-add-item" onclick="addToCart('${item.name.replace(/'/g, "\\'")}', ${item.price})" aria-label="Add ${item.name} to cart">
                <i class="fa-solid fa-plus"></i>
            </button>
        `;
        menuGrid.appendChild(card);
    });
}

function initMenuTabs() {
    const tabs = document.querySelectorAll('.menu-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');
            const searchInput = document.getElementById('menuSearchInput');
            renderMenu(category, searchInput.value);
        });
    });
}

function initMenuSearch() {
    const searchInput = document.getElementById('menuSearchInput');
    searchInput.addEventListener('input', (e) => {
        const activeTab = document.querySelector('.menu-tab.active');
        const activeCategory = activeTab ? activeTab.getAttribute('data-category') : 'all';
        renderMenu(activeCategory, e.target.value);
    });
}

/* -------------------------------------------------------------------------- */
/* 4. TABLE RESERVATION SYSTEM                                                */
/* -------------------------------------------------------------------------- */
function setDefaultDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput1 = document.getElementById('resDate');
    const dateInput2 = document.getElementById('modalDate');
    
    if (dateInput1) {
        dateInput1.min = today;
        dateInput1.value = today;
    }
    if (dateInput2) {
        dateInput2.min = today;
        dateInput2.value = today;
    }
}

function initReservationModals() {
    const reservationModal = document.getElementById('reservationModal');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    
    const openBtns = [
        document.getElementById('openReserveBtn'),
        document.getElementById('heroReserveBtn'),
        document.getElementById('aboutReserveBtn')
    ];

    openBtns.forEach(btn => {
        btn?.addEventListener('click', () => openReservationModal());
    });

    closeModalBtn?.addEventListener('click', () => {
        reservationModal.classList.remove('active');
    });

    closeSuccessBtn?.addEventListener('click', () => {
        successModal.classList.remove('active');
    });

    // Close on overlay click
    reservationModal?.addEventListener('click', (e) => {
        if (e.target === reservationModal) reservationModal.classList.remove('active');
    });

    successModal?.addEventListener('click', (e) => {
        if (e.target === successModal) successModal.classList.remove('active');
    });

    // Inline Form Submit
    document.getElementById('inlineResForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = document.getElementById('resDate').value;
        const time = document.getElementById('resTime').value;
        const guests = document.getElementById('resGuests').value;
        const name = document.getElementById('resName').value;
        const phone = document.getElementById('resPhone').value;
        const notes = document.getElementById('resRequests').value;

        processReservation({ date, time, guests, name, phone, notes });
    });

    // Modal Form Submit
    document.getElementById('modalResForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = document.getElementById('modalDate').value;
        const time = document.getElementById('modalTime').value;
        const guests = document.getElementById('modalGuests').value;
        const name = document.getElementById('modalName').value;
        const phone = document.getElementById('modalPhone').value;
        const notes = document.getElementById('modalNotes').value;
        const prefDish = document.getElementById('modalPrefDish').value;

        reservationModal.classList.remove('active');
        processReservation({ date, time, guests, name, phone, notes, prefDish });
    });
}

function openReservationModal(prefDish = '') {
    const modal = document.getElementById('reservationModal');
    const modalPrefDish = document.getElementById('modalPrefDish');
    if (modalPrefDish) modalPrefDish.value = prefDish;
    modal.classList.add('active');
}

function processReservation(booking) {
    const refNumber = 'TSC-' + Math.floor(1000 + Math.random() * 9000);
    const summaryBox = document.getElementById('resSummaryBox');
    
    summaryBox.innerHTML = `
        <div class="res-summary-line"><span>Booking Ref:</span><strong>#${refNumber}</strong></div>
        <div class="res-summary-line"><span>Guest Name:</span><strong>${booking.name}</strong></div>
        <div class="res-summary-line"><span>Date & Time:</span><strong>${booking.date} at ${booking.time}</strong></div>
        <div class="res-summary-line"><span>Party Size:</span><strong>${booking.guests}</strong></div>
        <div class="res-summary-line"><span>Contact Phone:</span><strong>${booking.phone}</strong></div>
        ${booking.prefDish ? `<div class="res-summary-line"><span>Requested Dish:</span><strong>${booking.prefDish}</strong></div>` : ''}
        ${booking.notes ? `<div class="res-summary-line"><span>Special Request:</span><strong>${booking.notes}</strong></div>` : ''}
    `;

    // Construct WhatsApp pre-filled message
    const waText = encodeURIComponent(
        `Hello The Spice Courtyard,\n\nI would like to confirm my table reservation:\n` +
        `• Booking Ref: #${refNumber}\n` +
        `• Guest Name: ${booking.name}\n` +
        `• Date: ${booking.date}\n` +
        `• Time: ${booking.time}\n` +
        `• Guests: ${booking.guests}\n` +
        `• Contact: ${booking.phone}\n` +
        (booking.notes ? `• Special Requests: ${booking.notes}\n` : '') +
        `\nPlease confirm table availability.`
    );

    const waBtn = document.getElementById('whatsappConfirmBtn');
    if (waBtn) {
        waBtn.href = `https://wa.me/918088184592?text=${waText}`;
    }

    const successModal = document.getElementById('successModal');
    successModal.classList.add('active');
}

/* -------------------------------------------------------------------------- */
/* 5. INTERACTIVE CART & PRE-ORDER SYSTEM                                     */
/* -------------------------------------------------------------------------- */
function initCartSystem() {
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
    const checkoutWhatsappBtn = document.getElementById('checkoutWhatsappBtn');

    cartBtn?.addEventListener('click', () => {
        cartDrawerOverlay.classList.add('active');
    });

    cartClose?.addEventListener('click', () => {
        cartDrawerOverlay.classList.remove('active');
    });

    cartDrawerOverlay?.addEventListener('click', (e) => {
        if (e.target === cartDrawerOverlay) cartDrawerOverlay.classList.remove('active');
    });

    checkoutWhatsappBtn?.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your order cart is empty! Please add dishes before placing order.');
            return;
        }

        let orderItemsStr = cart.map(i => `• ${i.name} (x${i.qty}) - ₹${i.price * i.qty}`).join('\n');
        let subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        let tax = Math.round(subtotal * 0.05);
        let total = subtotal + tax;

        const waText = encodeURIComponent(
            `Hello The Spice Courtyard,\n\nI would like to place a Pre-Order / Takeaway request:\n\n` +
            `${orderItemsStr}\n\n` +
            `Subtotal: ₹${subtotal}\n` +
            `GST (5%): ₹${tax}\n` +
            `Total Amount: ₹${total}\n\n` +
            `Please let me know the estimated preparation time.`
        );

        window.open(`https://wa.me/918088184592?text=${waText}`, '_blank');
    });
}

function addToCart(name, price, image = null) {
    const existingIndex = cart.findIndex(item => item.name === name);
    if (existingIndex > -1) {
        cart[existingIndex].qty += 1;
    } else {
        cart.push({ name, price, qty: 1, image });
    }
    updateCartUI();

    // Flash cart badge animation
    const badge = document.getElementById('cartBadge');
    badge.style.transform = 'scale(1.4)';
    setTimeout(() => badge.style.transform = 'scale(1)', 200);
}

function updateCartQty(name, change) {
    const itemIndex = cart.findIndex(item => item.name === name);
    if (itemIndex > -1) {
        cart[itemIndex].qty += change;
        if (cart[itemIndex].qty <= 0) {
            cart.splice(itemIndex, 1);
        }
    }
    updateCartUI();
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartBadge = document.getElementById('cartBadge');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTax = document.getElementById('cartTax');
    const cartTotal = document.getElementById('cartTotal');

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartBadge.textContent = totalCount;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="text-center text-muted" style="padding: 3rem 0;">
                <i class="fa-solid fa-bag-shopping" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <p>Your cart is empty.</p>
                <p style="font-size: 0.8rem; margin-top: 0.5rem;">Add dishes from Specials or Digital Menu!</p>
            </div>
        `;
        cartSubtotal.textContent = '₹0';
        cartTax.textContent = '₹0';
        cartTotal.textContent = '₹0';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;

        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price} x ${item.qty} = ₹${itemTotal}</div>
            </div>
            <div class="cart-qty-controls">
                <button class="cart-qty-btn" onclick="updateCartQty('${item.name.replace(/'/g, "\\'")}', -1)">-</button>
                <span>${item.qty}</span>
                <button class="cart-qty-btn" onclick="updateCartQty('${item.name.replace(/'/g, "\\'")}', 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });

    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;

    cartSubtotal.textContent = `₹${subtotal}`;
    cartTax.textContent = `₹${tax}`;
    cartTotal.textContent = `₹${total}`;
}

/* -------------------------------------------------------------------------- */
/* 6. IMAGE LIGHTBOX MODAL                                                   */
/* -------------------------------------------------------------------------- */
function initLightbox() {
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxClose = document.getElementById('lightboxClose');

    lightboxClose?.addEventListener('click', () => {
        lightboxModal.classList.remove('active');
    });

    lightboxModal?.addEventListener('click', (e) => {
        if (e.target === lightboxModal) lightboxModal.classList.remove('active');
    });
}

function openLightbox(imgSrc, captionText) {
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');

    lightboxImg.src = imgSrc;
    lightboxCaption.textContent = captionText;
    lightboxModal.classList.add('active');
}
