export const TREATMENTS = [
  { slug: "spine-neck-care", name: "Spine & Neck Care", short: "Traditional support for neck and back discomfort under practitioner guidance.", icon: "spine", image: "/images/gallery-4.png" },
  { slug: "marma-orthopedic", name: "Marma & Orthopedic", short: "Marma-based supportive care for joint and musculoskeletal concerns.", icon: "joint", image: "/images/gallery-3.png" },
  { slug: "liver-care", name: "Liver Care", short: "Traditional wellness support under practitioner guidance.", icon: "liver", image: "/images/gallery-5.png" },
  { slug: "urinary-health", name: "Urinary Health", short: "Confidential consultation and supportive traditional care.", icon: "urinary", image: "/images/gallery-7.png" },
  { slug: "panchakarma", name: "Panchakarma", short: "Classical Ayurveda therapies planned by qualified practitioners.", icon: "panchakarma", image: "/images/gallery-1.png" },
] as const;

export type TreatmentSlug = (typeof TREATMENTS)[number]["slug"];

export const TREATMENT_DETAILS: Record<TreatmentSlug, {
  name: string; summary: string; overview: string; who: string[]; therapies: string[]; expect: string[]; prepare: string[];
}> = {
  "spine-neck-care": {
    name: "Spine & Neck Care",
    summary: "Traditional support for neck and back discomfort under practitioner guidance.",
    overview: "This department offers consultation-led traditional care for spine and neck concerns. Plans are decided by the practitioner after assessment. This information is general and not a substitute for emergency medical care.",
    who: ["Neck stiffness or discomfort", "Back discomfort affecting daily activities", "Posture-related strain (assessment needed)", "People seeking traditional supportive care"],
    therapies: ["Marma Chikitsa (as advised by practitioner)", "Therapeutic oil applications (as advised)", "Guided advice on posture and daily habits (as advised)"],
    expect: ["Consultation and assessment with a practitioner", "A personalised care plan based on your needs", "Follow-up guidance as advised"],
    prepare: ["Bring previous reports or scans if available", "Wear comfortable clothing", "Arrive 10 minutes early for registration"],
  },
  "marma-orthopedic": {
    name: "Marma & Orthopedic",
    summary: "Marma-based supportive care for joint and musculoskeletal concerns.",
    overview: "This department provides consultation-led Marma and orthopedic supportive care. The practitioner will advise the appropriate approach after assessment. Information shown here is general.",
    who: ["Joint stiffness or discomfort", "Muscle strain or overuse concerns", "Mobility concerns (assessment needed)", "Post-injury supportive care (as advised)"],
    therapies: ["Marma therapy (as advised by practitioner)", "External applications/supportive therapies (as advised)", "Rehabilitation and movement guidance (as advised)"],
    expect: ["Consultation and assessment", "A personalised care plan", "Follow-up as advised"],
    prepare: ["Bring prior scans/reports if any", "Wear comfortable clothing", "Note when symptoms started and what affects them"],
  },
  "liver-care": {
    name: "Liver Care",
    summary: "Traditional wellness support under practitioner guidance.",
    overview: "This department offers consultation-led traditional wellness support. The practitioner will advise after assessment. This is general information and not a substitute for emergency or specialist medical care.",
    who: ["Digestive discomfort (assessment needed)", "People seeking traditional wellness support", "Follow-up care as advised by a practitioner"],
    therapies: ["Dietary guidance (as advised)", "Traditional formulations (as advised by practitioner)", "Lifestyle guidance (as advised)"],
    expect: ["Detailed consultation", "A personalised plan based on assessment", "Monitoring/follow-up as advised"],
    prepare: ["Bring existing lab reports if available", "List current medicines/supplements", "Arrive 10 minutes early"],
  },
  "urinary-health": {
    name: "Urinary Health",
    summary: "Confidential consultation and supportive traditional care.",
    overview: "This department provides confidential consultation and practitioner-guided supportive care. Information shown here is general; the practitioner will advise after a private consultation.",
    who: ["Urinary discomfort (assessment needed)", "People seeking a confidential consultation", "Follow-up supportive care (as advised)"],
    therapies: ["Consultation-led care plan", "Traditional formulations (as advised by practitioner)", "Diet and lifestyle guidance (as advised)"],
    expect: ["Private consultation and assessment", "A personalised plan", "Follow-up guidance"],
    prepare: ["Bring previous reports if available", "List current medicines", "Share symptoms clearly and openly"],
  },
  "panchakarma": {
    name: "Panchakarma",
    summary: "Classical Ayurveda therapies planned by qualified practitioners.",
    overview: "Panchakarma therapies are recommended only after practitioner assessment. This page provides general information; the practitioner will confirm suitability and plan.",
    who: ["Those advised Panchakarma after consultation", "People seeking guided traditional therapies under supervision", "Wellness care under practitioner supervision"],
    therapies: ["Therapies prescribed after assessment", "Preparatory and follow-up guidance", "Diet and lifestyle instructions (as advised)"],
    expect: ["Assessment and suitability check", "A planned therapy schedule (if advised)", "After-care guidance"],
    prepare: ["Attend a consultation first", "Follow pre-therapy instructions given by the practitioner", "Plan adequate time for sessions"],
  },
};

export const DOCTORS = [
  {
    name: "Dr. Zainuddin Al Ameen",
    qualification: "BAMS",
    specialization: "Ayurveda & Marma Chikitsa",
    regNo: "10263",
    experience: null as string | null, // blank until confirmed
    photo: "/images/doctor-1.png",
    bio: "Consultation-led Ayurveda and Marma care. (Profile details to be confirmed by hospital.)",
  },
  {
    name: "Dr. Mufeeda P",
    qualification: "BAMS",
    specialization: "Ayurveda (General)",
    regNo: "38757",
    experience: null as string | null,
    photo: "/images/doctor-2.png",
    bio: "General Ayurveda consultation and follow-up care. (Profile details to be confirmed by hospital.)",
  },
  {
    name: "Dr. Shajahan TKV",
    qualification: "Qualification to be confirmed",
    specialization: "Unani Medicine",
    regNo: "Registration to be confirmed",
    experience: null as string | null,
    photo: "/images/doctor-3.png",
    bio: "Unani consultation and supportive care. (Profile details to be confirmed by hospital.)",
  },
];

export const GALLERY = [
  { src: "/images/gallery-1.png", category: "Campus", caption: "Hospital campus (real clinic photo)" },
  { src: "/images/gallery-2.png", category: "Campus", caption: "Campus view (real clinic photo)" },
  { src: "/images/gallery-3.png", category: "Therapy Rooms", caption: "Therapy room (real clinic photo)" },
  { src: "/images/gallery-4.png", category: "Therapy Rooms", caption: "Treatment space (real clinic photo)" },
  { src: "/images/gallery-5.png", category: "Pharmacy", caption: "Pharmacy (real clinic photo)" },
  { src: "/images/gallery-6.png", category: "Pharmacy", caption: "Pharmacy counter (real clinic photo)" },
  { src: "/images/gallery-7.png", category: "Women's Section", caption: "Women's section (real clinic photo)" },
  { src: "/images/gallery-8.png", category: "Women's Section", caption: "Women's care area (real clinic photo)" },
  { src: "/images/gallery-9.png", category: "Campus", caption: "Hospital surroundings (real clinic photo)" },
];

export const GALLERY_CATEGORIES = ["All", "Campus", "Therapy Rooms", "Pharmacy", "Women's Section"] as const;
