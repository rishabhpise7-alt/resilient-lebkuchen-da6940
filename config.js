/**
 * GLOW & STYLE SALON - DEMO CONFIGURATION FILE
 * ============================================
 * Location: Shahapur, Mantesh Nagar, Belagavi, Karnataka, India
 * Fictional Demo Business Configuration
 */

const SALON_CONFIG = {
  // 1. BRAND INFORMATION
  brand: {
    name: "Glow & Style Salon",
    shortName: "Glow & Style",
    tagline: "Your Style, Our Passion",
    taglineSub: "Experience premium hair care, glowing skincare & royal bridal beauty crafted by certified master stylists in Shahapur, Belagavi.",
    logoTitle: "GLOW & STYLE",
    logoSubtitle: "LUXURY SALON & SPA",
    establishedYear: "2018",
    ratingScore: "4.9",
    reviewCount: "520+",
    happyClients: "15,000+",
    masterStylistsCount: "10+",
    city: "Belagavi",
    state: "Karnataka",
    area: "Shahapur, Mantesh Nagar",
  },

  // 2. CONTACT DETAILS & LOCATION
  contact: {
    phoneDisplay: "+91 98450 12345",
    phoneTel: "+919845012345",
    whatsappDisplay: "+91 98450 12345",
    whatsappNumber: "919845012345",
    email: "contact@glowandstylesalon-demo.com",
    address: {
      building: "Shop 04 & 05, Ground Floor, Mantesh Nagar Complex",
      street: "Mantesh Nagar Main Road, Near Old PB Road",
      area: "Shahapur",
      city: "Belagavi",
      state: "Karnataka",
      pincode: "590003",
      full: "Shop 04 & 05, Mantesh Nagar Main Road, Near Old PB Road, Shahapur, Belagavi, Karnataka - 590003"
    },
    openingHours: [
      { days: "Monday - Saturday", time: "09:00 AM - 09:00 PM" },
      { days: "Sunday", time: "09:00 AM - 08:00 PM" }
    ],
    googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15332.964177435422!2d74.5021234!3d15.8361234!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bf65d40a1234567%3A0x89abcdef01234567!2sShahapur%2C%20Belagavi%2C%20Karnataka%20590003!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    googleMapsDirectLink: "https://maps.google.com/?q=Shahapur+Belagavi+Karnataka",
    socials: {
      instagram: "https://instagram.com/glowstylesalon_belagavi_demo",
      facebook: "https://facebook.com/glowstylesalon_belagavi_demo",
      youtube: "https://youtube.com/@glowstylesalon_demo",
      whatsapp: "https://wa.me/919845012345"
    }
  },

  // 3. SPECIAL OFFERS & PROMO PACKAGES
  offers: [
    {
      id: "offer-bridal",
      title: "Royal Bridal Suite Package",
      badge: "25% OFF",
      code: "BRIDAL2026",
      validity: "Limited Time Offer",
      description: "Book complete HD Airbrush Bridal Makeup & get a complimentary 24K Gold Facial and trial makeover session.",
      originalPrice: 19999,
      offerPrice: 14999,
      image: "assets/images/service_bridal.jpg"
    },
    {
      id: "offer-keratin",
      title: "Monsoon Keratin & Hair Spa Combo",
      badge: "SAVE ₹1,500",
      code: "KERATINGLOW",
      validity: "Valid till end of month",
      description: "Intense keratin hair smoothing treatment + deep moisturizing scalp spa + haircut & styling.",
      originalPrice: 4499,
      offerPrice: 2999,
      image: "assets/images/service_hair_spa.jpg"
    },
    {
      id: "offer-gents",
      title: "Gentlemen's Executive Pampering",
      badge: "BEST VALUE",
      code: "GENTSVIP",
      validity: "Everyday Special",
      description: "Precision fade haircut + beard styling with hot towel steam + charcoal detox facial.",
      originalPrice: 1299,
      offerPrice: 799,
      image: "assets/images/service_beard.jpg"
    },
    {
      id: "offer-welcome",
      title: "First-Time Client Welcome Discount",
      badge: "15% OFF",
      code: "WELCOME15",
      validity: "New Customers Only",
      description: "Enjoy a flat 15% discount on all standalone skincare facials, hair coloring, and mani-pedi treatments.",
      originalPrice: 1899,
      offerPrice: 1614,
      image: "assets/images/service_facial.jpg"
    }
  ],

  // 4. SERVICES CATALOG (Prices in INR ₹)
  services: [
    {
      id: "haircut",
      title: "Haircut & Designer Styling",
      category: "hair",
      price: 599,
      originalPrice: 899,
      duration: "45 mins",
      image: "assets/images/service_haircut.jpg",
      popular: true,
      description: "Precision haircut tailored to your face shape, complete with deep scalp wash, relaxing head massage, and thermal blowdry.",
      highlights: ["Face-shape consultation", "Deep wash & conditioner", "Precision scissor/razor cut", "Thermal blowdry styling"]
    },
    {
      id: "hair-color",
      title: "Balayage & Global Hair Color",
      category: "hair",
      price: 2999,
      originalPrice: 3999,
      duration: "120 mins",
      image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=80",
      popular: true,
      description: "Ammonia-free rich colors, sun-kissed balayage, or vibrant highlights with Olaplex bond repair protection.",
      highlights: ["Custom shade matching", "Ammonia-free dyes", "Olaplex bond shielding", "Glossy color lock rinse"]
    },
    {
      id: "hair-spa",
      title: "Deep Nourishing Hair Spa",
      category: "hair",
      price: 1299,
      originalPrice: 1799,
      duration: "60 mins",
      image: "assets/images/service_hair_spa.jpg",
      popular: true,
      description: "Intense moisture & scalp therapy treatment that revitalizes damaged hair strands, tames frizz, and boosts natural gloss.",
      highlights: ["Micro-scalp diagnosis", "Enriched protein cream", "Ozone steam infusion", "20-min head & neck massage"]
    },
    {
      id: "keratin-treatment",
      title: "Keratin Smooth & Botox Therapy",
      category: "treatments",
      price: 3999,
      originalPrice: 5499,
      duration: "150 mins",
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
      popular: false,
      description: "Long-lasting hair smoothing treatment that eliminates frizz, restores silkiness, and cuts daily styling time in half.",
      highlights: ["Formaldehyde-free formula", "Protects up to 4 months", "Deep fiber restoration", "Thermal sealing"]
    },
    {
      id: "facial-gold",
      title: "24K Gold Radiance Facial",
      category: "skin",
      price: 1699,
      originalPrice: 2299,
      duration: "60 mins",
      image: "assets/images/service_facial.jpg",
      popular: true,
      description: "Luxurious multi-layer facial infused with 24K gold leaf and hyaluronic acid for instant luminescence and youthful skin texture.",
      highlights: ["Deep pore cleansing", "Fruit peel exfoliation", "24K Gold collagen mask", "Lymphatic drainage massage"]
    },
    {
      id: "hydra-facial",
      title: "Hydra-Peel Skin Resurfacing",
      category: "skin",
      price: 2499,
      originalPrice: 3299,
      duration: "75 mins",
      image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
      popular: false,
      description: "Medical-grade hydro-dermabrasion that vacuums out blackheads, deeply hydrates cells, and minimizes pore visibility.",
      highlights: ["Vortex blackhead extraction", "Salicylic acid peel", "Antioxidant serum boost", "LED light therapy"]
    },
    {
      id: "bridal-hd",
      title: "Royal HD Airbrush Bridal Package",
      category: "bridal",
      price: 14999,
      originalPrice: 19999,
      duration: "4 hrs",
      image: "assets/images/service_bridal.jpg",
      popular: true,
      description: "Complete royal bridal makeover featuring HD water-resistant airbrush makeup, hair sculpting, saree/dupatta draping & mink lashes.",
      highlights: ["Pre-wedding skin prep", "HD Airbrush long-wear makeup", "Royal bridal hairstyle", "Dupatta & jewelry setting"]
    },
    {
      id: "bridal-pre",
      title: "Pre-Bridal Glow Ritual (3-Day)",
      category: "bridal",
      price: 7999,
      originalPrice: 9999,
      duration: "3 Days",
      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80",
      popular: false,
      description: "Comprehensive 3-day pampering regimen including full body wax, body polishing, luxury manicure-pedicure, and gold facial.",
      highlights: ["Full body de-tan & scrub", "Organic body polishing", "Deluxe mani-pedi", "Signature facial glow"]
    },
    {
      id: "mani-pedi",
      title: "Luxury Spa Manicure & Pedicure",
      category: "nails",
      price: 1199,
      originalPrice: 1599,
      duration: "75 mins",
      image: "assets/images/service_mani_pedi.jpg",
      popular: false,
      description: "Therapeutic herbal foot soak, cuticle care, hydrating organic scrub, soothing massage, and high-shine gel polish finish.",
      highlights: ["Aroma salt soak", "Dead skin exfoliation", "Paraffin hydration wrap", "Long-lasting gel polish"]
    },
    {
      id: "beard-styling",
      title: "Precision Beard Sculpting & Spa",
      category: "grooming",
      price: 399,
      originalPrice: 599,
      duration: "30 mins",
      image: "assets/images/service_beard.jpg",
      popular: false,
      description: "Sharp cheekbone and neck line sculpting, hot towel steam, essential beard oil nourishment, and soothing post-shave balm.",
      highlights: ["Razor & clipper shaping", "Hot towel steam infusion", "Beard oil massage", "Soothing anti-bump balm"]
    }
  ],

  // 5. ABOUT US & FEATURES
  about: {
    title: "Redefining Hair & Beauty Excellence in Belagavi",
    subtitle: "Your sanctuary for luxury grooming, trendsetting haircuts, glowing skincare, and royal bridal beauty in Shahapur.",
    story: "Established in 2018 at Mantesh Nagar, Shahapur, Glow & Style Salon was born with a single vision: to bring world-class salon experiences and authentic international beauty products to Belagavi. Our serene interior, strict hospital-grade hygiene, and team of master stylists ensure you look effortlessly glamorous for every occasion.",
    highlights: [
      "100% UV Sterilized & Disposable Single-Use Hygiene Kits",
      "Authentic International Brands (L'Oréal, Olaplex, Kérastase, MAC)",
      "Private VIP Suites for Bridal Makeovers & Private Consultations",
      "Complimentary Artisanal Teas, Coffees & Refreshments"
    ],
    stats: [
      { number: "15,000+", label: "Happy Clients" },
      { number: "4.9 ★", label: "Google Rating" },
      { number: "10+", label: "Master Stylists" },
      { number: "100%", label: "Authentic Products" }
    ],
    features: [
      {
        icon: "fa-scissors",
        title: "Certified Master Stylists",
        description: "Internationally trained artists specializing in precision hair cutting, balayage, and HD bridal aesthetics."
      },
      {
        icon: "fa-shield-halved",
        title: "Hospital-Grade Hygiene",
        description: "Freshly laundered towels, single-use aprons, and 100% UV-C sterilized tools for every client."
      },
      {
        icon: "fa-wand-magic-sparkles",
        title: "World-Class Products",
        description: "We exclusively use original, dermatologist-tested products from top global beauty labels."
      },
      {
        icon: "fa-heart",
        title: "Personalized Consultation",
        description: "Every appointment begins with a dedicated hair or skin consultation tailored to your unique lifestyle."
      }
    ],

    // Master Stylists Team
    stylists: [
      {
        id: "priya",
        name: "Priya Patil",
        title: "Founder & Creative Director",
        exp: "10+ Yrs Exp.",
        specialty: "Precision Haircuts & Balayage Color",
        image: "assets/images/stylist_lead.jpg"
      },
      {
        id: "rahul",
        name: "Rahul Kulkarni",
        title: "Senior Hair Colorist & Keratin Expert",
        exp: "8+ Yrs Exp.",
        specialty: "Keratin Smooth & Chemical Treatments",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80"
      },
      {
        id: "ananya",
        name: "Ananya Joshi",
        title: "Lead HD Bridal & Airbrush Makeup Artist",
        exp: "7+ Yrs Exp.",
        specialty: "Royal Bridal Makeovers & Glow Skincare",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
      },
      {
        id: "sameer",
        name: "Sameer Deshmukh",
        title: "Men's Barbering & Beard Specialist",
        exp: "6+ Yrs Exp.",
        specialty: "Precision Fades & Hot Steam Beard Spa",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
      }
    ]
  },

  // 6. PHOTO GALLERY
  gallery: [
    { title: "Luxury Salon Ambience & Styling Stations", category: "ambience", image: "assets/images/hero_banner.jpg" },
    { title: "Royal HD Bridal Makeup & Hair Styling", category: "bridal", image: "assets/images/service_bridal.jpg" },
    { title: "Modern Precision Haircut & Red Carpet Blowdry", category: "hair", image: "assets/images/service_haircut.jpg" },
    { title: "Deep Scalp & Hair Spa Therapy", category: "hair", image: "assets/images/service_hair_spa.jpg" },
    { title: "24K Gold Radiance Facial Glow", category: "skin", image: "assets/images/service_facial.jpg" },
    { title: "Gentlemen's Precision Beard Grooming", category: "grooming", image: "assets/images/service_beard.jpg" },
    { title: "Spa Manicure & Aesthetic Gel Nail Art", category: "nails", image: "assets/images/service_mani_pedi.jpg" },
    { title: "Dimensional Sun-Kissed Balayage Color", category: "hair", image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=80" }
  ],

  // 7. DEMO CUSTOMER REVIEWS (Fictional Sample Content)
  reviewsNotice: "📢 DEMO NOTICE: The customer reviews below are sample fictional testimonials provided for website layout & presentation purposes.",
  reviews: [
    {
      name: "Pooja Hegde",
      location: "Shahapur, Belagavi",
      rating: 5,
      date: "1 week ago",
      service: "HD Bridal Makeup & Hair Styling",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
      comment: "Glow & Style Salon made my wedding day in Belagavi truly magical! Ananya and Priya gave me a flawless HD bridal look that stayed fresh all night. Highly recommended!"
    },
    {
      name: "Abhishek Kulkarni",
      location: "Tilakwadi, Belagavi",
      rating: 5,
      date: "2 weeks ago",
      service: "Precision Fade & Beard Spa",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
      comment: "Best salon in Shahapur! Sameer's attention to detail during the beard shaping and hot towel steam spa is incredible. Very clean and hygienic place."
    },
    {
      name: "Sneha Inamdar",
      location: "Camp, Belagavi",
      rating: 5,
      date: "3 weeks ago",
      service: "Balayage & Olaplex Spa",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      comment: "Rahul worked wonders on my hair! The caramel balayage turned out so smooth, shiny, and vibrant. Love the calm atmosphere and free coffee!"
    },
    {
      name: "Meghna Shinde",
      location: "Mantesh Nagar, Belagavi",
      rating: 5,
      date: "1 month ago",
      service: "24K Gold Facial & Spa Mani-Pedi",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
      comment: "Super convenient location near Mantesh Nagar Main Road. The gold facial gave my skin an instant radiant glow. Will definitely book regularly!"
    }
  ],

  // 8. APPOINTMENT TIME SLOTS
  appointmentTimeSlots: [
    "09:30 AM - 11:00 AM",
    "11:00 AM - 12:30 PM",
    "12:30 PM - 02:00 PM",
    "02:00 PM - 03:30 PM",
    "03:30 PM - 05:00 PM",
    "05:00 PM - 06:30 PM",
    "06:30 PM - 08:00 PM"
  ],

  // 9. FREQUENTLY ASKED QUESTIONS
  faqs: [
    {
      q: "Where is Glow & Style Salon located in Belagavi?",
      a: "We are conveniently located at Shop 04 & 05, Mantesh Nagar Main Road, Near Old PB Road, Shahapur, Belagavi, Karnataka - 590003."
    },
    {
      q: "Do I need to book an appointment in advance?",
      a: "While walk-in clients are welcome subject to availability, we strongly recommend booking your slot online or via WhatsApp to avoid waiting time."
    },
    {
      q: "What products do you use for hair and skincare?",
      a: "We exclusively use authentic, premium international brands including L'Oréal Professionnel, Kérastase, Olaplex, MAC Cosmetics, Kryolan, and OPI Nails."
    },
    {
      q: "Do you offer pre-bridal consultations and trials?",
      a: "Yes! We offer customized pre-bridal packages and trial sessions where our lead bridal artist Ananya tests makeup shades and hairstyles according to your wedding attire."
    },
    {
      q: "What payment methods are accepted at the salon?",
      a: "We accept Cash, UPI payments (GPay, PhonePe, Paytm), all major Debit/Credit Cards, and Net Banking."
    }
  ]
};
