export const profile = {
  name: "Victor Balta",
  title: "Product Builder",
  currentRole: "Product & Growth · Rail Europe",
  headline: "Product builder turning insights into impact.",
  image: "/me-brick.jpg",
  editorialPhoto: "/editorial-notes.jpg",
  about:
    "I dig into the data, champion the customer voice, and don’t shy away from building my own prototypes to solve complex problems.",
  socials: [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/victor-balta",
      icon: "linkedin",
    },
    {
      name: "GitHub",
      url: "https://github.com/victor-balta",
      icon: "github",
    },
  ],
};

export const newsletter = {
  title: "Occasional notes",
  subtitle: "Product, growth & small bets — only when worth sharing.",
  placeholder: "you@domain.com",
  ctaLabel: "Join",
};

export const writing = [
  {
    id: "built-and-sold-marketplace",
    title: "How I built and sold a niche travel marketplace",
    topic: "Building",
    date: "2026",
    readTime: "4 min read",
    summary:
      "Lessons from launching cretelocals.com from scratch—validating demand with lean pages, compounding SEO acquisition, and knowing when to exit.",
    body: [
      "Most side projects stall because builders start with features instead of distribution. With cretelocals.com, the first goal wasn’t a complex booking engine—it was proving travelers actually searched for trustworthy local recommendations.",
      "By focusing on high-intent long-tail queries and simple editorial pages first, organic traffic compounded before a single paid campaign ever ran. Every iteration came directly from watching where visitors clicked, bounced, or asked follow-up questions.",
      "When it came time to sell, clean unit economics, documented SEO playbooks, and low operational overhead mattered far more than flashy code. Keeping the stack simple made the handoff smooth and made the business genuinely acquirable.",
    ],
  },
  {
    id: "growth-experiments-that-move-conversion",
    title: "Growth experiments that actually move conversion",
    topic: "Growth",
    date: "2026",
    readTime: "5 min read",
    summary:
      "Why button-color A/B tests waste engineering cycles, and how to focus experiments on high-friction user moments that compound revenue.",
    body: [
      "Teams often confuse testing velocity with learning velocity. Running ten micro-copy tests feels productive, but if none of them touch the real decision bottleneck in the funnel, the baseline barely budges.",
      "Before designing any experiment, pair funnel drop-off data with five real user sessions or support transcripts. Usually, the highest-leverage win sits in reducing uncertainty—clearer pricing, faster feedback, or removing an unnecessary step.",
      "Treat every experiment as a documented decision: state the behavioral hypothesis, define the guardrail metrics upfront, and write down what you’ll ship if it’s flat.",
    ],
  },
  {
    id: "why-pms-should-prototype",
    title: "Why every PM should prototype their own ideas",
    topic: "Product",
    date: "2026",
    readTime: "3 min read",
    summary:
      "Building small tools like stationboard.live and Air Transfer sharpens product intuition and replaces 10-page specs with clickable reality.",
    body: [
      "Writing a PRD hides edge cases. The moment you wire up a real API or try to lay out a state transition in code, every fuzzy assumption surfaces immediately.",
      "You don’t need to ship production infrastructure to benefit—even a rough weekend prototype answers questions about latency, information hierarchy, and ergonomics faster than three alignment meetings.",
      "Hands-on building also builds deep empathy with engineering teams. You spot scope traps earlier, cut complexity ruthlessly, and keep momentum focused on what users actually feel.",
    ],
  },
  {
    id: "from-pm-to-head-of-product",
    title: "Scaling a global comparison product over 5 years",
    topic: "Leadership",
    date: "2025",
    readTime: "4 min read",
    summary:
      "What changes when you grow from hands-on PM to Head of Product—balancing SEO scale, conversion rigor, and team autonomy.",
    body: [
      "In the early chapters of a marketplace or metasearch product, speed and personal craft carry you far. You know every landing page, every query template, and every conversion drop-off by heart.",
      "As the product scales globally across trains, buses, flights, and carpooling, the leverage shifts from shipping individual tickets to designing clear systems: shared metrics, fast experimentation loops, and sharp prioritization.",
      "The hardest—and most rewarding—habit to keep is staying close to the actual product and data even as the scope widens.",
    ],
  },
];

// Unified personal portfolio: indie builds + company chapters framed as work, not a stiff CV
export const workItems = [
  {
    id: "raileurope",
    name: "Rail Europe",
    subtitle: "Senior PM, Growth",
    period: "2025 – Now",
    kind: "company",
    status: "Current",
    description:
      "Driving growth and conversion for European rail travel across 200+ train operator partnerships.",
    story:
      "Leading growth initiatives for one of Europe's largest rail booking platforms—focusing on experimentation, funnel clarity, and simplifying cross-border train travel.",
    tech: ["Growth & CRO", "A/B Testing", "Travel"],
    link: "https://www.raileurope.com",
    domain: "raileurope.com",
    image: "/work/raileurope_logo.jpeg",
  },
  {
    id: "stationboard",
    name: "stationboard.live",
    subtitle: "Indie Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "Real-time Berlin transit checks without Google Maps bloat.",
    story:
      "Built out of daily frustration with bloated map apps just to check when the next U-Bahn or S-Bahn leaves. Fast, zero-clutter departures built directly on live transit APIs.",
    tech: ["Transit API", "Frontend"],
    link: "https://stationboard.live",
    domain: "stationboard.live",
    image: "/projects/stationboard_logo.png",
  },
  {
    id: "cretelocals",
    name: "cretelocals.com",
    subtitle: "Founder · Exited",
    period: "Sold",
    kind: "project",
    status: "Sold",
    description:
      "Built and sold this travel platform for Crete locals and tourists.",
    story:
      "Started from scratch to connect visitors with authentic Crete experiences. Scaled organic acquisition through targeted SEO and content before successfully selling the platform.",
    tech: ["Web", "Marketplace", "SEO"],
    link: "https://cretelocals.com",
    domain: "cretelocals.com",
    image: "/projects/cretelocals_logo.jpg",
  },
  {
    id: "virail",
    name: "Virail",
    subtitle: "PM → Head of Product",
    period: "2020 – 2025",
    kind: "company",
    status: "Chapter",
    description:
      "Grew from PM to Head of Product on a global multimodal travel comparison engine.",
    story:
      "Spent nearly five years shaping a global transportation comparison platform across flights, trains, buses, and carpooling—scaling product strategy, SEO monetization, and conversion.",
    tech: ["Product Strategy", "SEO", "Monetization"],
    link: "https://www.virail.com",
    domain: "virail.com",
    image: "/work/virail_logo.jpeg",
  },
  {
    id: "air-transfer",
    name: "Air Transfer",
    subtitle: "Open Source",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "A simple tool to transfer files between Android and Mac.",
    story:
      "A lightweight open-source utility built to bridge the gap between Android phones and macOS without clunky cables or cloud uploads.",
    tech: ["Open Source", "File Transfer"],
    link: "https://github.com/victor-balta/air-transfer",
    domain: "github.com/victor-balta/air-transfer",
    image: "/projects/airtransfer_logo.png",
  },
  {
    id: "explodingtravel",
    name: "explodingtravel.com",
    subtitle: "Indie Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description:
      "Travel platform to discover and compare tours, attractions, and activities globally.",
    story:
      "Built to help travelers cut through noisy review sites and quickly discover and compare tours and activities worldwide.",
    tech: ["Web", "Travel"],
    link: "https://explodingtravel.com",
    domain: "explodingtravel.com",
    image: "/projects/explodingtravel_logo.png",
  },
  {
    id: "thermelust",
    name: "thermelust.com",
    subtitle: "Indie Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "Niche wellness and thermal spa travel discovery platform.",
    story:
      "A focused content and SEO-driven guide for discovering thermal baths and wellness escapes.",
    tech: ["Content", "SEO"],
    link: "https://thermelust.com",
    domain: "thermelust.com",
    image: "/projects/therme_logo.webp",
  },
  {
    id: "cheaphouz",
    name: "cheaphouz.com",
    subtitle: "Indie Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "Data-driven real estate and housing discovery project.",
    story:
      "Experimenting with structured housing datasets and clean listing interfaces to surface affordable real estate opportunities.",
    tech: ["Data", "Listing"],
    link: "https://cheaphouz.com",
    domain: "cheaphouz.com",
    image: "/projects/cheaphouz_logo.jpg",
  },
  {
    id: "statiunibalneare",
    name: "statiunibalneare.com",
    subtitle: "Indie Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "Spa and wellness resorts search and aggregator.",
    story:
      "An aggregation and search platform organizing spa and balneary resorts into an easy-to-browse directory.",
    tech: ["Aggregation", "Search"],
    link: "https://statiunibalneare.com",
    domain: "statiunibalneare.com",
    image: "/projects/therme_logo.webp",
  },
  {
    id: "maddent",
    name: "maddent.de",
    subtitle: "Client Build",
    period: "Live",
    kind: "project",
    status: "Live",
    description: "Website for a modern dental practice located in Berlin.",
    story:
      "Designed and shipped a clean, trustworthy web presence for a modern Berlin dental clinic.",
    tech: ["Web", "Local Business"],
    link: "https://maddent.de",
    domain: "maddent.de",
    image: "/projects/maddent.png",
  },
  {
    id: "ema",
    name: "European Medicines Agency",
    subtitle: "PM, Integration",
    period: "2017 – 2019",
    kind: "company",
    status: "Chapter",
    description:
      "Led systems integration initiatives supporting EU-wide medicines evaluation and safety.",
    story:
      "Worked at the EU agency responsible for the scientific evaluation, supervision, and safety monitoring of medicines—coordinating complex cross-system product integrations.",
    tech: ["Integration", "Healthcare", "EU Systems"],
    link: "https://www.ema.europa.eu",
    domain: "ema.europa.eu",
    image: "/work/ema_logo.jpeg",
  },
  {
    id: "era",
    name: "European Railway Agency",
    subtitle: "Data Analyst",
    period: "2016",
    kind: "company",
    status: "Chapter",
    description:
      "Early chapter analyzing data for a single, interoperable European railway area.",
    story:
      "Where the data obsession began—working on analytics supporting European railway standards and regulatory harmonization.",
    tech: ["Data Analysis", "SQL", "Rail"],
    link: "https://www.era.europa.eu",
    domain: "era.europa.eu",
    image: "/work/era_logo.jpeg",
  },
];

export const skills = [
  "Product Strategy",
  "Growth & CRO",
  "A/B Testing",
  "Mobile App Dev",
  "SEO & Monetization",
  "SQL & Data",
  "Python",
  "JavaScript",
  "User Research",
];
