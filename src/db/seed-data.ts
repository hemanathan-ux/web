// Demo/seed data. All people are fictional. No real patient data.
// Prices/doctor experience/addresses marked where unconfirmed.

export const SEED_BRANCHES = [
  { name: "Edappal", address: "Near Biyyam Regulator Cum Bridge, Edappal, Malappuram 679576, Kerala", phone: "0494 266 9806", hours: "8:00 AM – 7:00 PM (Daily)" },
  { name: "Alathiyur", address: "Alathiyur branch — address to be confirmed (demo placeholder)", phone: "0494 266 9806", hours: "Timings to be confirmed (demo placeholder)" },
];

export const SEED_DEPARTMENTS = [
  { name: "Spine & Neck Care", slug: "spine-neck-care" },
  { name: "Marma & Orthopedic", slug: "marma-orthopedic" },
  { name: "Liver Care", slug: "liver-care" },
  { name: "Urinary Health", slug: "urinary-health" },
  { name: "Panchakarma", slug: "panchakarma" },
];

export const SEED_DOCTORS = [
  { name: "Dr. Zainuddin Al Ameen", qualification: "BAMS", specialization: "Ayurveda & Marma Chikitsa", regNo: "10263", experienceYears: null, departmentSlug: "spine-neck-care", photoKey: null },
  { name: "Dr. Mufeeda P", qualification: "BAMS", specialization: "Ayurveda (General)", regNo: "38757", experienceYears: null, departmentSlug: "marma-orthopedic", photoKey: null },
  { name: "Dr. Shajahan TKV", qualification: "Qualification to be confirmed", specialization: "Unani Medicine", regNo: "Registration to be confirmed", experienceYears: null, departmentSlug: "liver-care", photoKey: null },
];

export const SEED_TREATMENTS = [
  {
    slug: "spine-neck-care",
    departmentSlug: "spine-neck-care",
    translations: { en: {
      name: "Spine & Neck Care",
      summary: "Traditional support for neck and back discomfort under practitioner guidance.",
      overview: "This page provides general information about the Spine & Neck Care department. Treatment plans are decided by the practitioner after consultation.",
      who: ["Neck stiffness or discomfort", "Back discomfort affecting daily activities", "Posture-related strain (assessment needed)", "People seeking traditional supportive care"],
      therapies: ["Marma Chikitsa (as advised)", "Therapeutic oil applications (as advised)", "Guided stretching/advice (as advised)"],
      expect: ["Consultation and assessment", "Personalised care plan", "Follow-up guidance"],
      prepare: ["Bring previous reports if available", "Wear comfortable clothing", "Arrive 10 minutes early"],
    } },
  },
  {
    slug: "marma-orthopedic",
    departmentSlug: "marma-orthopedic",
    translations: { en: {
      name: "Marma & Orthopedic",
      summary: "Marma-based supportive care for joint and musculoskeletal concerns.",
      overview: "General information only. The practitioner will advise the appropriate approach after assessment.",
      who: ["Joint stiffness or discomfort", "Muscle strain", "Mobility concerns (assessment needed)", "Post-injury supportive care (as advised)"],
      therapies: ["Marma therapy (as advised)", "External applications (as advised)", "Rehabilitation guidance (as advised)"],
      expect: ["Consultation and assessment", "Personalised plan", "Follow-up as needed"],
      prepare: ["Bring prior scans/reports if any", "Wear comfortable clothing", "Note your symptoms timeline"],
    } },
  },
  {
    slug: "liver-care",
    departmentSlug: "liver-care",
    translations: { en: {
      name: "Liver Care",
      summary: "Traditional wellness support under practitioner guidance.",
      overview: "General information only. Not a substitute for emergency care. The practitioner will advise after consultation.",
      who: ["Digestive discomfort (assessment needed)", "People seeking traditional wellness support", "Follow-up care as advised by practitioner"],
      therapies: ["Dietary guidance (as advised)", "Traditional formulations (as advised)", "Lifestyle guidance (as advised)"],
      expect: ["Detailed consultation", "Personalised plan", "Monitoring/follow-up as advised"],
      prepare: ["Bring existing lab reports if available", "List current medicines", "Arrive 10 minutes early"],
    } },
  },
  {
    slug: "urinary-health",
    departmentSlug: "urinary-health",
    translations: { en: {
      name: "Urinary Health",
      summary: "Confidential consultation and supportive traditional care.",
      overview: "General information only. The practitioner will advise after a private consultation.",
      who: ["Urinary discomfort (assessment needed)", "People seeking confidential consultation", "Follow-up supportive care (as advised)"],
      therapies: ["Consultation-led plan", "Traditional formulations (as advised)", "Diet/lifestyle guidance (as advised)"],
      expect: ["Private consultation", "Personalised plan", "Follow-up guidance"],
      prepare: ["Bring previous reports if available", "List current medicines", "Share symptoms clearly"],
    } },
  },
  {
    slug: "panchakarma",
    departmentSlug: "panchakarma",
    translations: { en: {
      name: "Panchakarma",
      summary: "Classical Ayurveda therapies planned by qualified practitioners.",
      overview: "General information only. Panchakarma therapies are recommended only after practitioner assessment.",
      who: ["Those advised Panchakarma after consultation", "People seeking guided traditional detox therapies", "Wellness care under supervision"],
      therapies: ["Therapies as prescribed after assessment", "Preparatory and follow-up guidance", "Diet/lifestyle instructions (as advised)"],
      expect: ["Assessment and suitability check", "Planned therapy schedule", "After-care guidance"],
      prepare: ["Attend consultation first", "Follow pre-therapy instructions", "Plan adequate time for sessions"],
    } },
  },
];
// Placeholder catalog matching the screen designs. Confirm all product details
// and prices with the hospital before launch. Money in paise.
export const SEED_PRODUCTS = [
  { slug: "dhanwantharam-thailam-sample", category: "Thailam", name: "Dhanwantharam Thailam (Sample)", description: "Traditional Ayurvedic sesame-based herbal oil prepared at the hospital pharmacy for external abhyanga and gentle joint comfort. [Placeholder — confirm with hospital.]", ingredients: "Bala (Sida cordifolia), Dashamoola decoction, sesame oil base, and classical herbs [Placeholder].", dosage: "Warm gently in a water bath and apply externally with light strokes, or as advised by your doctor.", safety: "External use only. Avoid broken skin. Store in a cool, dry place. Consult a physician if irritation occurs.", packSize: "200 ml (sample)", weightG: 250, price: 24000, gstRate: 500, stock: 24, prescriptionRequired: false },
  { slug: "biyyam-marma-balm-sample", category: "Thailam", name: "Biyyam Marma Balm (Sample)", description: "Placeholder topical balm listing for the hospital pharmacy. Confirm real formulation.", ingredients: "To be confirmed by hospital.", dosage: "Apply externally only as directed by a qualified practitioner.", safety: "External use only. Confirm with practitioner.", packSize: "50 g (sample)", weightG: 60, price: 18000, gstRate: 500, stock: 18, prescriptionRequired: false },
  { slug: "sahacharadi-kashayam-sample", category: "Kashayam", name: "Sahacharadi Kashayam (Sample)", description: "Placeholder prescription-required classical decoction listing. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified practitioner.", safety: "Prescription required. Use under practitioner guidance.", packSize: "450 ml (sample)", weightG: 480, price: 32000, gstRate: 500, stock: 12, prescriptionRequired: true },
  { slug: "punarnavadi-kashayam-sample", category: "Kashayam", name: "Punarnavadi Kashayam (Sample)", description: "Placeholder prescription-required classical decoction listing. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified practitioner.", safety: "Prescription required. Use under practitioner guidance.", packSize: "200 ml (sample)", weightG: 220, price: 29000, gstRate: 500, stock: 10, prescriptionRequired: true },
  { slug: "triphala-choornam-sample", category: "Choornam", name: "Triphala Choornam (Sample)", description: "Placeholder classical herbal powder listing. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified practitioner.", safety: "Consult a practitioner before use.", packSize: "100 g (sample)", weightG: 120, price: 16000, gstRate: 500, stock: 15, prescriptionRequired: false },
  { slug: "unani-majoon-sample", category: "Unani", name: "Unani Majoon (Sample)", description: "Placeholder prescription-required Unani formulation. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified Unani practitioner.", safety: "Prescription required. Use under practitioner guidance.", packSize: "150 g (sample)", weightG: 160, price: 35000, gstRate: 500, stock: 6, prescriptionRequired: true },
  { slug: "biyyam-herbal-tonic-sample", category: "Kashayam", name: "Biyyam Herbal Tonic (Sample)", description: "Placeholder wellness tonic listing. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified practitioner.", safety: "Consult a practitioner before use.", packSize: "200 ml (sample)", weightG: 220, price: 21000, gstRate: 500, stock: 14, prescriptionRequired: false },
  { slug: "mahanarayana-thailam-sample", category: "Thailam", name: "Mahanarayana Thailam (Sample)", description: "Placeholder listing shown out of stock for demo testing. Confirm real formulation and price.", ingredients: "To be confirmed by hospital.", dosage: "Use only as directed by a qualified practitioner.", safety: "External use only. Confirm with practitioner.", packSize: "200 ml (sample)", weightG: 250, price: 26000, gstRate: 500, stock: 0, prescriptionRequired: false },
];

export const SEED_SHIPPING_RULES = [
  { pinPrefix: "67", rate: 5000, weightLimitG: 1000, codAllowed: true }, // Kerala (demo)
  { pinPrefix: "6", rate: 7000, weightLimitG: 1000, codAllowed: false }, // South India demo
  { pinPrefix: "", rate: 10000, weightLimitG: 1000, codAllowed: false }, // default demo
];
