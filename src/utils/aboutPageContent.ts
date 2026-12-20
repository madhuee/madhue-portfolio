import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  db,
  fetchFirestoreDocRest,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
} from '../firebase';

export interface AboutCarouselCard {
  id: string;
  variant: 'dark' | 'light' | 'cream';
  title: string;
  sub: string;
}

export interface AboutCubeFace {
  key: 'front' | 'right' | 'back' | 'left';
  valMain: string;
  valAccent: string;
  valSuffix?: string;
  label: string;
  sub: string;
}

export interface AboutJourneyStop {
  id: string;
  period: string;
  flowerLabel: string;
  role: string;
  company: string;
  impact: string[];
  skills: string[];
}

export interface AboutEasterEggCard {
  id: string;
  theme: 'yellow' | 'light' | 'dark';
  title: string;
  body: string;
}

export interface AboutCapabilityItem {
  id: string;
  num: string;
  iconSrc: string;
  iconAlt: string;
  title: string;
  desc: string;
  highlight?: boolean;
}

export interface AboutPageContent {
  // Hero
  curvedHeading: string;
  heroWarning: string;
  heroBio: string;
  heroSayHelloLabel: string;
  heroSeeWorkLabel: string;
  scrollCueLabel: string;
  carouselCards: AboutCarouselCard[];

  // Cube + Marquee
  marqueeText: string;
  cubeFaces: AboutCubeFace[];

  // Pixel Garden
  pgHudBadge: string;
  pgHudTitle: string;
  pgHudSubtitle: string;
  pgBottomHint: string;
  pgImpactTabLabel: string;
  pgSkillsTabLabel: string;
  pgCurrentBadgeLabel: string;
  journeyStops: AboutJourneyStop[];

  // Toolkit summary
  toolkitDesignTitle: string;
  toolkitDesignTags: string[];
  toolkitStrategyTitle: string;
  toolkitStrategyTags: string[];
  toolkitOriginTitle: string;
  toolkitOriginDegree: string;
  toolkitOriginYears: string;
  toolkitOriginUniversity: string;
  toolkitOriginLanguages: string;

  // Origin story
  originEyebrow: string;
  originHeading: string;
  originPara1: string;
  originPara2: string;
  originArtCaption: string;

  // Easter eggs
  eggsEyebrow: string;
  eggsHeadingLead: string;
  eggsHeadingAccent: string;
  eggCards: AboutEasterEggCard[];

  // What I Lead (3D Capabilities)
  capEyebrow: string;
  capHeading: string;
  capSub: string;
  capabilities: AboutCapabilityItem[];

  // Footer
  footerEyebrow: string;
  footerHeading: string;
  footerBody: string;
  footerEmailCta: string;
  footerLinkedinCta: string;
  footerWorkCta: string;
  footerMeta1: string;
  footerMeta2: string;
  footerMeta3: string;

  // Contact Modal
  modalTitle: string;
  modalSubtitle: string;
  contactEmail: string;
  contactPhone: string;
  linkedinLabel: string;
  linkedinUrl: string;
  portfolioLabel: string;
}

const STORAGE_KEY = 'hue_about_page_content_v1';

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  curvedHeading: 'Idiot-proofing communication.',
  heroWarning: 'Warning: The person may not appear as cool in person.',
  heroBio:
    'I’m Madhukar Khare — a Creative Director who left a civil engineering degree behind over 11 years ago because building brands excited me way more than building beams. I genuinely love this craft, and I treat every brand that lands on my desk like a personal project I refuse to half-bake. If we work together, expect zero stiff corporate energy and a lot of honest conversation — I’ll ask too many questions, care a little too much, and make you feel like temporary family until the idea actually hits home.',
  heroSayHelloLabel: 'Say hello →',
  heroSeeWorkLabel: 'See my work →',
  scrollCueLabel: 'Scroll to follow the bee',
  carouselCards: [
    { id: 'c1', variant: 'dark', title: 'Brand Strategy', sub: 'Positioning' },
    { id: 'c2', variant: 'light', title: '360° Branding', sub: 'Identity systems' },
    { id: 'c3', variant: 'cream', title: 'UI / UX Design', sub: 'Figma & Web' },
    { id: 'c4', variant: 'dark', title: 'Packaging & 3D', sub: 'Dimension' },
    { id: 'c5', variant: 'light', title: 'Illustrator & PS', sub: 'Craft roots' },
    { id: 'c6', variant: 'cream', title: 'Storyboarding', sub: 'Video Art Direction' },
    { id: 'c7', variant: 'dark', title: 'Team Lead', sub: 'MMAG Pune' },
    { id: 'c8', variant: 'light', title: 'D2C & Amazon', sub: 'Storefronts' },
    { id: 'c9', variant: 'cream', title: 'EGD & Sets', sub: 'Physical spaces' },
    { id: 'c10', variant: 'dark', title: 'ATL & CRM', sub: 'Growth ROI' },
    { id: 'c11', variant: 'light', title: 'Brand Voice', sub: 'Human tone' },
    { id: 'c12', variant: 'cream', title: 'Campaigns', sub: '360° rollouts' },
    { id: 'c13', variant: 'dark', title: 'Art Direction', sub: 'Visual craft' },
    { id: 'c14', variant: 'light', title: 'Pitch Decks', sub: 'Storytelling' },
  ],

  marqueeText: 'Graphic design is just another phrase for marketing art — where art meets strategy.',
  cubeFaces: [
    {
      key: 'front',
      valMain: '11',
      valAccent: '+',
      label: 'Years of shenanigans',
      sub: 'From freelance design in 2013 to Creative Director at MMAG.',
    },
    {
      key: 'right',
      valMain: 'Good music',
      valAccent: '+',
      valSuffix: 'good designs',
      label: '',
      sub: 'The non-negotiable studio combo.',
    },
    {
      key: 'back',
      valMain: '30',
      valAccent: '+',
      label: 'Brands • 5 cities',
      sub: 'Across agencies, D2C launches, and global teams.',
    },
    {
      key: 'left',
      valMain: '1000',
      valAccent: 's',
      label: 'of coffees',
      sub: 'Fueling late-night decks, storyboards, and pitch wins.',
    },
  ],

  pgHudBadge: '2013 → NOW',
  pgHudTitle: 'The Journey',
  pgHudSubtitle: 'Scroll to fly the honeybee',
  pgBottomHint: 'SCROLL TO FLY',
  pgImpactTabLabel: 'Impact',
  pgSkillsTabLabel: 'Skills & Tools',
  pgCurrentBadgeLabel: 'CURRENTLY HERE',
  journeyStops: [
    {
      id: 'stop-1',
      period: '07.2013 – 02.2016',
      flowerLabel: 'STOP 01',
      role: 'Graphic Designer (Freelancer)',
      company: 'Humanity Organization',
      impact: [
        'Built foundational visual communication & print collateral while pursuing B.E. Civil Engineering (RGPV, 2011–2015, 7.5 CGPA).',
        'Transitioned analytical engineering problem-solving into commercial visual storytelling.',
      ],
      skills: ['Visual Communication', 'Adobe Illustrator', 'Photoshop', 'Print Design', 'Typography'],
    },
    {
      id: 'stop-2',
      period: '02.2017 – 02.2020',
      flowerLabel: 'STOP 02',
      role: 'Graphic Designer → Sr. Art Executive',
      company: 'Wife Brand Communications',
      impact: [
        'Spearheaded creative strategies and concepts for visual communication across diverse brand accounts.',
        'Managed branding initiatives, events, client presentations, and set designs for ad films and web series.',
      ],
      skills: ['Brand Strategy', 'Art Direction', 'Set Design', 'Event Branding', 'Ad Film Support', 'InDesign'],
    },
    {
      id: 'stop-3',
      period: '03.2020 – 05.2021',
      flowerLabel: 'STOP 03',
      role: 'Sr. Design Strategist',
      company: 'Mokshar Creative Studios',
      impact: [
        'Developed cohesive brand strategies through visual communications for domestic and international clients.',
        'Managed direct relationships with overseas brands and conducted market research to guide positioning.',
      ],
      skills: ['Brand Strategy', 'Client Servicing', 'Market Research', 'Overseas Accounts', 'Visual Systems'],
    },
    {
      id: 'stop-4',
      period: '06.2021 – 05.2022',
      flowerLabel: 'STOP 04',
      role: 'Sr. Graphic Designer',
      company: 'Velocita Brand Consultants',
      impact: [
        'Directed junior designers and managed multiple concurrent brand identity and collateral sprints.',
        'Delivered end-to-end brand identity systems and marketing collateral for D2C and B2C clients.',
      ],
      skills: ['Identity Systems', 'Team Mentoring', 'D2C & B2C', 'Multi-Project Delivery', 'Adobe Creative Suite'],
    },
    {
      id: 'stop-5',
      period: '06.2022 – 11.2022',
      flowerLabel: 'STOP 05',
      role: 'Creative Director',
      company: 'Onething Design Studios',
      impact: [
        'Led the creative team, guiding conceptualization and branding strategy for new product releases.',
        'Bridged brand storytelling with UI asset support and social media launch campaigns.',
      ],
      skills: ['360° Branding', 'UI Asset Support', 'Team Management', 'Social Media', 'Creative Direction', 'Product Launch'],
    },
    {
      id: 'stop-6',
      period: '02.2022 – 12.2023',
      flowerLabel: 'STOP 06',
      role: 'Sr. Art Director',
      company: 'Palette (Previously White Inc)',
      impact: [
        'Increased brand presence by 73% and drove 60% revenue growth across CRM, performance ads, social, and PR.',
        'Led D2C & B2C launches including product modeling, 3D renders, Amazon listings, and brand storefronts.',
      ],
      skills: ['Branding', 'CRM', 'Digital Marketing', 'Amazon Storefronts', '3D Renders', 'D2C', 'UI', 'Team Mentoring'],
    },
    {
      id: 'stop-7',
      period: '02.2024 – Present',
      flowerLabel: 'STOP 07',
      role: 'Creative Director',
      company: 'MMAG',
      impact: [
        'Oversees concurrent projects across UI/UX, branding, storyboarding, video art direction, and digital campaigns.',
        'Leads and mentors multidisciplinary design teams while shaping overarching marketing and ATL strategy.',
      ],
      skills: ['360° Branding', 'EGD', 'Digital Marketing', 'Storyboarding', 'Creative Direction', 'UIxUX', 'ATL Communication', 'Team Management'],
    },
  ],

  toolkitDesignTitle: 'Design & Creative Tools',
  toolkitDesignTags: ['Adobe Illustrator', 'Photoshop', 'InDesign', 'Dimension', 'Figma', 'PowerPoint'],
  toolkitStrategyTitle: 'Strategy & Leadership',
  toolkitStrategyTags: [
    'Brand Strategy',
    'Marketing Strategy',
    'UI/UX Design',
    'Content Strategy',
    'Team Mentoring',
    'Team Building',
    'Creative Vision',
  ],
  toolkitOriginTitle: 'Origin & Languages',
  toolkitOriginDegree: 'B.E. Civil Engineering',
  toolkitOriginYears: '(2011–2015, 7.5 CGPA)',
  toolkitOriginUniversity: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya',
  toolkitOriginLanguages: 'Languages: English, Hindi',

  originEyebrow: 'The Origin Story',
  originHeading: 'From Concrete to Concepts',
  originPara1:
    'I have an honours degree in Civil Engineering that I promptly ignored to chase design. Honestly, the city’s flyovers are probably safer for it.',
  originPara2:
    'My first job taught me the fundamentals I still swear by (big thanks to my early mentors). Eleven-plus years of agency life later, juggling six industries, four deadlines, and an 8 PM “quick five-minute tweak” doesn’t even raise my heart rate—it’s just Tuesday. This little corner of the internet took a while to build, and every pixel has survived late nights, strong opinions, and questionable amounts of caffeine.',
  originArtCaption: 'beams → béziers',

  eggsEyebrow: 'Quick Easter Eggs',
  eggsHeadingLead: 'The Human Behind ',
  eggsHeadingAccent: 'Mad Hue',
  eggCards: [
    {
      id: 'egg-1',
      theme: 'yellow',
      title: 'Why the Honeybee?',
      body: 'In Sanskrit, Madhukar literally means honeybee—and yes, Honey is my nickname. Go ahead, get the giggles out. That’s why bees keep sneaking into Mad Hue.',
    },
    {
      id: 'egg-2',
      theme: 'light',
      title: 'Boredom Is a Luxury',
      body: 'Movies and TV series are how I refill the tank. Turns out, once you cross 30, your brain forgets where the off switch is—so being genuinely bored feels like a five-star holiday.',
    },
    {
      id: 'egg-3',
      theme: 'dark',
      title: 'My Poison',
      body: 'Whiskey with orange juice, lemon zest, and ice. Or just a cold beer. Unsolicited rounds officially count as constructive feedback.',
    },
  ],

  capEyebrow: '11+ Years',
  capHeading: 'What I Lead',
  capSub: 'Strategy holds the ladder. Craft paints the sign. Here’s the full playground I lead day-to-day.',
  capabilities: [
    {
      id: 'cap-1',
      num: '01',
      iconSrc: '/assets/hueman/cap-01.webp',
      iconAlt: '3D Brand Positioning and Visual Identity icon',
      title: 'Brand Positioning, Naming & Visual Identity',
      desc: 'Logotypes, custom motifs, mascots, and brand books people actually open.',
    },
    {
      id: 'cap-2',
      num: '02',
      iconSrc: '/assets/hueman/cap-02.webp',
      iconAlt: '3D Creative Direction and Strategy target icon',
      title: 'Creative Direction & Design Strategy',
      desc: 'Concept-led campaigns, visual systems, and shoots with zero fluff.',
    },
    {
      id: 'cap-3',
      num: '03',
      iconSrc: '/assets/hueman/cap-03.webp',
      iconAlt: '3D Team Mentoring chess pawns icon',
      title: 'Team Mentoring',
      desc: 'Coaching designers on the invisible nuances, sharp taste, and how to outgrow old habits.',
      highlight: true,
    },
    {
      id: 'cap-4',
      num: '04',
      iconSrc: '/assets/hueman/cap-04.webp',
      iconAlt: '3D Packaging and Collectible Cards icon',
      title: 'Packaging & Collectible Keepsakes',
      desc: 'From FMCG buckets to 52-card custom-illustrated decks people refuse to throw away.',
    },
    {
      id: 'cap-5',
      num: '05',
      iconSrc: '/assets/hueman/cap-05.webp',
      iconAlt: '3D Spatial Branding Expo Booth icon',
      title: 'Spatial Branding (EGD) & International Expos',
      desc: 'Offices, on-site signage, and global expo booths built around how crowds actually move.',
    },
    {
      id: 'cap-6',
      num: '06',
      iconSrc: '/assets/hueman/cap-06.webp',
      iconAlt: '3D Website UI UX Browser Layers icon',
      title: 'Website UI/UX & Conversion Landing Pages',
      desc: 'D2C and B2B sites that look sharp and quietly do the selling.',
    },
    {
      id: 'cap-7',
      num: '07',
      iconSrc: '/assets/hueman/cap-07.webp',
      iconAlt: '3D Social and Video Art Direction clapperboard icon',
      title: 'Social, CRM, Marketplace & Video Art Direction',
      desc: 'LinkedIn/Meta grids, emailers, Amazon storefronts & A+, plus storyboarding and brand films.',
    },
    {
      id: 'cap-8',
      num: '08',
      iconSrc: '/assets/hueman/cap-08.webp',
      iconAlt: '3D AI-Assisted Art Direction cube and sparkle icon',
      title: 'AI-Assisted Art Direction',
      desc: 'Fast visual prototyping and art-directed scenes that still look strictly on-brand.',
    },
  ],

  footerEyebrow: 'Just Say Hi',
  footerHeading: 'Got a Brief? Great. Just Want to Talk Movies Over a Beer? Even Better.',
  footerBody:
    'After 11+ years of building brands, campaigns, and far too many Figma frames, I’ve finally put this site together—so go ahead, poke around and tell me what you actually think. No stiff corporate pitch required. Drop a note (or send a cold beer—I’m not picky).',
  footerEmailCta: 'Email Me →',
  footerLinkedinCta: 'Connect on LinkedIn ↗',
  footerWorkCta: 'See my work →',
  footerMeta1: 'Madhukar Khare • madhue.in',
  footerMeta2: 'Kothrud, Pune',
  footerMeta3: 'madhukar.khare22@gmail.com',

  modalTitle: 'Say hello',
  modalSubtitle:
    'Based in Kothrud, Pune. Open to brand strategy, creative direction, and sharp design conversations.',
  contactEmail: 'madhukar.khare22@gmail.com',
  contactPhone: '+91-7000624799',
  linkedinLabel: 'LinkedIn — /in/kharemadhukar',
  linkedinUrl: 'https://linkedin.com/in/kharemadhukar',
  portfolioLabel: 'Portfolio — Work Archive',
};

export function cloneDefaultAboutContent(): AboutPageContent {
  return JSON.parse(JSON.stringify(DEFAULT_ABOUT_CONTENT)) as AboutPageContent;
}

export function loadAboutPageContent(): AboutPageContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultAboutContent();
    const parsed = JSON.parse(raw) as Partial<AboutPageContent>;
    const base = cloneDefaultAboutContent();
    return {
      ...base,
      ...parsed,
      heroSeeWorkLabel:
        parsed.heroSeeWorkLabel === 'See my work ↗'
          ? base.heroSeeWorkLabel
          : parsed.heroSeeWorkLabel ?? base.heroSeeWorkLabel,
      footerWorkCta:
        parsed.footerWorkCta === 'See my work ↗'
          ? base.footerWorkCta
          : parsed.footerWorkCta ?? base.footerWorkCta,
      carouselCards:
        Array.isArray(parsed.carouselCards) && parsed.carouselCards.length > 0
          ? parsed.carouselCards
          : base.carouselCards,
      cubeFaces:
        Array.isArray(parsed.cubeFaces) && parsed.cubeFaces.length === 4
          ? parsed.cubeFaces
          : base.cubeFaces,
      journeyStops:
        Array.isArray(parsed.journeyStops) && parsed.journeyStops.length > 0
          ? parsed.journeyStops
          : base.journeyStops,
      toolkitDesignTags:
        Array.isArray(parsed.toolkitDesignTags) && parsed.toolkitDesignTags.length > 0
          ? parsed.toolkitDesignTags
          : base.toolkitDesignTags,
      toolkitStrategyTags:
        Array.isArray(parsed.toolkitStrategyTags) && parsed.toolkitStrategyTags.length > 0
          ? parsed.toolkitStrategyTags
          : base.toolkitStrategyTags,
      eggCards:
        Array.isArray(parsed.eggCards) && parsed.eggCards.length > 0
          ? parsed.eggCards
          : base.eggCards,
      capabilities:
        Array.isArray(parsed.capabilities) && parsed.capabilities.length > 0
          ? parsed.capabilities
          : base.capabilities,
    };
  } catch {
    return cloneDefaultAboutContent();
  }
}

export function saveAboutPageContent(content: AboutPageContent): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function resetAboutPageContent(): AboutPageContent {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return cloneDefaultAboutContent();
}

const ABOUT_DOC_PATH = 'siteContent/about';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ABOUT_STRING_MAX: Partial<Record<keyof AboutPageContent, number>> = {
  curvedHeading: 120,
  heroWarning: 240,
  heroBio: 2000,
  heroSayHelloLabel: 80,
  heroSeeWorkLabel: 80,
  scrollCueLabel: 80,
  marqueeText: 240,
  pgHudBadge: 60,
  pgHudTitle: 80,
  pgHudSubtitle: 120,
  pgBottomHint: 60,
  pgImpactTabLabel: 60,
  pgSkillsTabLabel: 60,
  pgCurrentBadgeLabel: 60,
  toolkitDesignTitle: 80,
  toolkitStrategyTitle: 80,
  toolkitOriginTitle: 80,
  toolkitOriginDegree: 120,
  toolkitOriginYears: 80,
  toolkitOriginUniversity: 160,
  toolkitOriginLanguages: 120,
  originEyebrow: 80,
  originHeading: 140,
  originPara1: 1200,
  originPara2: 1600,
  originArtCaption: 80,
  eggsEyebrow: 80,
  eggsHeadingLead: 100,
  eggsHeadingAccent: 100,
  capEyebrow: 60,
  capHeading: 100,
  capSub: 300,
  footerEyebrow: 80,
  footerHeading: 240,
  footerBody: 1200,
  footerEmailCta: 80,
  footerLinkedinCta: 80,
  footerWorkCta: 80,
  footerMeta1: 120,
  footerMeta2: 120,
  footerMeta3: 120,
  modalTitle: 80,
  modalSubtitle: 320,
  contactEmail: 120,
  contactPhone: 40,
  linkedinLabel: 120,
  linkedinUrl: 300,
  portfolioLabel: 120,
};

function mergeAboutContent(raw: Partial<AboutPageContent> | null | undefined): AboutPageContent {
  const base = cloneDefaultAboutContent();
  if (!raw || typeof raw !== 'object') return base;
  const merged: AboutPageContent = { ...base };
  for (const [k, maxLen] of Object.entries(ABOUT_STRING_MAX)) {
    const key = k as keyof AboutPageContent;
    const val = raw[key];
    if (typeof val === 'string' && typeof maxLen === 'number') {
      (merged as unknown as Record<string, unknown>)[key] = val.slice(0, maxLen);
    }
  }
  if (Array.isArray(raw.carouselCards) && raw.carouselCards.length > 0) {
    merged.carouselCards = raw.carouselCards.slice(0, 24);
  }
  if (Array.isArray(raw.cubeFaces) && raw.cubeFaces.length === 4) {
    merged.cubeFaces = raw.cubeFaces.slice(0, 4);
  }
  if (Array.isArray(raw.journeyStops) && raw.journeyStops.length > 0) {
    merged.journeyStops = raw.journeyStops.slice(0, 16);
  }
  if (Array.isArray(raw.toolkitDesignTags) && raw.toolkitDesignTags.length > 0) {
    merged.toolkitDesignTags = raw.toolkitDesignTags.slice(0, 24);
  }
  if (Array.isArray(raw.toolkitStrategyTags) && raw.toolkitStrategyTags.length > 0) {
    merged.toolkitStrategyTags = raw.toolkitStrategyTags.slice(0, 24);
  }
  if (Array.isArray(raw.eggCards) && raw.eggCards.length > 0) {
    merged.eggCards = raw.eggCards.slice(0, 10);
  }
  if (Array.isArray(raw.capabilities) && raw.capabilities.length > 0) {
    merged.capabilities = raw.capabilities.slice(0, 16);
  }
  return merged;
}

export function sanitizeAboutContent(content: AboutPageContent): {
  sanitized: AboutPageContent;
  error: string | null;
} {
  const sanitized = mergeAboutContent(content);
  const email = sanitized.contactEmail.trim();
  if (email.length < 5 || email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return { sanitized, error: 'Please enter a valid contact email address.' };
  }
  sanitized.contactEmail = email;
  return { sanitized, error: null };
}

export async function fetchAboutPageContent(): Promise<AboutPageContent> {
  try {
    const restData = await fetchFirestoreDocRest(ABOUT_DOC_PATH);
    if (!restData) {
      return cloneDefaultAboutContent();
    }
    const merged = mergeAboutContent(restData as Partial<AboutPageContent>);
    saveAboutPageContent(merged);
    return merged;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return loadAboutPageContent();
    }
    handleFirestoreError(error, OperationType.GET, ABOUT_DOC_PATH);
  }
}

export async function saveAboutPageContentToFirestore(
  content: AboutPageContent,
  userId: string
): Promise<AboutPageContent> {
  const { sanitized, error } = sanitizeAboutContent(content);
  if (error) throw new Error(error);

  const payload: Record<string, unknown> = {
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  };
  for (const key of Object.keys(ABOUT_STRING_MAX) as Array<keyof AboutPageContent>) {
    payload[key] = sanitized[key];
  }
  payload.carouselCards = sanitized.carouselCards.slice(0, 24);
  payload.cubeFaces = sanitized.cubeFaces.slice(0, 4);
  payload.journeyStops = sanitized.journeyStops.slice(0, 16);
  payload.toolkitDesignTags = sanitized.toolkitDesignTags.slice(0, 24);
  payload.toolkitStrategyTags = sanitized.toolkitStrategyTags.slice(0, 24);
  payload.eggCards = sanitized.eggCards.slice(0, 10);
  payload.capabilities = sanitized.capabilities.slice(0, 16);

  const ref = doc(db, 'siteContent', 'about');
  try {
    await setDoc(ref, payload);
    saveAboutPageContent(sanitized);
    return sanitized;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, ABOUT_DOC_PATH);
  }
}

export async function resetAboutPageContentInFirestore(): Promise<AboutPageContent> {
  const ref = doc(db, 'siteContent', 'about');
  try {
    await deleteDoc(ref);
    return resetAboutPageContent();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, ABOUT_DOC_PATH);
  }
}
