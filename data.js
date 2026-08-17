/**
 * DealNest Classifieds Marketplace - Master Sample Data & Initial State
 * Primary Market Focus: India (Belagavi, Bengaluru, Mumbai, Pune, Delhi, etc.)
 */

const DEALNEST_CATEGORIES = [
  {
    id: "mobiles",
    name: "Mobiles",
    icon: "fa-mobile-screen-button",
    color: "#2563EB",
    bgColor: "#EFF6FF",
    count: 1420,
    subcategories: ["Smartphones", "iPhones", "Feature Phones", "Tablets", "Smartwatches", "Mobile Accessories"]
  },
  {
    id: "electronics",
    name: "Electronics",
    icon: "fa-laptop",
    color: "#0D9488",
    bgColor: "#CCFBF1",
    count: 980,
    subcategories: ["Laptops & Computers", "TVs & Audio", "Cameras & Lenses", "Gaming Consoles", "Computer Accessories"]
  },
  {
    id: "cars",
    name: "Cars",
    icon: "fa-car",
    color: "#4F46E5",
    bgColor: "#EEF2FF",
    count: 650,
    subcategories: ["Hatchbacks", "Sedans", "SUVs & MUVs", "Luxury Cars", "Commercial Vehicles", "Spare Parts"]
  },
  {
    id: "bikes",
    name: "Bikes",
    icon: "fa-motorcycle",
    color: "#EA580C",
    bgColor: "#FFEDD5",
    count: 890,
    subcategories: ["Motorcycles", "Scooters & Scooty", "Electric Bikes & Scooters", "Bicycles", "Helmets & Gear"]
  },
  {
    id: "furniture",
    name: "Furniture",
    icon: "fa-couch",
    color: "#D97706",
    bgColor: "#FEF3C7",
    count: 730,
    subcategories: ["Sofa & Recliners", "Beds & Mattresses", "Dining Tables", "Study & Office Desks", "Wardrobes & Storage"]
  },
  {
    id: "property",
    name: "Property",
    icon: "fa-building",
    color: "#059669",
    bgColor: "#D1FAE5",
    count: 510,
    subcategories: ["Apartments For Rent", "Flats For Sale", "House For Sale", "Plots & Land", "PG & Guest Houses", "Commercial Space"]
  },
  {
    id: "fashion",
    name: "Fashion",
    icon: "fa-shirt",
    color: "#EC4899",
    bgColor: "#FCE7F3",
    count: 1120,
    subcategories: ["Men's Clothing", "Women's Ethnic Wear", "Footwear", "Watches & Jewelry", "Bags & Luggage"]
  },
  {
    id: "appliances",
    name: "Appliances",
    icon: "fa-plug",
    color: "#7C3AED",
    bgColor: "#F3E8FF",
    count: 640,
    subcategories: ["Refrigerators", "Washing Machines", "Air Conditioners", "Microwaves", "Kitchen Appliances"]
  },
  {
    id: "jobs",
    name: "Jobs",
    icon: "fa-briefcase",
    color: "#0284C7",
    bgColor: "#E0F2FE",
    count: 420,
    subcategories: ["IT & Software", "Sales & Marketing", "Customer Support", "Data Entry", "Delivery & Driver", "Teachers & Tutors"]
  },
  {
    id: "services",
    name: "Services",
    icon: "fa-handshake",
    color: "#059669",
    bgColor: "#ECFDF5",
    count: 380,
    subcategories: ["Home Repair & Electrician", "Packers & Movers", "Event & Photography", "Beauty & Wellness", "Legal & Financial"]
  },
  {
    id: "books",
    name: "Books & Hobbies",
    icon: "fa-book-open",
    color: "#8B5CF6",
    bgColor: "#DDD6FE",
    count: 560,
    subcategories: ["Competitive Exam Books", "Novels & Fiction", "Musical Instruments", "Sports Equipment", "Gym & Fitness"]
  },
  {
    id: "other",
    name: "Other",
    icon: "fa-shapes",
    color: "#64748B",
    bgColor: "#F1F5F9",
    count: 290,
    subcategories: ["Pet Supplies", "Antiques & Collectibles", "Baby & Toys", "Medical Equipment", "Everything Else"]
  }
];

const DEALNEST_LOCATIONS = [
  { city: "Belagavi", state: "Karnataka", code: "BGV", areas: ["Tilakwadi", "Shahapur", "Camp", "Khanapur Road", "Fort Road", "Auto Nagar", "Vadgaon", "Udyambag", "Goaves"] },
  { city: "Bengaluru", state: "Karnataka", code: "BLR", areas: ["Indiranagar", "Koramangala", "HSR Layout", "Jayanagar", "Whitefield", "Electronic City", "Hebbal"] },
  { city: "Mumbai", state: "Maharashtra", code: "BOM", areas: ["Bandra West", "Andheri East", "Powai", "Juhu", "Thane", "Navi Mumbai", "Dadaras"] },
  { city: "Pune", state: "Maharashtra", code: "PNQ", areas: ["Kothrud", "Viman Nagar", "Hinjewadi", "Baner", "Wakad", "Camp", "Koregaon Park"] },
  { city: "Delhi NCR", state: "Delhi", code: "DEL", areas: ["Connaught Place", "South Extension", "Gurugram Phase 3", "Noida Sector 62", "Dwarka"] },
  { city: "Hyderabad", state: "Telangana", code: "HYD", areas: ["Gachibowli", "Jubilee Hills", "Banjara Hills", "Madhapur", "Kukatpally"] },
  { city: "Chennai", state: "Tamil Nadu", code: "MAA", areas: ["T. Nagar", "Adyar", "Velachery", "Anna Nagar", "OMR"] },
  { city: "Goa", state: "Goa", code: "GOA", areas: ["Panaji", "Margao", "Mapusa", "Calangute", "Vasco da Gama"] }
];

const INITIAL_LISTINGS = [
  {
    id: "dn-101",
    title: "Apple iPhone 13 (128GB) - Starlight White (Like New with Bill & Box)",
    category: "mobiles",
    subcategory: "iPhones",
    price: 42500,
    isNegotiable: true,
    condition: "Like New",
    brand: "Apple",
    model: "iPhone 13 128GB",
    description: "Selling my Apple iPhone 13 Starlight White (128 GB). Battery health is 89%. Used with screen guard and Spigen cover since Day 1. Comes with original GST bill, box, and Type-C charging cable. No scratches or dents at all. Reason for selling: Upgraded to iPhone 15 Pro.",
    images: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80"
    ],
    city: "Belagavi",
    state: "Karnataka",
    area: "Tilakwadi",
    distanceKm: 2.1,
    postedDate: "2026-08-17T10:30:00Z",
    postedTimeAgo: "3 hours ago",
    viewsCount: 148,
    isFeatured: true,
    isBoosted: true,
    seller: {
      id: "usr-201",
      name: "Rohan Deshmukh",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      rating: 4.9,
      reviewCount: 24,
      joinedDate: "Feb 2024",
      isVerified: true,
      phone: "+91 98441 55678",
      whatsapp: "+91 98441 55678",
      activeListingsCount: 3
    },
    specs: {
      "Storage": "128 GB",
      "Battery Health": "89%",
      "Warranty": "Out of warranty",
      "Original Accessories": "Box & Original Cable included",
      "Bill Available": "Yes (Original GST Bill)"
    }
  },
  {
    id: "dn-102",
    title: "Royal Enfield Classic 350 Stealth Black (2022 Model - 14,000 km)",
    category: "bikes",
    subcategory: "Motorcycles",
    price: 178000,
    isNegotiable: true,
    condition: "Used - Good",
    brand: "Royal Enfield",
    model: "Classic 350 Dark Stealth Black",
    description: "Royal Enfield Classic 350 Dual Channel ABS Stealth Black color. Single owner, impeccably maintained at authorized RE service station in Belagavi. Fitted with original RE leg guard and backrest. Insurance active till Oct 2027. All service records available.",
    images: [
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&auto=format&fit=crop&q=80"
    ],
    city: "Belagavi",
    state: "Karnataka",
    area: "Khanapur Road",
    distanceKm: 3.5,
    postedDate: "2026-08-16T14:15:00Z",
    postedTimeAgo: "1 day ago",
    viewsCount: 312,
    isFeatured: true,
    isBoosted: false,
    seller: {
      id: "usr-202",
      name: "Vikram Patil",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      rating: 4.8,
      reviewCount: 18,
      joinedDate: "Nov 2023",
      isVerified: true,
      phone: "+91 97402 88901",
      whatsapp: "+91 97402 88901",
      activeListingsCount: 2
    },
    specs: {
      "Year": "2022",
      "Kilometers Driven": "14,200 km",
      "Owners": "1st Owner",
      "ABS": "Dual Channel ABS",
      "Insurance": "Valid till Oct 2027"
    }
  },
  {
    id: "dn-103",
    title: "MacBook Air M2 (16GB RAM, 512GB SSD) - Midnight Blue Space Gray",
    category: "electronics",
    subcategory: "Laptops & Computers",
    price: 89000,
    isNegotiable: false,
    condition: "Like New",
    brand: "Apple",
    model: "MacBook Air M2 2023",
    description: "MacBook Air 15-inch M2 chip with 16GB Unified Memory and 512GB SSD. Perfect for software developers, video editors and students. Only 42 battery cycles. Purchased 7 months ago with AppleCare+ remaining. Zero scratches.",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80"
    ],
    city: "Bengaluru",
    state: "Karnataka",
    area: "Koramangala",
    distanceKm: 12.0,
    postedDate: "2026-08-17T08:00:00Z",
    postedTimeAgo: "5 hours ago",
    viewsCount: 95,
    isFeatured: true,
    isBoosted: true,
    seller: {
      id: "usr-203",
      name: "Ananya Rao",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      rating: 5.0,
      reviewCount: 31,
      joinedDate: "Jan 2023",
      isVerified: true,
      phone: "+91 99001 23456",
      whatsapp: "+91 99001 23456",
      activeListingsCount: 4
    },
    specs: {
      "Processor": "Apple M2 Chip 8-Core CPU",
      "RAM": "16 GB Unified Memory",
      "Storage": "512 GB NVMe SSD",
      "AppleCare+": "Active till Jan 2027"
    }
  },
  {
    id: "dn-104",
    title: "Modern L-Shaped Leatherette Sofa Set (5 Seater with Teakwood Coffee Table)",
    category: "furniture",
    subcategory: "Sofa & Recliners",
    price: 24500,
    isNegotiable: true,
    condition: "Used - Good",
    brand: "Urban Ladder",
    model: "L-Shape Modular 5 Seater",
    description: "Premium dark chocolate brown L-shaped sofa set with high-density foam cushions. Includes solid teakwood coffee table. Extremely comfortable, non-sagging springs. Relocating to Mumbai, so selling urgently.",
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80"
    ],
    city: "Belagavi",
    state: "Karnataka",
    area: "Shahapur",
    distanceKm: 1.2,
    postedDate: "2026-08-15T18:00:00Z",
    postedTimeAgo: "2 days ago",
    viewsCount: 215,
    isFeatured: false,
    isBoosted: false,
    seller: {
      id: "usr-204",
      name: "Suresh Kulkarni",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      rating: 4.7,
      reviewCount: 12,
      joinedDate: "Mar 2024",
      isVerified: true,
      phone: "+91 98450 77123",
      whatsapp: "+91 98450 77123",
      activeListingsCount: 1
    },
    specs: {
      "Seating Capacity": "5 Seater L-Shape",
      "Material": "Premium Synthetic Leatherette & Teakwood Frame",
      "Dimensions": "8ft x 6ft",
      "Included": "Sofa + Teakwood Coffee Table"
    }
  },
  {
    id: "dn-105",
    title: "Hyundai Creta SX (O) 1.5 Petrol Automatic (Sunroof, 2021 - 32,000 km)",
    category: "cars",
    subcategory: "SUVs & MUVs",
    price: 1350000,
    isNegotiable: true,
    condition: "Like New",
    brand: "Hyundai",
    model: "Creta SX(O) Petrol IVT",
    description: "Top-end Hyundai Creta SX (O) Petrol Automatic with Panoramic Sunroof, Bose 8-Speaker Audio System, Ventilated Leather Seats, 10.25-inch Touchscreen Navigation. Dealer serviced with full history. Clean interior, scratchless Polar White dual tone.",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80"
    ],
    city: "Belagavi",
    state: "Karnataka",
    area: "Auto Nagar",
    distanceKm: 4.8,
    postedDate: "2026-08-16T11:00:00Z",
    postedTimeAgo: "1 day ago",
    viewsCount: 489,
    isFeatured: true,
    isBoosted: true,
    seller: {
      id: "usr-205",
      name: "Nitin Hegde",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      rating: 4.9,
      reviewCount: 45,
      joinedDate: "Aug 2022",
      isVerified: true,
      phone: "+91 98800 44556",
      whatsapp: "+91 98800 44556",
      activeListingsCount: 5
    },
    specs: {
      "Fuel Type": "Petrol",
      "Transmission": "Automatic (IVT)",
      "KM Driven": "32,400 km",
      "Registration": "KA-22 (Belagavi)",
      "Sunroof": "Panoramic Sunroof"
    }
  }
];

// Initial registered user database seed (Used if user database is empty in localStorage)
const INITIAL_USERS_DB = [
  {
    id: "usr-demo-01",
    name: "Rajesh Kumar",
    phone: "9845012345",
    email: "rajesh@dealnest.in",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    city: "Belagavi",
    state: "Karnataka",
    area: "Tilakwadi",
    joinedDate: "Jan 2024",
    isVerified: true,
    favorites: ["dn-101", "dn-103"],
    savedSearches: [
      { id: "ss-1", query: "iPhone 13", city: "Belagavi", category: "mobiles", date: "2026-08-10" }
    ],
    myListings: [
      {
        id: "dn-user-01",
        title: "Samsung Galaxy Tab S8 Ultra (14.6 Inch Super AMOLED with S-Pen)",
        category: "mobiles",
        subcategory: "Tablets",
        price: 54000,
        isNegotiable: true,
        condition: "Like New",
        status: "active",
        images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80"],
        postedDate: "2026-08-10T12:00:00Z",
        viewsCount: 340,
        isFeatured: true
      }
    ]
  },
  {
    id: "usr-demo-02",
    name: "Anita Patil",
    phone: "9740199887",
    email: "anita@dealnest.in",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    city: "Belagavi",
    state: "Karnataka",
    area: "Shahapur",
    joinedDate: "Feb 2024",
    isVerified: true,
    favorites: [],
    savedSearches: [],
    myListings: []
  }
];

const INITIAL_CHATS = [
  {
    id: "chat-101",
    listingId: "dn-101",
    listingTitle: "Apple iPhone 13 (128GB) - Starlight White",
    listingPrice: 42500,
    listingImage: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=200&auto=format&fit=crop&q=80",
    sellerId: "usr-201",
    sellerName: "Rohan Deshmukh",
    sellerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    sellerPhone: "+91 98441 55678",
    unreadCount: 1,
    lastUpdated: "2026-08-17T12:45:00Z",
    messages: [
      { id: "m-1", senderId: "usr-demo-01", text: "Hi Rohan, is this iPhone 13 still available for inspection near Tilakwadi?", timestamp: "12:30 PM", read: true },
      { id: "m-2", senderId: "usr-201", text: "Yes! It's available. You can inspect it today after 5 PM near Tilakwadi First Railway Gate.", timestamp: "12:35 PM", read: true },
      { id: "m-3", senderId: "usr-demo-01", text: "Great! Can you consider ₹40,000 for a quick cash pickup today?", timestamp: "12:40 PM", read: true },
      { id: "m-4", senderId: "usr-201", text: "I can meet you halfway at ₹41,500 including the Spigen case & bill.", timestamp: "12:45 PM", read: false }
    ]
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "New Message from Rohan",
    body: "I can meet you halfway at ₹41,500 including the Spigen case & bill.",
    time: "25 mins ago",
    type: "chat",
    link: "#chat/chat-101",
    isUnread: true
  },
  {
    id: "notif-2",
    title: "Price Drop Alert! 💥",
    body: "Apple iPhone 13 in your favorites dropped price by ₹2,000!",
    time: "2 hours ago",
    type: "price",
    link: "#listing/dn-101",
    isUnread: true
  }
];
