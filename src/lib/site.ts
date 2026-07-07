export const COMPANY = {
  name: "KkROLANDs Limited",
  shortName: "KkROLANDs",
  tagline: "Engineering Confidence Into Every Structure",
  description:
    "KkROLANDs Limited delivers structural engineering, infrastructure consulting, project management and construction supervision services that prioritise safety, performance and long-term value.",
  email: "mail@kkrolands.com",
  phone: "+234 8141156143",
  whatsapp: "+234 8141156143",
  address: {
    line1: "2 Layi Yusuf Crescent",
    line2: "Lekki Phase 1, Lagos, Nigeria",
  },
  offices: [
    { city: "Lagos", line: "2 Layi Yusuf Crescent, Lekki Phase 1", country: "Nigeria" },
    // { city: "Abuja", line: "Suite 4B, Central Business District", country: "Nigeria" },
    // { city: "Port Harcourt", line: "24 Refinery Road, GRA Phase II", country: "Nigeria" },
  ],
  social: {
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
  },
};

export const SERVICES = [
  {
    slug: "structural-engineering-design",
    title: "Structural Engineering Design",
    short: "Reinforced concrete, structural steel, composite and post-tensioned design for buildings of every scale.",
    body:
      "We deliver code-compliant, performance-based structural design across commercial, residential, industrial and institutional sectors. Our engineers combine deep first-principles analysis with modern computational tools to produce economical, buildable and durable structures.",
    icon: "Building2",
  },
  {
    slug: "structural-integrity-assessment",
    title: "Structural Integrity Assessment",
    short: "Condition surveys, NDT, load rating and remaining-life analysis for existing structures.",
    body:
      "From visual inspection and non-destructive testing to detailed finite element assessment, we help owners understand the true condition of their assets and prioritise interventions with confidence.",
    icon: "ShieldCheck",
  },
  {
    slug: "infrastructure-engineering",
    title: "Infrastructure Engineering",
    short: "Bridges, highways, drainage, and civil works designed for resilience and long service life.",
    body:
      "We plan and design infrastructure that connects communities and enables economic growth. Our services span feasibility, preliminary and detailed design, tender documentation and construction phase support.",
    icon: "Route",
  },
  {
    slug: "steel-structure-design",
    title: "Steel Structure Design",
    short: "Pre-engineered buildings, industrial steel and long-span roof systems.",
    body:
      "Fabrication-aware steel design that optimises tonnage, simplifies connections and speeds up erection. We work seamlessly with fabricators and erectors to deliver certainty on programme and cost.",
    icon: "Wrench",
  },
  {
    slug: "project-management",
    title: "Project Management",
    short: "PMI and PRINCE2 aligned management of complex construction programmes.",
    body:
      "We lead projects end to end — scope, schedule, cost, risk, quality and stakeholders — delivering predictable outcomes on complex, multi-disciplinary programmes.",
    icon: "ClipboardList",
  },
  {
    slug: "construction-supervision",
    title: "Construction Supervision",
    short: "On-site quality assurance and technical oversight throughout construction.",
    body:
      "Independent supervision to enforce specifications, verify materials and workmanship, resolve technical queries and safeguard project quality from mobilisation to handover.",
    icon: "HardHat",
  },
  {
    slug: "bim-coordination",
    title: "BIM Coordination",
    short: "ISO 19650 aligned federated BIM, clash detection and CDE management.",
    body:
      "We deliver end-to-end BIM services — from BEP authoring through federated model coordination, clash management and information handover — following ISO 19650 principles.",
    icon: "Layers",
  },
  {
    slug: "value-engineering",
    title: "Value Engineering",
    short: "Structured cost optimisation without compromising performance or safety.",
    body:
      "Our value engineering workshops identify design and delivery efficiencies that reduce cost and programme while protecting or enhancing project outcomes.",
    icon: "Sparkles",
  },
] as const;

export const STATS = [
  { value: "20+", label: "Years of Combined Experience" },
  { value: "150+", label: "Projects Delivered" },
  { value: "12", label: "Sectors Served" },
  { value: "98%", label: "On-Time Delivery" },
];

export const WHY_US = [
  {
    title: "Technical Excellence",
    body: "Chartered engineers, rigorous QA and first-principles thinking on every project.",
  },
  {
    title: "Safety First",
    body: "Safety is engineered into our designs, our sites and our culture — not bolted on.",
  },
  {
    title: "International Standards",
    body: "We work to Eurocodes, ACI, AISC, BS and ISO — matched to local codes and conditions.",
  },
  {
    title: "Digital Delivery",
    body: "Federated BIM, cloud CDEs and structured information handover on every job.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Their structural team took a difficult brief and delivered an elegant, buildable solution that saved us significant tonnage.",
    author: "Head of Development",
    role: "Commercial Real Estate Client",
  },
  {
    quote:
      "Independent, thorough and professional. The integrity report gave us complete confidence to reopen the facility.",
    author: "Asset Manager",
    role: "Industrial Operator",
  },
  {
    quote:
      "A true partner on the programme. Their PM discipline kept a very complex project on track.",
    author: "Director of Projects",
    role: "Public Sector Client",
  },
];

export const CERTIFICATIONS = [
  "COREN Registered Engineers",
  "Nigerian Society of Engineers Members",
  "ISO 9001 Aligned Quality System",
  "ISO 19650 BIM Delivery",
  "PMI / PRINCE2 Certified PMs",
];
