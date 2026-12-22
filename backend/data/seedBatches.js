const hoursFromNow = (hours) =>
  new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

const hoursAgo = (hours) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const BASELINE_IMPACT = {
  unitsRescued: 1420,
  kgDiverted: 615,
  completedPickups: 52,
  activeNgos: 14
};

export function createInitialBatches() {
  return [
    {
      id: "SL-101",
      title: "Fresh Catering Meals — Dal Tadka, Jeera Rice & Rotis",
      category: "Food",
      quantity: 45,
      unit: "meals",
      estimatedKg: 22,
      donorName: "Saffron Courtyard Kitchen",
      donorType: "Restaurant",
      donorPhone: "+91 98450 21104",
      donorRating: 4.9,
      city: "Bengaluru",
      area: "Indiranagar",
      pincode: "560038",
      address: "100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru",
      lat: 12.9784,
      lng: 77.6408,
      imageUrl:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Packed hot in food-grade foil trays. Keep upright; best served within 3 hours.",
      status: "AVAILABLE",
      expiresAt: hoursFromNow(1.8),
      claimedBy: null,
      pickupCode: null,
      pickedUpAt: null,
      reviews: [
        {
          id: "rev-1",
          ngoName: "Asha Shelter Network",
          rating: 5,
          comment: "Zero wait at dispatch counter and hygienically sealed trays.",
          createdAt: hoursAgo(48)
        }
      ],
      createdAt: hoursAgo(1.2)
    },
    {
      id: "SL-102",
      title: "Near-Expiry ORS Sachets & First-Aid Bandage Packs",
      category: "Medicine",
      quantity: 80,
      unit: "packs",
      estimatedKg: 9,
      donorName: "MedCare Community Pharmacy",
      donorType: "Pharmacy",
      donorPhone: "+91 98451 66218",
      donorRating: 4.8,
      city: "Bengaluru",
      area: "Koramangala",
      pincode: "560034",
      address: "80 Feet Road, 4th Block, Koramangala, Bengaluru",
      lat: 12.9352,
      lng: 77.6245,
      imageUrl:
        "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Unopened manufacturer-sealed cartons; valid through end of next month. NGO registration ID required.",
      status: "AVAILABLE",
      expiresAt: hoursFromNow(5.5),
      claimedBy: null,
      pickupCode: null,
      pickedUpAt: null,
      reviews: [],
      createdAt: hoursAgo(2.5)
    },
    {
      id: "SL-103",
      title: "Surplus Bakery Loaves, Buns & Whole-Wheat Sandwiches",
      category: "Food",
      quantity: 60,
      unit: "packs",
      estimatedKg: 18,
      donorName: "Crust & Crumb Artisan Bakehouse",
      donorType: "Bakery",
      donorPhone: "+91 99001 44512",
      donorRating: 4.7,
      city: "Bengaluru",
      area: "HSR Layout",
      pincode: "560102",
      address: "27th Main Road, Sector 1, HSR Layout, Bengaluru",
      lat: 12.9121,
      lng: 77.6446,
      imageUrl:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Baked this morning. Packed in 3 clean cardboard crates near rear loading bay.",
      status: "CLAIMED",
      expiresAt: hoursFromNow(3.2),
      claimedBy: {
        ngoName: "Robin Hood Volunteers BLR",
        coordinator: "Meera Nair",
        phone: "+91 98802 77119",
        claimedAt: hoursAgo(0.4)
      },
      pickupCode: "482910",
      pickedUpAt: null,
      reviews: [],
      createdAt: hoursAgo(3)
    },
    {
      id: "SL-104",
      title: "NCERT Science & Math Textbooks (Classes 6 to 10)",
      category: "Books",
      quantity: 110,
      unit: "books",
      estimatedKg: 42,
      donorName: "Horizon Student Hostel",
      donorType: "Hostel",
      donorPhone: "+91 98459 88320",
      donorRating: 4.9,
      city: "Bengaluru",
      area: "Whitefield",
      pincode: "560066",
      address: "ITPL Main Road, Brookefield, Whitefield, Bengaluru",
      lat: 12.9698,
      lng: 77.75,
      imageUrl:
        "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Sorted by grade in 4 tied bundles. Clean condition, minimal pencil markings.",
      status: "AVAILABLE",
      expiresAt: hoursFromNow(28),
      claimedBy: null,
      pickupCode: null,
      pickedUpAt: null,
      reviews: [],
      createdAt: hoursAgo(5)
    },
    {
      id: "SL-105",
      title: "Hygiene & Monsoon Relief Kits (Soap, Towels, Sanitary Pads)",
      category: "Relief",
      quantity: 35,
      unit: "kits",
      estimatedKg: 26,
      donorName: "CivicCare Logistics Hub",
      donorType: "Supermarket",
      donorPhone: "+91 98204 51092",
      donorRating: 4.8,
      city: "Mumbai",
      area: "Bandra West",
      pincode: "400050",
      address: "Linking Road, Bandra West, Mumbai",
      lat: 19.0596,
      lng: 72.8295,
      imageUrl:
        "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Waterproof zipped pouches ready for immediate distribution at shelter homes.",
      status: "AVAILABLE",
      expiresAt: hoursFromNow(14),
      claimedBy: null,
      pickupCode: null,
      pickedUpAt: null,
      reviews: [],
      createdAt: hoursAgo(4)
    },
    {
      id: "SL-106",
      title: "Packed Veg Thalis & Bottled Water — Conference Surplus",
      category: "Food",
      quantity: 70,
      unit: "meals",
      estimatedKg: 34,
      donorName: "Metro Civic Auditorium",
      donorType: "Community Hub",
      donorPhone: "+91 98112 30941",
      donorRating: 4.9,
      city: "New Delhi",
      area: "Connaught Place",
      pincode: "110001",
      address: "Outer Circle, Block H, Connaught Place, New Delhi",
      lat: 28.6315,
      lng: 77.2167,
      imageUrl:
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Sealed individual meal boxes + 70 sealed 500ml water bottles. Gate 3 pickup.",
      status: "AVAILABLE",
      expiresAt: hoursFromNow(2.4),
      claimedBy: null,
      pickupCode: null,
      pickedUpAt: null,
      reviews: [],
      createdAt: hoursAgo(0.8)
    },
    {
      id: "SL-107",
      title: "Fresh Produce Crates — Tomatoes, Bananas & Leafy Greens",
      category: "Food",
      quantity: 28,
      unit: "crates",
      estimatedKg: 54,
      donorName: "GreenLeaf Fresh Market",
      donorType: "Supermarket",
      donorPhone: "+91 98453 19044",
      donorRating: 5.0,
      city: "Bengaluru",
      area: "Koramangala",
      pincode: "560095",
      address: "Sony World Junction, 6th Block, Koramangala, Bengaluru",
      lat: 12.9368,
      lng: 77.6285,
      imageUrl:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
      handlingNotes:
        "Cosmetically imperfect fresh produce ideal for community kitchen prep.",
      status: "PICKED_UP",
      expiresAt: hoursFromNow(6),
      claimedBy: {
        ngoName: "Annadaan Community Kitchen",
        coordinator: "Rohan Deshmukh",
        phone: "+91 98455 30112",
        claimedAt: hoursAgo(3.5)
      },
      pickupCode: "739204",
      pickedUpAt: hoursAgo(1.5),
      reviews: [
        {
          id: "rev-2",
          ngoName: "Annadaan Community Kitchen",
          rating: 5,
          comment: "Produce was super fresh and already sorted into clean crates.",
          createdAt: hoursAgo(1)
        }
      ],
      createdAt: hoursAgo(6)
    }
  ];
}