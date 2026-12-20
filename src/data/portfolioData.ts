import { BrandItem, BrochurePage, CategoryKey, MediaSlide, ProjectItem } from '../types/portfolio';

export const ORBIT_DEGREES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export const DEFAULT_ORBIT_FRAMES: Record<number, string> = {
  0: '/assets/portfolio/orbit/frame_0.png?v=20261218',
  45: '/assets/portfolio/orbit/frame_45.png',
  90: '/assets/portfolio/orbit/frame_90_smile.png?v=20261218',
  135: '/assets/portfolio/orbit/frame_135.png',
  180: '/assets/portfolio/orbit/frame_180.png?v=20261218',
  225: '/assets/portfolio/orbit/frame_225.png',
  270: '/assets/portfolio/orbit/frame_270.png?v=20261218',
  315: '/assets/portfolio/orbit/frame_315.png',
};

export const STOP1_FLASH_FRAMES: readonly string[] = [
  '/assets/work-flash/style_02_neon_marker.png',
  '/assets/work-flash/style_01_comic.png',
  '/assets/work-flash/style_05_graffiti.png',
  '/assets/work-flash/style_04_lineart.png',
  '/assets/work-flash/style_06_torn_strips.png',
  '/assets/work-flash/style_03_marble.png',
  '/assets/work-flash/style_08_cmyk_zine.png',
  '/assets/work-flash/style_07_scribble.png',
  '/assets/work-flash/style_09_charcoal.png',
] as const;

export const CATEGORIES: CategoryKey[] = [
  'Brand Identity',
  'Social Media Campaign',
  'Websites',
  'Long form videos',
  'Digital marketing',
  'Packaging',
];

export const DEFAULT_CATEGORY_VISUALS: Partial<Record<CategoryKey, string>> = {
  'Social Media Campaign': '/assets/portfolio/categories/social_media_campaign.gif',
  Websites: '/assets/portfolio/categories/websites.gif',
  'Long form videos': '/assets/portfolio/categories/long_form_videos.gif',
  'Digital marketing': '/assets/portfolio/categories/digital_marketing.gif',
  Packaging: '/assets/portfolio/categories/packaging.gif',
};

/** Helper to generate page objects for rendered PDF brochure image folders */
function pdfBrochurePages(basePath: string, count: number, label: string): BrochurePage[] {
  return Array.from({ length: count }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      title: `${label} — Page ${num}`,
      imageSrc: `${basePath}/page_${num}.jpg`,
    };
  });
}

export const BRANDS: BrandItem[] = [
  {
    id: 'skora',
    name: 'Skora',
    industry: 'Paints & Coatings',
    eyebrow: 'Brand Identity, Packaging, Print, OOH & Spatial Design',
    role: 'Senior Graphic Designer & Design Strategist',
    deliverables: 'Brand Identity & Stationery, Packaging, Brochures, Billboards, Office Branding (EGD)',
    headerImage: '/assets/clients/skora/drive/packaging/gemini_generated_image_aypz2daypz2daypz_1.webp?v=20261217',
    bannerImage: '/assets/clients/banners/skora.webp',
    liveUrl: 'https://packagingoftheworld.com/2019/05/smart-paints-with-heart.html',
    liveUrlLabel: 'Packaging of the World',
    summary:
      'Taking an underrated paint brand with genuinely strong product tech and turning it into a consumer brand people actually remember—with a crystal-heart identity, paint buckets that grow hair, brochures you won’t fall asleep reading, billboards that work at highway speed, and an office that looks like a paint company actually works there.',
    swatches: ['#3E206D', '#F4A728', '#1CA9D8', '#D61664', '#E8731F'],
    typeToken: 'Geometric Sans · Sharp Terminal Cuts',
    accentColor: '#3E206D',
  },
  {
    id: 'equinext',
    name: 'EquiNext',
    industry: 'Pharma Process Engineering',
    eyebrow: 'Brand Positioning, Identity, Web, Video, Social & Global Expos',
    role: 'Creative Director',
    deliverables:
      'Brand Positioning & Identity, Stationery, Website, Explainer & Brand Videos, LinkedIn Social Media, Corporate Brochures, International Expos',
    headerImage: '/assets/clients/equinext/drive/brand_idenity/logo.webp',
    bannerImage: '/assets/clients/banners/equinext.webp',
    liveUrl: 'https://equinextsolution.com',
    liveUrlLabel: 'equinextsolution.com · Make It EPIC',
    summary:
      'Taking complex 360° pharmaceutical process engineering, cleanrooms, and HVAC systems and giving them a sharp, globally credible brand—built around the "Make It EPIC" proposition, a spotless modern website, kinetic films, LinkedIn campaigns, and international expo booths.',
    swatches: ['#2460A8', '#00C6FF', '#FFFFFF'],
    typeToken: 'Mulish Sans-Serif · Clear Technical Hierarchy',
    accentColor: '#2460A8',
  },
  {
    id: 'trevex',
    name: 'Trevex',
    industry: 'B2B Fintech · UAE',
    eyebrow: 'LinkedIn Campaigns, Explainer Videos, Landing Pages & Emailers',
    role: 'Creative Director',
    deliverables: 'LinkedIn Organic & Paid Campaigns, Explainer Videos, Performance Landing Pages, Emailers',
    headerImage: '/assets/clients/trevex/drive/bvanners.webp?v=20261217',
    bannerImage: '/assets/clients/banners/trevex.webp',
    liveUrl: 'https://trevex.io/en-ae',
    liveUrlLabel: 'trevex.io/en-ae',
    summary:
      'Helping a Dubai / UAE B2B SME credibility and trade-risk platform turn abstract fintech concepts into clear, relatable LinkedIn campaigns, seamless water-flow explainer films, and conversion-ready landing pages.',
    swatches: ['#0B2942', '#E8502D', '#FFFFFF'],
    typeToken: 'Clean Modern Fintech Sans (Scaled Bold for Paid Ads)',
    accentColor: '#E8502D',
  },
  {
    id: 'bhfl',
    name: 'Bajaj Housing Finance',
    industry: 'Housing Finance · BFSI',
    eyebrow: 'Social Media, Auditorium Event Films & Emailers',
    role: 'Creative Director',
    deliverables: 'Social Media (LinkedIn & Instagram), Long-Form Event Films, Emailers & Handouts',
    headerImage: '/assets/clients/bhfl/drive/socila_media/social_media_1.webp',
    bannerImage: '/assets/clients/banners/bhfl.webp',
    liveUrl: 'https://bajajhousingfinance.in',
    liveUrlLabel: 'bajajhousingfinance.in',
    summary:
      'Bringing genuine human warmth and tight production discipline to one of India’s largest housing finance brands—working inside strict brand guardrails to deliver festive social series, high-stakes 24–72 hour auditorium films, and corporate emailers people actually finish reading.',
    swatches: ['#005EAC', '#002953', '#FFFFFF'],
    typeToken: 'Corporate Sans · Positive-First Social Grid',
    accentColor: '#005EAC',
  },
  {
    id: 'kec',
    name: 'KEC International',
    industry: 'Infrastructure EPC · RPG Group',
    eyebrow: 'Corporate Print, Delhi Expo Handouts & Merch',
    role: 'Senior Graphic Designer & Design Strategist',
    deliverables: 'Main Brand Brochure, Civil Brochure, Delhi Expo Handouts, Employee Merch (Mug)',
    headerImage: '/assets/clients/kec/drive/aa.webp',
    bannerImage: '/assets/clients/banners/kec.webp',
    summary:
      'Giving an RPG Group infrastructure EPC giant operating across 100 countries a sharp, genuinely engaging print and merch suite—spanning flagship brochures, construction-coded Delhi Expo handouts, and a continuous single-line employee mug.',
    swatches: ['#004B8D', '#00AEEF', '#E31E24', '#F5C400'],
    typeToken: 'Corporate Editorial Sans · Multi-Sector Print Grid',
    accentColor: '#004B8D',
  },
  {
    id: 'nerolac',
    name: 'Kansai Nerolac Paints',
    industry: 'Paints & E-Commerce',
    eyebrow: 'E-Commerce, Amazon Storefront & A+ Content',
    role: 'Creative Director & Lead Designer',
    deliverables: 'Amazon Brand Storefront, Festive Banners, A+ Content, Product Thumbnails & SEO (20+ Products)',
    headerImage: '/assets/clients/nerolac/drive/amazon_banner.webp',
    bannerImage: '/assets/clients/banners/nerolac.webp',
    summary:
      'Overhauling Kansai Nerolac’s Amazon presence across 20+ SKUs—combining shopper-behaviour research, clean anti-clash product podiums, and festive storefront banners built so buyers understand each paint’s promise before they even read the copy.',
    swatches: ['#E50051', '#002953', '#FFFFFF', '#E5E7EB'],
    typeToken: 'Clean E-Commerce Sans · Storefront Banner Grid',
    accentColor: '#E50051',
  },
  {
    id: 'eureka',
    name: 'Eureka Forbes',
    industry: 'Consumer Appliances · D2C',
    eyebrow: 'D2C Performance Campaigns & Conversion Landing Pages',
    role: 'Creative Director',
    deliverables:
      'Multi-Channel Performance Campaigns (D2C Banners, Meta Ads, Google Ads, Emailers, Push, WhatsApp, Motion GIFs), Free-Demo Landing Pages',
    headerImage: '/assets/clients/eureka/drive/desktop_1.webp',
    bannerImage: '/assets/clients/banners/eureka.webp',
    summary:
      'Running high-speed D2C and festive performance campaigns across Water Purifiers, Air Purifiers, Vacuum Cleaners, and Commercial systems—building a production engine for hundreds of channel-ready creatives alongside Free-Demo landing pages designed to convert and cross-sell.',
    swatches: ['#0072CE', '#009B9F', '#F97316', '#0B3D91'],
    typeToken: 'High-Conversion Performance Sans · Promo-First Hierarchy',
    accentColor: '#0B3D91',
  },
  {
    id: 'qova',
    name: 'QOVA',
    industry: 'Global Capability Center Advisory',
    eyebrow: 'Brand Strategy, Identity, Mascot & Interactive Web UX',
    role: 'Creative Director & Design Strategist',
    deliverables: 'Brand Positioning, Logo & Visual Identity, Brand Guidelines (~22 Spreads), Mascot Design, Website UI/UX & Interactive Hero',
    headerImage: '/assets/clients/qova/brochures/qova_bg/page_01.jpg',
    bannerImage: '/assets/clients/banners/qova.webp',
    summary:
      'Building a newly launched Global Capability Center (GCC) advisory partner from scratch with quiet authority and human warmth—anchored by three clear brand pillars (Institutional Permanence, Architectural Precision, Operational Velocity), an upward-arrow identity in Deep Navy (#1A385C) and Muted Gold (#C1A767), a 22-page Brand Guidelines manual, a "Q"-shaped brand mascot, and an interactive website featuring a rotating US-to-India HTML globe.',
    swatches: ['#1A385C', '#C1A767', '#7A9A82', '#E4EDF5'],
    typeToken: 'Montserrat (Bold / SemiBold / Regular) · Google Sans Flex',
    accentColor: '#1A385C',
  },
  {
    id: 'stl',
    name: 'STL',
    industry: 'Fiber Optics & Telecom',
    eyebrow: 'International Expos, EGD, Fiber-Optics Visual Strategy & Emailers',
    role: 'Senior Graphic Designer & Design Strategist',
    deliverables:
      'International Expo Booth Graphics (Italy & Beyond), Environmental Graphic Design (EGD), Visual Language & Social Media, Emailers & Webpages',
    headerImage: '/assets/clients/stl/drive/socials.webp',
    bannerImage: '/assets/clients/banners/stl.webp',
    summary:
      'Putting STL’s global fiber-optics and subsea-cable leadership front and center at international expos (including Italy) and inside experience centers—powered by a kinetic light-streak and double-exposure visual language that carried cleanly across hardware-aware booth walls, EGD installations, guideline-compliant LinkedIn posts, scannable CRM emailers, and webpages.',
    swatches: ['#0A1F44', '#0072CE', '#38BDF8', '#FFFFFF'],
    typeToken: 'STL Global Brand Sans · High-Impact Expo Display Hierarchy',
    accentColor: '#0072CE',
  },
  {
    id: 'unbottle',
    name: 'Unbottle',
    industry: 'Lifestyle D2C',
    eyebrow: 'D2C Brand Direction, Alicia Souza Campaign & Lid Launch',
    role: 'Senior Art Director (Creative Direction — Client-Side)',
    deliverables:
      'Brand Direction & Social Strategy, Alicia Souza Campaign (Collab Webpage, Socials & Emailer), Lid Launch Campaign (Reels, Carousels, Stories & Emailer)',
    headerImage: '/assets/clients/unbottle/drive/campaign_1/first_image.webp?v=20261217',
    bannerImage: '/assets/clients/banners/unbottle.webp',
    summary:
      'Turning insulated, mix-and-match thermal water bottles into a "Pinteresty" lifestyle accessory—combining hands-on creative direction across the illustrated Alicia Souza artist collaboration campaign and the SportsLids Lid Launch campaign across web, social reels, and emailers.',
    swatches: ['#1F4D3B', '#E85D75', '#E9C46A', '#FAF9F6'],
    typeToken: 'Montserrat (Minimal Thin/Light Weights · Selective Bold Accents)',
    accentColor: '#1F4D3B',
  },
  {
    id: 'zendale',
    name: 'Zendale By A New Leaf',
    industry: 'Retreat & Plotted Real Estate',
    eyebrow: 'Naming, Brand Identity, Zen-Inspired Web UX, Print & Highway OOH',
    role: 'Creative Director & Design Strategist',
    deliverables:
      'Project Naming & Logo Identity, Landing Page UI/UX, Brochure & Double-Exposure Pamphlets, Highway Hoardings, On-Site Signage & Standees, Bilingual Performance Ads (English & Marathi)',
    headerImage: '/assets/clients/zendale/drive/brand_identity/logo.webp',
    bannerImage: '/assets/clients/banners/zendale.webp',
    summary:
      'Turning open plot land near Urse in the Sahyadri valley into a desirable second-home nature retreat—complete with original naming, a three-stone balance logo, a symmetrical Zen-inspired webpage with an opening-lotus USP reveal, turn-by-turn highway hoardings, on-site branding, and bilingual performance ads.',
    swatches: ['#1B5E7A', '#3B6E52', '#C5B89E', '#FAF9F6'],
    typeToken: 'Sophisticated Serif + Sans-Serif Combination',
    accentColor: '#3B6E52',
  },
  {
    id: 'amdocs',
    name: 'Amdocs',
    industry: 'Enterprise Software & Telecom',
    eyebrow: 'Social Media Visual Strategy, Photo Art Direction & Conceptual Hiring Campaigns',
    role: 'Senior Graphic Designer & Design Strategist',
    deliverables:
      'Social Media Strategy & Visual System, Internal Photo Retouching & Vignette Direction, Conceptual Recruitment Campaigns',
    headerImage: '/assets/clients/amdocs/drive/social_medai.webp?v=20261217',
    bannerImage: '/assets/clients/banners/amdocs.webp',
    summary:
      'Scaling a newly rolled-out, illustration-heavy London rebrand across Amdocs’ day-to-day social media—combining studio-grade vignette retouching to rescue raw internal photos, bespoke head-orbiting illustrations tied directly to copy, and clever hiring campaigns inspired by athletes and game shows.',
    swatches: ['#111111', '#D61664', '#F97316', '#00A99D'],
    typeToken: 'Amdocs Global Brand Typography',
    accentColor: '#D61664',
  },
  {
    id: 'ramayana',
    name: 'Ramayana Playing Cards',
    industry: 'Festive Packaging & Collectible Print',
    eyebrow: 'Concept Strategy, Custom 52-Card Illustration System & Festive Keepsake Design',
    role: 'Creative Director, Senior Graphic Designer, Design Strategist, Illustrator & Conceptualizer',
    deliverables:
      '52-Card Dual-Axis Narrative Architecture, Custom Minimal-Geometric Illustration System, Card-by-Card Micro-Stories, Companion Short-Story Booklet, Brand-Patterned Card Backs',
    headerImage: '/assets/clients/ramayana/drive/ramayana.webp',
    bannerImage: '/assets/clients/banners/ramayana.webp',
    liveUrl: 'https://packagingoftheworld.com',
    liveUrlLabel: 'Packaging of the World',
    summary:
      'Turning a Diwali client gift for Vibe Brand and Communications into a Packaging of the World–featured playable keepsake—building a 52-card storytelling system where every suit follows one central Ramayana figure and every matching rank aligns horizontally across characters, illustrated in a bespoke minimal-geometric style with micro-stories and a companion booklet.',
    swatches: ['#C8102E', '#F4A728', '#1D4ED8', '#111111'],
    typeToken: 'Editorial Story Caption Typography · Classic Playing-Card Indexing',
    accentColor: '#C8102E',
  },
  {
    id: 'tradekings',
    name: 'Trade Kings Group',
    industry: 'FMCG Conglomerate · Zambia',
    eyebrow: 'High-Velocity FMCG Content Engine, Storyboarding, Motion & AI Video Direction (16 Brands)',
    role: 'Creative Director, Design Strategist, Lead Execution & Copywriting',
    deliverables:
      '16-Brand Monthly Social & Motion Pipeline, Concept & Storyboard Direction, Multi-Category FMCG Video & Static Campaigns, AI-Generated Cultural Video Stories',
    headerImage: '/assets/clients/banners/tradekings.webp',
    bannerImage: '/assets/clients/banners/tradekings.webp',
    summary:
      'Building a smooth, repeatable creative pipeline for Zambia’s powerhouse FMCG conglomerate across 16 consumer brands—turning chaotic monthly deadlines into a calm, assembly-line rhythm of static campaigns, motion films, and culturally authentic AI-generated Zambian video stories.',
    swatches: ['#005A9C', '#0095D9', '#0B2942', '#FFFFFF'],
    typeToken: 'Multi-Brand FMCG Social & Motion Hierarchy',
    accentColor: '#005A9C',
  },
];

function slides(
  prefix: string,
  items: Array<string | Omit<MediaSlide, 'id'>>
): MediaSlide[] {
  return items.map((item, idx) =>
    typeof item === 'string'
      ? { id: `${prefix}-s-${idx}`, kind: 'image', caption: item }
      : { id: `${prefix}-s-${idx}`, kind: item.kind ?? 'image', ...item }
  );
}

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  // =========================================================================
  // 01 / SKORA
  // =========================================================================
  {
    id: 'skora-identity',
    brandId: 'skora',
    category: 'Brand Identity',
    tabLabel: 'Brand Identity & Stationery',
    title: 'Skora — Brand Identity & Stationery ("Smart Bhi. Heart Bhi.")',
    brief:
      'Skora already had the hard part figured out: toxin-free interior, exterior, and waterproof paints backed by a 10-year warranty on select products and a lifetime guarantee on exterior paint. The problem? Standing next to household giants like Asian Paints and Nerolac, almost nobody knew they existed. The brief was simple to say and hard to pull off—rebuild Skora from the ground up into a consumer brand with real shelf and street presence.',
    whatWeDid:
      'We kept the name Skora and built the positioning around "Smart Bhi. Heart Bhi." ("Smart with a Heart"). Drawing directly from the founder’s obsession with product quality, we anchored the logo in a heart—not a soft, greeting-card heart, though. We built it out of sharp, crystal-like facets and precise 45° cuts to signal smart technology, tucked a central shield inside for protection and warranty, and flooded it with bright paint colours. That thinking didn’t stop at the logo file: we carried it straight into stationery, including heart-shaped die-cut business cards and rounded-square executive cards, so even handing over a contact felt unmistakably Skora.',
    designSystem:
      'A faceted crystal-heart monogram and multi-colour wordmark built on 45° geometric cuts, custom die-cut stationery, and a colour-forward guideline system that deliberately steps away from sterile, industrial paint clichés.',
    swatches: ['#3E206D', '#F4A728', '#1CA9D8', '#D61664', '#E8731F'],
    typeToken: 'Geometric Sans · Sharp Terminal Cuts',
    scope: 'Brand Positioning, Logo Architecture, Die-Cut Stationery & Visual Identity',
    tags: ['Paint', 'Identity', 'Brand System'],
    media: slides('skora-identity', [
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_89fr3a89fr3a89fr_1.webp?v=20261217', caption: 'Skora Faceted Crystal-Heart Logo Mark' },
      { src: '/assets/clients/skora/drive/brand_identity/skora_bc_mock_up_option_4.webp', caption: 'Stationery & Heart Die-Cut Executive Card Mockup' },
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_89fr3a89fr3a89fr.webp?v=20261217', caption: 'Brand Stationery & Pattern Extensions 01' },
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_89fr3a89fr3a89fr_3.webp', caption: 'Brand Stationery & Pattern Extensions 03' },
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_sysnh3sysnh3sysn.webp?v=20261217', caption: 'Brand Collateral & Print Touchpoints 01' },
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_sysnh3sysnh3sysn_1.webp?v=20261217', caption: 'Brand Collateral & Print Touchpoints 02' },
      { src: '/assets/clients/skora/drive/brand_identity/gemini_generated_image_3u9j513u9j513u9j.webp?v=20261217', caption: 'Skora Faceted Crystal-Heart Identity & Brand Philosophy' },
    ]),
    link: 'https://packagingoftheworld.com/2019/05/smart-paints-with-heart.html',
  },
  {
    id: 'skora-packaging',
    brandId: 'skora',
    category: 'Packaging',
    tabLabel: 'Packaging',
    title: 'Skora — Character-Driven Paint Bucket Packaging',
    brief:
      'Every Indian household has the same unwritten rule: you never throw away a good paint bucket. Once it’s empty, it gets scrubbed out and promoted to permanent water-storage duty. Instead of fighting that habit, we decided to lean straight into it and earn a lasting spot in people’s homes.',
    whatWeDid:
      'Working alongside the copywriting team—who gave the product line distinct "Mr." personas (Mr. Perfect, Mr. Value, Mr. Brand Plus, and more)—we colour-coded the range (purple for interior, red for exterior, white for specialty/base) and gave each bucket a human twist. I treated every tin like a character’s head, designing expressive faces tailored to each persona. Then we added the punchline: every bucket shipped with plant seeds. Once the paint ran out, buyers could fill the bucket with soil, plant the seeds, and watch real greenery sprout out like hair on top of the character’s head.',
    designSystem:
      'Character-led packaging that turns standard industrial PVC buckets into keepsakes—turning everyday Indian bucket reuse into long-term, living word-of-mouth inside the home.',
    swatches: ['#D9232A', '#3E206D', '#FFFFFF'],
    typeToken: 'Expressive Character Display · Clean Packaging Sans',
    scope: 'Colour-Coded PVC Buckets, "Mr." Character Personas, Plant-Seed Reuse Concept',
    tags: ['Packaging', 'FMCG', 'Packaging of the World'],
    media: slides('skora-packaging', [
      { src: '/assets/clients/skora/drive/packaging/gemini_generated_image_aypz2daypz2daypz_1.webp?v=20261217', caption: 'Interior & Exterior Colour-Coded Character Bucket Lineup — Mr. Grande, Mr. Elegant, Mr. Perfect & Mr. Delight' },
      { src: '/assets/clients/skora/drive/packaging/gemini_generated_image_q078mjq078mjq078.webp?v=20261217', caption: 'Character Bucket Variant & Label Detail 01' },
      { src: '/assets/clients/skora/drive/packaging/gemini_generated_image_q078mjq078mjq078_1.webp', caption: 'Character Bucket Variant & Label Detail 02' },
      { src: '/assets/clients/skora/drive/packaging/gemini_generated_image_q078mjq078mjq078_2.webp?v=20261217', caption: 'Character Bucket Variant & Label Detail 03' },
    ]),
    link: 'https://packagingoftheworld.com/2019/05/smart-paints-with-heart.html',
  },
  {
    id: 'skora-brochures',
    brandId: 'skora',
    category: 'Collaterals',
    tabLabel: 'Brochures',
    title: 'Skora — Brand, Product & Franchisee Brochure Suite',
    brief:
      'Paint is supposed to bring walls to life, yet most paint brochures read like an appliance manual from 1998. Our job was to design brochures people genuinely wanted to flip through—lively and colour-rich, without ever tipping into childish.',
    whatWeDid:
      'We built three distinct brochures for three very different readers: a Brand Brochure covering Skora’s full story (how the paint is made, the factory, the people behind it, and the guarantees); a Product Brochure structured so buyers can scan key specs at a glance alongside real colour swatches matched as closely as possible to the physical paint shades; and a Franchisee / Distributor Brochure built for multi-brand dealers—packing area coverage, bucket litre sizes, protection specs, and performance numbers so they could pitch and hand it straight to walk-in customers. Across every spread, we paced gradients and tucked in subtle secondary visual hooks, designed around how much of a page people actually remember after turning it.',
    designSystem:
      'A careful balance between corporate credibility and expressive colour—pairing brushstroke display headings with a crisp, readable sans-serif body font and tactile swatch panels.',
    swatches: ['#3E206D', '#F4A728', '#1CA9D8', '#D61664', '#E8731F'],
    typeToken: 'Brushstroke Display (Headings) · Clean Corporate Sans-Serif (Body)',
    scope: 'Brand Brochure (64p), Product Brochure (60p), Franchisee / Distributor Brochure (24p)',
    tags: ['Brochures', 'Print', 'Interactive Flipbook'],
    media: slides('skora-brochures', [
      {
        kind: 'brochure',
        caption: 'Skora Brand Brochure (64 Pages) — Interactive Flippable Edition',
        brochureTitle: 'Skora Brand Brochure',
        brochureKindLabel: 'Flippable Brand Brochure',
        brochureLayout: 'book',
        brochureAspect: 0.71,
        brochurePages: pdfBrochurePages(
          '/assets/clients/skora/brochures/skora_brand_brochure_with_bleed_provision_lr_new',
          64,
          'Skora Brand Brochure'
        ),
      },
      {
        kind: 'brochure',
        caption: 'Skora Product Brochure (60 Pages) — Interactive Flippable Edition',
        brochureTitle: 'Skora Product Brochure',
        brochureKindLabel: 'Flippable Product Catalogue',
        brochureLayout: 'book',
        brochureAspect: 0.71,
        brochurePages: pdfBrochurePages(
          '/assets/clients/skora/brochures/skora_final_product_brochure_v2_lr_new',
          60,
          'Skora Product Brochure'
        ),
      },
      {
        kind: 'brochure',
        caption: 'Skora Franchisee & Distributor Brochure (24 Pages) — Interactive Flippable Edition',
        brochureTitle: 'Skora Franchisee & Distributor Brochure',
        brochureKindLabel: 'Flippable Franchisee Brochure',
        brochureLayout: 'book',
        brochureAspect: 0.71,
        brochurePages: pdfBrochurePages(
          '/assets/clients/skora/brochures/skora_franchisee_brochure',
          24,
          'Skora Franchisee Brochure'
        ),
      },
    ]),
    link: null,
  },
  {
    id: 'skora-billboards',
    brandId: 'skora',
    category: 'Digital marketing',
    tabLabel: 'Billboards (OOH)',
    title: 'Skora — Highway Billboards & Visual OOH',
    brief:
      'Nobody slows down on a highway to read a paragraph about paint chemistry. Out on fast roads, these hoardings had roughly two seconds to register—or become expensive wallpaper.',
    whatWeDid:
      'We paired the copywriters’ short, punchy lines ("Our Paint is Smart.", "Dream of a waterproof home?", "Never Paint Again.", "1st time in India — Lifetime Guarantee", and regional Marathi "पूर्वी / १० समस्या १ उपाय / नंतर") with self-explanatory paint visuals that still make sense even if you don’t read a single word. Oversized paint rollers sweeping bold white strokes across solid walls, the Lifetime Guarantee shield emblem, and the bucket lineup did the heavy lifting at a glance.',
    designSystem:
      'Stripped-back outdoor hierarchy—one unmistakable paint visual, high-contrast brand colours, and tight copy built for instant highway recall.',
    swatches: ['#3E206D', '#D9232A', '#F4A728', '#D61664', '#FFFFFF'],
    typeToken: 'Heavy Display Sans · OOH Instant Hierarchy',
    scope: 'Highway Billboards, Roller-Sweep Key Visuals, Regional Marathi OOH',
    tags: ['Billboards', 'OOH', 'Outdoor'],
    media: slides('skora-billboards', [
      { src: '/assets/clients/skora/drive/billboards/2a.webp', caption: 'Waterproof & Smart Paint OOH Series' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/skora/drive/billboards/biabillboard_gifs.mp4',
        poster: '/assets/clients/skora/drive/billboards/biabillboard_gifs_poster.jpg',
        caption: 'OOH Billboard Campaign Showcase Film 01',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/skora/drive/billboards/billboards_2.mp4',
        poster: '/assets/clients/skora/drive/billboards/billboards_2_poster.jpg',
        caption: 'OOH Billboard Campaign Showcase Film 02',
      },
    ]),
    link: null,
  },
  {
    id: 'skora-egd',
    brandId: 'skora',
    category: 'Collaterals',
    tabLabel: 'Office Branding (EGD)',
    title: 'Skora — Office Branding (Environmental Graphic Design)',
    brief:
      'Walking into a paint company’s office and seeing plain beige walls is a missed opportunity. Anyone stepping through Skora’s doors needed to feel the brand’s colour, confidence, and craft immediately.',
    whatWeDid:
      'We planned full Environmental Graphic Design (EGD) across the exact dimensions of Skora’s workspace: a Reception area with a 3D wall logo, a purple faceted-heart desk emblem, a geometric lattice partition, a real grass-hair bucket on display, and four USP banners positioned directly opposite the waiting sofa; a Products Showroom wall with stepped bucket displays and 3D feature callouts (WaterProof Shield, Elastomeric, Smooth Finish, Smart Cooling); and a Meeting Room wrapped in a SMART COLOURS swatch wall, a MULTI SURFACE tactile material wall, 3D wall-mounted bucket cutouts, and a faceted crystal-heart mirror.',
    designSystem:
      'Spatial brand translation—turning reception walls, showrooms, and meeting rooms into physical extensions of Skora’s swatches, packaging characters, and colour story.',
    swatches: ['#3E206D', '#F4A728', '#1CA9D8', '#D61664', '#E8731F'],
    typeToken: 'Clean Architectural Sans',
    scope: 'Reception, Products Showroom Wall, Swatch & Tactile Meeting Room EGD',
    tags: ['EGD', 'Office Branding', 'Spatial Design'],
    media: slides('skora-egd', [
      { src: '/assets/clients/skora/drive/egd/2_reception.webp', caption: 'Reception — 3D Wall Logo, Purple Heart Desk & Planted Grass-Hair Bucket' },
      { src: '/assets/clients/skora/drive/egd/1_meeting_room.webp', caption: 'Meeting Room — SMART COLOURS Swatch Wall & Faceted Heart Mirror' },
      { src: '/assets/clients/skora/drive/egd/5_meeting_room.webp', caption: 'Products Showroom — Stepped Buckets & 3D Feature Callouts' },
      { src: '/assets/clients/skora/drive/egd/6_meeting_room.webp', caption: 'Meeting Room — MULTI SURFACE Tactile Wall & 3D Bucket Cutouts' },
      { src: '/assets/clients/skora/drive/egd/logo_002_edited.webp', caption: 'Architectural 3D Skora Emblem Specification' },
    ]),
    link: null,
  },

  // =========================================================================
  // 02 / EQUINEXT
  // =========================================================================
  {
    id: 'equinext-identity',
    brandId: 'equinext',
    category: 'Brand Identity',
    tabLabel: 'Brand Positioning & Identity',
    title: 'EquiNext — "Make It EPIC" Positioning & Identity',
    brief:
      'EquiNext handles end-to-end process engineering—Consultation, Process Engineering, Cleanrooms, HVAC Systems, and Commissioning & Validation—for BioPharma, Nutraceutical, Semiconductor, and high-tech facilities, so clients can essentially step in, label, market, and sell. They already had an impressive client roster, but their positioning and visual identity didn’t match the scale or global seriousness of what they actually built.',
    whatWeDid:
      'We anchored the brand in "Make It EPIC" (Engineering & Process Integrated Consulting)—a line built to reflect large-scale execution in environments where a small mistake isn’t just a delay, it can be life-or-death. For the logo redesign, we kept the CEO’s original upward-growth arrow motif and housed it inside a molecular hexagon (a nod to pharma chemistry) shaped into the letter E. We paired corporate blue (#2460A8) with a bright pharma cyan-blue (#00C6FF) and Mulish sans-serif typography, then rolled the system out across business cards and letterheads.',
    designSystem:
      'A hexagonal molecular monogram, upward-arrow geometry, and a disciplined corporate-pharma palette built to earn instant trust with technical B2B decision-makers.',
    swatches: ['#2460A8', '#00C6FF', '#FFFFFF'],
    typeToken: 'Mulish Sans-Serif · Clear Technical Hierarchy',
    scope: 'Brand Positioning, Logo & Hexagonal E Mark, Brand Guidelines, Stationery',
    tags: ['B2B', 'Pharma', 'Brand Identity'],
    media: slides('equinext-identity', [
      { src: '/assets/clients/equinext/drive/brand_idenity/logo.webp', caption: 'EquiNext "Make It EPIC" Logo & Molecular Hexagon Mark' },
      { src: '/assets/clients/equinext/drive/brand_idenity/pattern_brand_idenity.webp', caption: 'Upward Growth Arrow & Molecular Brand Pattern System' },
      {
        kind: 'brochure',
        caption: 'EquiNext Brand Guidelines Manual (7 Spreads) — Interactive Flippable Edition',
        brochureTitle: 'EquiNext Brand Guidelines',
        brochureKindLabel: 'Interactive Brand Guidelines',
        brochureLayout: 'spread',
        brochureAspect: 16 / 9,
        brochurePages: pdfBrochurePages(
          '/assets/clients/equinext/brochures/equinext_brand_guidelines_prilimnary',
          7,
          'EquiNext Brand Guidelines'
        ),
      },
    ]),
    link: 'https://equinextsolution.com',
  },
  {
    id: 'equinext-web',
    brandId: 'equinext',
    category: 'Websites',
    tabLabel: 'Website',
    title: 'EquiNext — Global B2B Website (equinextsolution.com)',
    brief:
      'Global B2B buyers don’t have patience for clunky sites, and they definitely don’t trust gimmicks. EquiNext needed a website that felt modern and technically sharp while making dense engineering capabilities easy to explore without mental fatigue.',
    whatWeDid:
      'We designed equinextsolution.com around a signature mid-elevated stepped shape—just enough of a futuristic cue without turning into sci-fi—paired with dual navigation bars (separating regional presence across India, Germany & Africa from core capability paths) and foldable, scroll-driven animations to break up long technical reads. We art-directed real client cleanroom photos so every frame felt spotless, softly lit, and practically "fumigated." We also built a dedicated, flush-blue EPIC proposition page ("An EPIC Way To Bring Your Vision To Reality") centered on a radial "Making your Vision EPIC?" hub (understanding vision before defining processes, global equipment sourcing, thinking globally while acting locally), culminating in Our EPIC Oath.',
    designSystem:
      'Minimalist B2B web architecture combining stepped geometric dividers, spotless cleanroom photography, interactive radial storytelling, and generous whitespace.',
    swatches: ['#2460A8', '#00C6FF', '#FFFFFF'],
    typeToken: 'Mulish (700/600 Display · 400 Body)',
    scope: 'Website UI/UX, Dual Regional Navigation, EPIC Radial Hub, Cleanroom Art Direction',
    tags: ['Website', 'B2B', 'UI/UX'],
    media: slides('equinext-web', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/equinext/drive/wesbite/ebsite_homepage.mp4',
        poster: '/assets/clients/equinext/drive/wesbite/ebsite_homepage_poster.jpg',
        caption: 'equinextsolution.com — Homepage Live Interactive Scroll Walkthrough',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/equinext/drive/wesbite/website_ither_pages.mp4',
        poster: '/assets/clients/equinext/drive/wesbite/website_ither_pages_poster.jpg',
        caption: 'equinextsolution.com — Capabilities, EPIC & Global Pages Walkthrough',
      },
      { src: '/assets/clients/equinext/drive/wesbite/website_2.webp?v=20261217', caption: 'equinextsolution.com — Dual Regional Navigation & Stepped Geometry' },
      { src: '/assets/clients/equinext/drive/wesbite/website_3.webp?v=20261217', caption: '"An EPIC Way To Bring Your Vision To Reality" Radial Hub' },
      { src: '/assets/clients/equinext/drive/wesbite/webist_5.webp?v=20261217', caption: 'Responsive Laptop & Tablet Web Views' },
      { src: '/assets/clients/equinext/drive/wesbite/website_iconography.webp', caption: 'Custom Website Engineering Iconography System' },
      { src: '/assets/clients/equinext/drive/wesbite/website_illustrations.webp?v=20261217', caption: 'Process & Cleanroom Web Illustrations' },
    ]),
    link: 'https://equinextsolution.com',
  },
  {
    id: 'equinext-video',
    brandId: 'equinext',
    category: 'Long form videos',
    tabLabel: 'Brand & Explainer Videos',
    title: 'EquiNext — "Make It EPIC" Explainer & Capability Films',
    brief:
      'Explaining end-to-end pharma engineering and selling the "Make It EPIC" mindset are two very different jobs—one needs clear, grounded proof, the other needs pure momentum.',
    whatWeDid:
      'We directed two distinct films: first, a "Make It EPIC" Explainer Video combining voiceover, real proof of work, team highlights, and client testimonials to clearly unpack what EquiNext delivers at scale; second, a Brand Capability Video—a music-driven, no-voiceover kinetic typography piece where type locks directly into capability and technology visuals to keep viewers watching without a single slow beat.',
    designSystem:
      'Paced motion storytelling uniting clean corporate type, proof-led visuals, and tight rhythmic editing.',
    swatches: ['#2460A8', '#00C6FF', '#FFFFFF'],
    typeToken: 'Kinetic Corporate Sans',
    scope: 'Brand Capability Video, Explainer Video Direction, Kinetic Typography',
    tags: ['Explainer Video', 'Motion', 'Pharma'],
    media: slides('equinext-video', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/equinext/drive/explainer_video.mp4',
        poster: '/assets/clients/equinext/drive/explainer_video_poster.jpg',
        caption: 'EquiNext — "Make It EPIC" Brand & Capability Film',
      },
    ]),
    link: 'https://equinextsolution.com',
  },
  {
    id: 'equinext-social',
    brandId: 'equinext',
    category: 'Social Media Campaign',
    tabLabel: 'Social Media (LinkedIn)',
    title: 'EquiNext — Hygienic LinkedIn Design Language',
    brief:
      'Pharma and engineering leaders on LinkedIn scroll right past generic corporate fluff and walls of text. Every post had to look sharp, feel relevant, and get to the point.',
    whatWeDid:
      'We built a clean, almost "hygienic" LinkedIn visual system using corporate blues, the upward arrow pattern, glassmorphism, transparent layers, and crisp minimal copy. It scaled smoothly across capability spotlights, global validation standards (US FDA, EMA, WHO), team welcomes, World Pharmacists Day, and international expo launch campaigns including CPHI China and MENA.',
    designSystem:
      'A clean, minimalist LinkedIn grid balancing transparent overlays, authentic photography, and sharp typographic hooks.',
    swatches: ['#2460A8', '#00C6FF', '#FFFFFF'],
    typeToken: 'Clean B2B Sans',
    scope: 'LinkedIn Visual Language, Global Compliance Posts, Expo Launch Campaigns',
    tags: ['LinkedIn', 'Social Media', 'B2B'],
    media: slides('equinext-social', [
      { src: '/assets/clients/equinext/drive/social_media/socail_media_1.webp?v=20261217', caption: 'EquiNext LinkedIn Grid & Glassmorphic Layer System' },
      { src: '/assets/clients/equinext/drive/social_media/social_media_2.webp?v=20261217', caption: 'Mobile LinkedIn Feed — Regulatory & Capability Spotlights' },
      { src: '/assets/clients/equinext/drive/social_media/social_media_3.webp?v=20261217', caption: '"Future. Possible." & "Validate With Assurance" Campaigns' },
      { src: '/assets/clients/equinext/drive/social_media/spocial_media_3.webp?v=20261217', caption: 'Cleanroom Standards & Global Validation Carousel' },
      { src: '/assets/clients/equinext/drive/social_media/social_media_4.webp?v=20261217', caption: 'Pharma Engineering Insights & Mobile Mockup' },
    ]),
    link: 'https://equinextsolution.com',
  },
  {
    id: 'equinext-expos',
    brandId: 'equinext',
    category: 'Collaterals',
    tabLabel: 'Corporate Brochures & Expos',
    title: 'EquiNext — Corporate Brochures & International Expos',
    brief:
      'At packed international trade shows in Egypt, Italy, and beyond, nobody stops to study a cluttered booth wall. EquiNext needed print brochures and expo spaces that proved serious technical depth while respecting how people actually walk, pause, and talk in crowded halls.',
    whatWeDid:
      'We designed copy- and image-rich corporate brochures covering machinery, turnkey scope, leadership, past projects, roadmaps, and global reach—organizing heavy bullet points inside clean brand shapes and patterns so they stayed easy to scan. Across 3–4 international expos, we built modular, reusable booth panels anchored by instant-glance USPs (global country footprint and capability scale). Here’s the practical detail that paid off: we placed deeper-read information panels near high-dwell zones like the food and pantry area—where visitors actually stand still for a few minutes—while keeping expo meeting rooms calm with interior-blended graphics that inform quietly without shouting over negotiations.',
    designSystem:
      'Modular print and spatial booth systems planned around real crowd movement, dwell time, and quiet credibility.',
    swatches: ['#2460A8', '#00C6FF', '#64748B'],
    typeToken: 'Structured Editorial Sans',
    scope: 'Corporate Capability Brochure (24 Spreads), Modular International Expo Booths',
    tags: ['Brochures', 'International Expos', 'Print'],
    media: slides('equinext-expos', [
      {
        kind: 'brochure',
        caption: 'EquiNext Corporate Capability Brochure (24 Spreads) — Interactive Flippable Edition',
        brochureTitle: 'EquiNext Corporate Brochure',
        brochureKindLabel: 'Interactive Corporate Brochure',
        brochureLayout: 'spread',
        brochureAspect: 1.6,
        brochurePages: pdfBrochurePages(
          '/assets/clients/equinext/brochures/equinext_brochure_design_with_revision',
          24,
          'EquiNext Corporate Brochure'
        ),
      },
      { src: '/assets/clients/equinext/drive/expo.webp', caption: 'Modular International Trade Expo Booth & Meeting Room Graphics' },
    ]),
    link: 'https://equinextsolution.com',
  },

  // =========================================================================
  // 03 / TREVEX
  // =========================================================================
  {
    id: 'trevex-linkedin',
    brandId: 'trevex',
    category: 'Social Media Campaign',
    tabLabel: 'LinkedIn',
    title: 'Trevex — LinkedIn Organic & Editorial Campaigns',
    brief:
      'Operating in Dubai / UAE, Trevex works a bit like a verified "LinkedIn for SMEs"—offering verified business credibility profiles alongside Debt Recovery, Credit Reports, and trade-risk tools. Their core branding was already in place; the real challenge was cutting through a noisy LinkedIn feed to reach a very specific B2B audience without falling back on the same smiling-handshake stock photos everyone ignores.',
    whatWeDid:
      'We ditched generic corporate stock and moved to isometric illustrations—a format that lets you pack real workflow context into a single post. That helped us turn sharp, slightly uncomfortable B2B truths ("Potential defaulters reveal themselves before they miss a payment", "Cashflow prefers boring customers") into visuals people actually paused to read. We also tested long-form industry carousels (which drew strong niche feedback and grew both followers and engagement) and rolled out UAE-relevant seasonal creatives.',
    designSystem:
      'Custom isometric illustrations paired with direct B2B pain-point copy and a high-contrast navy and coral-red hierarchy.',
    swatches: ['#0B2942', '#E8502D', '#FFFFFF'],
    typeToken: 'Clean Modern Fintech Sans · LinkedIn Editorial Grid',
    scope: 'LinkedIn Organic Posts, Long-Form Industry Carousels, Isometric Visual System',
    tags: ['LinkedIn', 'Fintech', 'UAE', 'Editorial'],
    media: slides('trevex-linkedin', [
      { src: '/assets/clients/trevex/drive/linkedin/spocial_meida_1.webp', caption: 'Trevex LinkedIn Isometric Feed Grid Overview' },
      { src: '/assets/clients/trevex/drive/linkedin/social_media_1.webp?v=20261217', caption: 'LinkedIn Isometric Editorial Series 01' },
      { src: '/assets/clients/trevex/drive/linkedin/social_media_1_2.webp', caption: 'LinkedIn Isometric Editorial Series 02' },
      { src: '/assets/clients/trevex/drive/linkedin/social_media_3.webp?v=20261217', caption: 'Credit Risk & Buyer Behaviour Insight Post' },
      { src: '/assets/clients/trevex/drive/linkedin/social_media_4.webp?v=20261217', caption: '"Cashflow Prefers Boring Customers" Campaign Post' },
      { src: '/assets/clients/trevex/drive/linkedin/soial_media_6.webp?v=20261217', caption: 'SME Verification & Trade Trust Post' },
      { src: '/assets/clients/trevex/drive/linkedin/social_mdia_7.webp?v=20261217', caption: 'Commercial Debt Mediation Post' },
      { src: '/assets/clients/trevex/drive/linkedin/carousel_2.webp?v=20261217', caption: 'Long-Form Industry Carousel 01' },
      { src: '/assets/clients/trevex/drive/linkedin/carousle_3.webp?v=20261217', caption: 'Long-Form Industry Carousel 02' },
    ]),
    link: 'https://trevex.io/en-ae',
  },
  {
    id: 'trevex-paid',
    brandId: 'trevex',
    category: 'Digital marketing',
    tabLabel: 'Paid Ads',
    title: 'Trevex — Paid Performance Ads',
    brief:
      'Paid acquisition campaigns targeting UAE SME decision-makers needed to cut straight through a noisy feed and spell out repayment terms, credit checks, and invoice recovery in under a second.',
    whatWeDid:
      'For paid acquisition campaigns, we got client sign-off to scale up into larger, ultra-legible modern typography paired with focused isometric hooks—built strictly to stop the scroll on mobile without visual clutter.',
    designSystem:
      'High-legibility paid acquisition typography paired with a high-contrast navy and coral-red hierarchy.',
    swatches: ['#0B2942', '#E8502D', '#FFFFFF'],
    typeToken: 'Bold Modern Fintech Display (Scaled for Paid Acquisition)',
    scope: 'Static Performance Ads, Multi-Ratio Omni-Channel Banners',
    tags: ['Paid Ads', 'Performance', 'Fintech'],
    media: slides('trevex-paid', [
      { src: '/assets/clients/trevex/drive/bvanners.webp?v=20261217', caption: 'Trevex Paid Campaign Banners & Omni-Channel Overview' },
      { src: '/assets/clients/trevex/drive/performance_ads/performance_ad_1.webp', caption: 'High-Legibility Paid Acquisition Ad 01' },
      { src: '/assets/clients/trevex/drive/performance_ads/performance_ad_2.webp', caption: 'High-Legibility Paid Acquisition Ad 02' },
      { src: '/assets/clients/trevex/drive/performance_ads/performance_ad_3.webp?v=20261217', caption: 'High-Legibility Paid Acquisition Ad 03' },
      { src: '/assets/clients/trevex/drive/performance_ads/performance_ad_4.webp', caption: 'High-Legibility Paid Acquisition Ad 04' },
      { src: '/assets/clients/trevex/drive/performance_ads/performance_ad_5.webp', caption: 'High-Legibility Paid Acquisition Ad 05' },
    ]),
    link: 'https://trevex.io/en-ae',
  },
  {
    id: 'trevex-explainers',
    brandId: 'trevex',
    category: 'Long form videos',
    tabLabel: 'Explainer Videos',
    title: 'Trevex — Horizontal Explainer & Motion Films',
    brief:
      'Explaining B2B trade infrastructure and debt mediation to busy UAE business owners leaves zero room for vague visuals or confusing jumps between scenes.',
    whatWeDid:
      'Working closely with a motion graphic designer, I storyboarded and art-directed two 2D illustrated explainer videos: a Platform Explainer breaking down how Trevex works, and a Debt Recovery Explainer. We paired straightforward, literal 2D illustrations with a calm, trustworthy female voiceover, subtle brand patterns in the background, and continuous water-flow transitions—zero abrupt cuts, with every scene morphing smoothly into the next so the viewer never loses the thread. We then edited both films down into LinkedIn Shorts to keep them working on social.',
    designSystem:
      'Paced 2D motion storytelling anchored by seamless scene-to-scene transitions and voiceover-locked visual clarity.',
    swatches: ['#0B2942', '#E8502D', '#FFFFFF'],
    typeToken: 'Clean Motion Sans · Widescreen 16:9 Explainers',
    scope: 'Platform Explainer Film, Debt Mediation & Credit Risk Motion Explainers',
    tags: ['Explainer Videos', 'Motion', 'Fintech'],
    media: slides('trevex-explainers', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/explainer_video.mp4',
        poster: '/assets/clients/trevex/drive/explainer_video_poster.jpg',
        caption: 'Trevex — Complete Platform Explainer Film (1920×1080)',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/performance_ads/ad_1.mp4',
        poster: '/assets/clients/trevex/drive/performance_ads/ad_1_poster.jpg',
        caption: 'Trevex — Trade Credit & Credibility Motion Film (1920×1080)',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/performance_ads/ad_2.mp4',
        poster: '/assets/clients/trevex/drive/performance_ads/ad_2_poster.jpg',
        caption: 'Trevex — "Doubting a Buyer’s Creditworthiness?" Explainer Film (1920×1080)',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/performance_ads/ad_3.mp4',
        poster: '/assets/clients/trevex/drive/performance_ads/ad_3_poster.jpg',
        caption: 'Trevex — Credit Score & Risk Check Explainer Film (1920×1080)',
      },
    ]),
    link: 'https://trevex.io/en-ae',
  },
  {
    id: 'trevex-web',
    brandId: 'trevex',
    category: 'Websites',
    tabLabel: 'Landing Pages & Emailers',
    title: 'Trevex — Performance Landing Pages & Emailers',
    brief:
      'When a UAE SME owner clicks an ad about unpaid invoices or credit checks, they’re usually already stressed. Our landing pages and follow-up emailers had to take them from frustration to action cleanly, without making them scroll through a dissertation.',
    whatWeDid:
      'We designed two focused conversion landing pages alongside matching recovery emailers: TREVEX Debt Recovery Solutions opens with empathy rather than legalese ("When you need your money back without burning bridges", "Hope’s running low?"), walks through a 4-step mediation-first flow (Start Risk-Free → Initiate Tactfully → Engage with Care → Stay Informed), maps target roles inside a clean hexagonal diagram, and puts UAE expertise and zero upfront risk front and center. TREVEX Credit Reports leads with "Built on Real-time Payment Behaviour" (starting at $89 + VAT), lays out a clear side-by-side of the Basic Credit Report vs. Underwriter Report, maps the 5-business-day turnaround, and reinforces regulated DIFC/source-verified credibility.',
    designSystem:
      'A clean Problem → Solution → Proof conversion layout using alternating dark-navy and white bands with relatable isometric visuals.',
    swatches: ['#0B2942', '#E8502D', '#FFFFFF', '#F5F7FA'],
    typeToken: 'Fintech Sans · Conversion Landing Grid',
    scope: 'Debt Recovery & Credit Report Landing Pages, Recovery Emailers',
    tags: ['Landing Pages', 'CRO', 'Emailers', 'Fintech'],
    media: slides('trevex-web', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/perofmance_webpage/webpage_1.mp4',
        poster: '/assets/clients/trevex/drive/perofmance_webpage/webpage_1_poster.jpg',
        caption: 'TREVEX Credit Reports — Live Interactive Scroll Walkthrough',
      },
      { src: '/assets/clients/trevex/drive/perofmance_webpage/webpage_1_1.webp', caption: 'TREVEX Credit Reports — Full Landing Page Flow' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/trevex/drive/perofmance_webpage/webpage_2.mp4',
        poster: '/assets/clients/trevex/drive/perofmance_webpage/webpage_2_poster.jpg',
        caption: 'TREVEX Debt Recovery Solutions — Live Interactive Scroll Walkthrough',
      },
      { src: '/assets/clients/trevex/drive/emailers/emailer_1.webp', caption: 'B2B Recovery & Follow-Up Emailer 01' },
      { src: '/assets/clients/trevex/drive/emailers/mailer_2.webp', caption: 'B2B Recovery & Follow-Up Emailer 02' },
      { src: '/assets/clients/trevex/drive/emailers/gemini_generated_image_yqjcpjyqjcpjyqjc_1.webp', caption: 'Trevex Emailer & Mobile Experience Showcase' },
    ]),
    link: 'https://trevex.io/en-ae',
  },

  // =========================================================================
  // 04 / BHFL (BAJAJ HOUSING FINANCE LIMITED)
  // =========================================================================
  {
    id: 'bhfl-social',
    brandId: 'bhfl',
    category: 'Social Media Campaign',
    tabLabel: 'Social Media',
    title: 'BHFL — LinkedIn & Instagram Campaigns',
    brief:
      'Communicating Home Loans, Loan Against Property, Top-Up Loans, Quick Loans, Sambhav Home Loans, and government schemes (including ₹1.80 lakh interest subsidies) to a mass Indian audience comes with two realities: heavy numbers and strict corporate guidelines (fixed logo lockups, mandatory Bajaj Finserv / Housing Finance footers). The challenge was making posts feel warm and human without bending a single brand rule.',
    whatWeDid:
      'We ran both number-led and emotion-led campaigns across LinkedIn and Instagram (48-hour disbursal, 8,300+ approved projects), built 4–5 day festive series (Navratri, Diwali #HarGharKiKhushi, a conceptual Gandhi Jayanti Dandi-March key post, and Commonwealth Games), and designed conceptual hiring posts. Behind the scenes, we stuck to one strict rule: positive-only visuals. Every stock and AI image was carefully curated to reflect authentic Indian homes, clothing, and real family joy—because nobody buys a home loan for the interest rate alone; they buy it for the feeling of finally having their own place.',
    designSystem:
      'Strict alignment with Bajaj Housing Finance’s blue/navy grid and footer structure, softened by joyful, solution-first human photography.',
    swatches: ['#005EAC', '#002953', '#FFFFFF'],
    typeToken: 'Corporate Sans · Positive-First Social Grid',
    scope: 'LinkedIn & Instagram Statics, Festive Series, Conceptual Reels',
    tags: ['BFSI', 'Social Media', 'Home Loans'],
    media: slides('bhfl-social', [
      { src: '/assets/clients/bhfl/drive/socila_media/social_media_1.webp', caption: 'BHFL Commonwealth Games & National Pride Series' },
      { src: '/assets/clients/bhfl/drive/socila_media/social_media_2.webp?v=20261217', caption: 'Home Loan Milestones & Number-Led Social Series' },
      { src: '/assets/clients/bhfl/drive/socila_media/social_media_3.webp?v=20261217', caption: 'Gandhi Jayanti Dandi-March Conceptual Key Post' },
      { src: '/assets/clients/bhfl/drive/socila_media/social_media_4.webp?v=20261217', caption: 'Diwali #HarGharKiKhushi Festive Story Series' },
      { src: '/assets/clients/bhfl/drive/socila_media/social_media_5.webp?v=20261217', caption: '10,300+ Approved Projects & Product Suite' },
      {
        kind: 'video-group',
        caption: 'BHFL Social Media Reels — Campaign & Mental Health Trio (3 Vertical Videos)',
        videos: [
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_6.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_6_poster.jpg',
            caption: 'World Mental Health Day Film',
            aspectRatio: 1080 / 1350,
          },
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_7.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_7_poster.jpg',
            caption: 'Your Best Interest — Awareness Cut',
            aspectRatio: 1080 / 1350,
          },
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_8.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_8_poster.jpg',
            caption: 'Your Best Interest — Short Reel',
            aspectRatio: 1080 / 1350,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'BHFL Product & Fraud Awareness Reels — Trio 02 (3 Vertical Videos)',
        videos: [
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_9.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_9_poster.jpg',
            caption: 'Your Best Interest — Campaign Reel',
            aspectRatio: 1080 / 1350,
          },
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_10.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_10_poster.jpg',
            caption: 'Fake IDs & Loan Fraud Awareness Reel',
            aspectRatio: 1080 / 1350,
          },
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_11.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_11_poster.jpg',
            caption: '#InternationalMensDay — HOME Reel',
            aspectRatio: 1080 / 1350,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'BHFL Festive & Diwali Reels — Duo (2 Vertical Videos)',
        videos: [
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_12.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_12_poster.jpg',
            caption: '#HarGharKiKhushi — Diwali Prep Reel',
            aspectRatio: 1080 / 1350,
          },
          {
            videoSrc: '/assets/clients/bhfl/drive/socila_media/social_media_13.mp4',
            poster: '/assets/clients/bhfl/drive/socila_media/social_media_13_poster.jpg',
            caption: 'Festive Ownership Story Reel',
            aspectRatio: 1080 / 1350,
          },
        ],
      },
    ]),
    link: 'https://bajajhousingfinance.in',
  },
  {
    id: 'bhfl-videos',
    brandId: 'bhfl',
    category: 'Long form videos',
    tabLabel: 'Long-Form Event Films',
    title: 'BHFL — Auditorium Synergy & Year-End Event Films',
    brief:
      'Leadership summits, B2B corporate gatherings, and annual stakeholder reviews need big-screen, auditorium-grade films celebrating massive crore milestones and future roadmaps—and somehow, the brief almost always lands with a 1-to-3-day deadline.',
    whatWeDid:
      'We delivered two flagship event films under serious clock pressure: the Synergy Video (for a major corporate and potential B2B customer event), pulled off on a 1–2 day turnaround (first draft on Day 1, final lock on Day 2) by breaking the film into modular 10–15 second blocks, splitting animation across multiple motion designers simultaneously, smartly integrating ready-made assets, and keeping Account Management, Client, and Design on a tight feedback loop; and the Year-End Annual Review Video (for CEOs, stakeholders, leadership, employees, and sales teams), celebrating crores achieved, branch milestones, awards, sales wins, and next-year projections on a 2–3 day deadline—curating footage hand-in-hand with the client, pulling in cross-functional team support, and splitting rendering across two computers before stitching it together at full auditorium resolution.',
    designSystem:
      'Widescreen corporate motion pairing bold milestone typography, real team celebration footage, and high-energy musical pacing.',
    swatches: ['#005EAC', '#002953', '#FFFFFF'],
    typeToken: 'Bold Presentation Sans · Auditorium Motion',
    scope: 'Synergy Auditorium Film, Year-End Annual Review Film, High-Speed Motion Pipeline',
    tags: ['Event Videos', 'Auditorium', 'BFSI'],
    media: slides('bhfl-videos', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/bhfl/drive/long_form_video.mp4',
        poster: '/assets/clients/bhfl/drive/long_form_video_poster.jpg',
        caption: 'BHFL — Long-Form Corporate Event & Annual Review Film (1920×1080)',
      },
    ]),
    link: 'https://bajajhousingfinance.in',
  },
  {
    id: 'bhfl-emailers',
    brandId: 'bhfl',
    category: 'Collaterals',
    tabLabel: 'Emailers & Print',
    title: 'BHFL — Emailers & Print Handouts',
    brief:
      'BHFL’s internal and customer emailers (plus occasional print handouts) are packed with regulatory, risk, and property-validation details. Left as plain text, they read like legal notices—and brand guidelines leave zero wiggle room to reinvent the template.',
    whatWeDid:
      'We broke dense topics—like 6 Pillars of Strong Operational Risk Management and Buy a Resale Property with Confidence (covering Seller Verification, Property Validation, Certified True Copy, Agreement Assistance, and Escrow Protection)—into scannable, well-paced layouts using crisp wave dividers, clear card containers, contrasting icon pills, and plenty of breathing room so readers could actually digest the information.',
    designSystem:
      'Clean, modular email and handout layouts that turn heavy informational copy into easy reads while staying 100% compliant with Bajaj brand rules.',
    swatches: ['#005EAC', '#002953', '#E8502D', '#FAF9F6'],
    typeToken: 'Corporate Sans · Modular Email Grid',
    scope: 'Modular CRM & Internal Emailers, Print Handouts',
    tags: ['Emailers', 'Print', 'BFSI'],
    media: slides('bhfl-emailers', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/bhfl/drive/emailers/emailer_1.mp4',
        poster: '/assets/clients/bhfl/drive/emailers/emailer_1_poster.jpg',
        caption: '6 Pillars of Operational Risk Management — Scroll Walkthrough',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/bhfl/drive/emailers/emailer_2.mp4',
        poster: '/assets/clients/bhfl/drive/emailers/emailer_2_poster.jpg',
        caption: 'Buy a Resale Property with Confidence — Emailer Walkthrough',
      },
      { src: '/assets/clients/bhfl/drive/emailers/emailer_2.webp?v=20261217', caption: 'Resale Property Validation — Desktop & Mobile Emailer' },
    ]),
    link: 'https://bajajhousingfinance.in',
  },

  // =========================================================================
  // 05 / KEC INTERNATIONAL (RPG GROUP)
  // =========================================================================
  {
    id: 'kec-brochures',
    brandId: 'kec',
    category: 'Collaterals',
    tabLabel: 'Brand & Civil Brochures',
    title: 'KEC International — Brand & Civil Brochures',
    brief:
      'KEC International builds massive infrastructure—Power Transmission, Cables, Solar, Railways, Substations, and Civil works—across 100 countries, often in brutal, hard-to-reach terrains. Yet corporate EPC brochures have a bad habit of feeling as heavy as the concrete they pour. KEC needed flagship print pieces that carried real authority without putting readers to sleep.',
    whatWeDid:
      'We designed the Main Brand Brochure ("Building the World of Tomorrow") and a dedicated Civil Brochure, balancing bold, large-format site photography with KEC’s three-colour logo palette, custom iconography, and bespoke illustrations whenever real site photos weren’t available. Every spread was built around one simple test: a single glance at the headline and visual should immediately tell you what KEC builds and make you want to read the rest.',
    designSystem:
      'Clean corporate editorial grids pairing multi-sector photography, sharp geometric colour accents, and custom technical illustrations.',
    swatches: ['#004B8D', '#00AEEF', '#E31E24', '#F5C400'],
    typeToken: 'Corporate Editorial Sans · Multi-Sector Print Grid',
    scope: 'Main Brand Brochure (9p), Civil Infrastructure Brochure (16 Spreads)',
    tags: ['Brochures', 'EPC', 'Print', 'Interactive Flipbook'],
    media: slides('kec-brochures', [
      {
        kind: 'brochure',
        caption: 'KEC Main Brand Brochure (9 Pages) — Interactive Flippable Edition',
        brochureTitle: 'KEC International — Main Brand Brochure',
        brochureKindLabel: 'Interactive Brand Brochure',
        brochureLayout: 'book',
        brochureAspect: 0.71,
        brochurePages: pdfBrochurePages(
          '/assets/clients/kec/brochures/final_brochure_copy_2',
          9,
          'KEC Brand Brochure'
        ),
      },
      {
        kind: 'brochure',
        caption: 'KEC Civil Infrastructure Brochure (16 Spreads) — Interactive Flippable Edition',
        brochureTitle: 'KEC International — Civil Infrastructure Brochure',
        brochureKindLabel: 'Interactive Civil Brochure',
        brochureLayout: 'spread',
        brochureAspect: 1.5,
        brochurePages: pdfBrochurePages(
          '/assets/clients/kec/brochures/kec_civil_k',
          16,
          'KEC Civil Brochure'
        ),
      },
      {
        src: '/assets/clients/kec/drive/brochure_a4_mockup_set_2_avelina_studio.webp',
        caption: 'KEC A4 Print Brochure Spreads Showcase',
      },
    ]),
    link: null,
  },
  {
    id: 'kec-expos',
    brandId: 'kec',
    category: 'Collaterals',
    tabLabel: 'Delhi Expo Handouts',
    title: 'KEC International — Delhi Expo Sector Handouts',
    brief:
      'At a massive Delhi Expo, visitors collect dozens of flyers and toss most of them by the exit. KEC needed quick, sector-specific handouts people could pick up and understand in seconds.',
    whatWeDid:
      'We created a unified 6-sheet handout series (Power Transmission, Civil, Cables, Solar, Railways, Substations) anchored by upward-growth arrows and unmistakable construction symbolism (diagonal yellow-and-black caution-stripe accents). Each sheet paired bold vertical titles and site photography with ultra-legible specs and global proof points ("Appreciated for accelerated project delivery globally").',
    designSystem:
      'A high-legibility expo sheet system combining sector hero photography, caution-stripe dividers, and scannable bulleted proof points.',
    swatches: ['#004B8D', '#00AEEF', '#F5C400', '#FFFFFF'],
    typeToken: 'Bold Display Sans · High-Legibility Expo Print',
    scope: '6-Sector Delhi Expo Handout Series, Construction Visual Coding',
    tags: ['Expo Handouts', 'Print', 'EPC'],
    media: slides('kec-expos', [
      {
        src: '/assets/clients/kec/drive/aa.webp',
        caption: 'Delhi Expo Handouts — Power T&D, Civil, Cables, Solar, Railways & Substations',
      },
    ]),
    link: null,
  },
  {
    id: 'kec-merch',
    brandId: 'kec',
    category: 'Packaging',
    tabLabel: 'Employee Merch (Mug)',
    title: 'KEC International — Continuous-Line Employee Merch Mug',
    brief:
      'Slapping a company logo on a white coffee mug is easy—and usually ends up at the back of the office cupboard. Internal merch for RPG / KEC needed an actual idea celebrating their engineering footprint in an everyday object people would enjoy using.',
    whatWeDid:
      'We designed a custom RPG / KEC ceramic mug wrapped in a continuous thin single-line drawing—one unbroken line connecting all of KEC’s sectors (sun/energy, transmission towers, cables, solar panels, civil skyline, and a small human smiley) paired with "Unleash Talent • Touch Lives • Out Perform".',
    designSystem:
      'Continuous single-line wrap-around illustration accented with KEC’s primary blue, cyan, red, and yellow palette.',
    swatches: ['#004B8D', '#00AEEF', '#E31E24', '#F5C400'],
    typeToken: 'Condensed Corporate Sans · Merch Spec',
    scope: 'Continuous Single-Line Mug Illustration, Ceramic Print Specs',
    tags: ['Merch', 'Illustration', 'Internal Branding'],
    media: slides('kec-merch', [
      { src: '/assets/clients/kec/drive/1.webp', caption: 'RPG / KEC Employee Event Mug — "Unleash Talent" Front View' },
      { src: '/assets/clients/kec/drive/10.webp', caption: 'KEC Event Mug — "Outperform & Smile" Back View' },
      { src: '/assets/clients/kec/drive/2.webp', caption: 'Continuous Single-Line Sector Wrap — "Touch Lives"' },
      { src: '/assets/clients/kec/drive/3.webp', caption: 'Ceramic Mug Detail Angle 03' },
      { src: '/assets/clients/kec/drive/4.webp', caption: 'Ceramic Mug Detail Angle 04' },
      { src: '/assets/clients/kec/drive/5.webp', caption: 'Ceramic Mug Detail Angle 05' },
      { src: '/assets/clients/kec/drive/6.webp', caption: 'Ceramic Mug Detail Angle 06' },
    ]),
    link: null,
  },

  // =========================================================================
  // 06 / KANSAI NEROLAC PAINTS
  // =========================================================================
  {
    id: 'nerolac-storefront',
    brandId: 'nerolac',
    category: 'Websites',
    tabLabel: 'Amazon Storefront & Festive',
    title: 'Kansai Nerolac — Amazon Brand Storefront & Festive Banners',
    brief:
      'Paint buckets are already loud and brightly multi-coloured. Put them on busy, rainbow-coloured Amazon backgrounds and the product immediately clashes or disappears—and on mobile screens, cramped banners become unreadable fast.',
    whatWeDid:
      'We redesigned the Kansai Nerolac Amazon Brand Storefront across Emulsions, Primers, Wood Solutions, Waterproofing Solutions, and festive campaigns ("Ghar Ki Raunak Badhaye" / Diwali). We framed layouts with Nerolac’s signature magenta/crimson brand curves and placed every tin on clean, minimalist podiums so the product always stayed the hero. Smaller banners were stripped back to stay sharp and effortless to read on phone screens.',
    designSystem:
      'Clean e-commerce layouts pairing Nerolac’s curved brand framing, neutral minimalist podiums, and decluttered mobile-first typography.',
    swatches: ['#E50051', '#002953', '#FFFFFF', '#E5E7EB'],
    typeToken: 'Clean E-Commerce Sans · Storefront Banner Grid',
    scope: 'Amazon Brand Storefront, Festive Diwali Banners, Minimalist Product Podiums',
    tags: ['Amazon Storefront', 'E-Commerce', 'Diwali'],
    media: slides('nerolac-storefront', [
      { src: '/assets/clients/nerolac/drive/amazon_banner.webp', caption: 'Kansai Nerolac — Amazon Storefront Hero & Category Banners' },
      { src: '/assets/clients/nerolac/drive/amazon_banner_2.webp?v=20261217', caption: '"Ghar Ki Raunak Badhaye" Festive & Emulsions Banners' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/nerolac/drive/code_generated_image_1.mp4',
        poster: '/assets/clients/nerolac/drive/code_generated_image_1_poster.jpg',
        caption: 'Kansai Nerolac — Amazon Brand Storefront Full Scroll Experience',
      },
    ]),
    link: null,
  },
  {
    id: 'nerolac-aplus',
    brandId: 'nerolac',
    category: 'Digital marketing',
    tabLabel: 'Amazon Thumbnails & A+',
    title: 'Kansai Nerolac — Amazon Thumbnails & A+',
    brief:
      'Buying paint online comes with natural hesitation—you can’t pry open a tin or quiz a local shopkeeper. Across 20+ SKUs (including Perma NoHeat, Exterior Primer, and Suraksha Plus), every product page had to prove both technical protection and how good the walls would look, all within seconds.',
    whatWeDid:
      'Before touching layouts, we grounded the overhaul of 20+ product thumbnails, A+ modules, and SEO copy in Amazon shopper-behaviour research. We then envisioned and art-directed AI-generated lifestyle and technical scenes so buyers grasp the core USP without reading a word: Exterior SKUs visually show harsh sun, infrared reflection, heat reduction, rain, and anti-peeling shields; Interior SKUs showcase aspirational, spotless rooms paired with clear toxin-free, kid-safe, wipeable-wall proof.',
    designSystem:
      'Instant-read Amazon A+ cards and PDP thumbnails pairing bold USP headers, crisp icon callouts, and high-contrast product-in-context scenes.',
    swatches: ['#E50051', '#FFFFFF', '#002953'],
    typeToken: 'High-Legibility Sans · Amazon A+ & PDP Grid',
    scope: 'Shopper Research, Amazon A+ Modules & 20+ Product Thumbnails',
    tags: ['Amazon A+', 'Amazon Thumbnails', 'E-Commerce'],
    media: slides('nerolac-aplus', [
      { src: '/assets/clients/nerolac/drive/thumbnails_1.webp', caption: 'Perma NoHeat — Heat-Reduction & IR Reflection PDP Thumbnail & Gallery' },
      { src: '/assets/clients/nerolac/drive/thumbnails_2.webp', caption: 'Exterior Primer — Anti-Peeling & Weather Shield Thumbnail Suite' },
      { src: '/assets/clients/nerolac/drive/thumbnails_5.webp', caption: 'Suraksha Plus — Exterior Durability & Colour Protection Gallery' },
    ]),
    link: null,
  },

  // =========================================================================
  // 07 / EUREKA FORBES
  // =========================================================================
  {
    id: 'eureka-festive',
    brandId: 'eureka',
    category: 'Digital marketing',
    tabLabel: 'The Festive Campaign',
    title: 'Eureka Forbes — Grand Festive Campaign (360° D2C Rollout)',
    brief:
      'A household D2C giant spanning Water Purifiers, Air Purifiers, Vacuum Cleaners, and Commercial Water Purifiers runs relentless festive and category pushes—which means hundreds of creatives on tight timelines, strict category colour codes, and careful celebrity brand-ambassador PR rules.',
    whatWeDid:
      'We built a smart, fast-moving template system that cascaded cleanly from D2C website banners (campaign → category → single-SKU promo pricing) into Meta Ads (1200×1200, 1080×1920, 1200×628), Google Ads, Emailers, Push Notifications, WhatsApp creatives, and motion GIFs/videos. One practical workflow trick saved hours: we structured files natively in Photoshop from day one so any static creative could be animated quickly without rebuilding from scratch. We also art-directed each category’s mood distinctly—framing Air Purifiers in bright, airy rooms with open hair, soft whites, and cool icy-blue tones to evoke instant freshness—while respecting celebrity PR guidelines and keeping offers and hero SKUs unmistakable.',
    designSystem:
      'Channel-wide D2C performance templates strictly colour-coded by product line—Water Purifier Blue, Air Purifier Bluish-Green, Vacuum Cleaner Orange, and Commercial Deep Blue.',
    swatches: ['#0072CE', '#009B9F', '#F97316', '#0B3D91'],
    typeToken: 'High-Conversion Performance Sans · Promo-First Hierarchy',
    scope: 'Grand Festive Sale 360° Banners, Meta/Google Motion Ads, CRM Emailers & Push',
    tags: ['Festive Campaign', 'D2C', 'Performance Ads', 'Motion GIFs'],
    media: slides('eureka-festive', [
      { src: '/assets/clients/eureka/drive/the_festive_campaign/logo_first_sldie_of_the_campaign.webp', caption: 'Eureka Forbes Grand Festive Sale — Campaign Identity Mark' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/homepage_abnner_and_range_banners.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/homepage_abnner_and_range_banners_poster.jpg',
        caption: 'Grand Festive Sale — D2C Homepage & Range Banners',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/media_creative_range.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/media_creative_range_poster.jpg',
        caption: 'Grand Festive Sale — Multi-Category Meta & Google Ads',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/media_creative_smore_range.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/media_creative_smore_range_poster.jpg',
        caption: 'Grand Festive Sale — Extended Range Performance Ads',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/media_creatives_single.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/media_creatives_single_poster.jpg',
        caption: 'Grand Festive Sale — Single-SKU Promo Motion Creatives',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/eamiler.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/eamiler_poster.jpg',
        caption: 'Grand Festive Sale — CRM Emailer Sequence 01',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/emailers_2.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/emailers_2_poster.jpg',
        caption: 'Grand Festive Sale — CRM Emailer Sequence 02',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/opush_noitification.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/opush_noitification_poster.jpg',
        caption: 'Push Notifications & WhatsApp D2C Creatives',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_festive_campaign/slides.mp4',
        poster: '/assets/clients/eureka/drive/the_festive_campaign/slides_poster.jpg',
        caption: 'Full Multi-Channel Campaign Rollout Matrix',
      },
    ]),
    link: null,
  },
  {
    id: 'eureka-big-exchange',
    brandId: 'eureka',
    category: 'Digital marketing',
    tabLabel: 'The Big Exchange',
    title: 'Eureka Forbes — The Big Exchange Campaign',
    brief:
      'Eureka Forbes’ flagship trade-in event—The Big Exchange (anchored alongside Ganesh Chaturthi festive offers)—needed a bold, unmistakable exchange proposition driving rapid upgrades across water and air purifiers.',
    whatWeDid:
      'I designed the end-to-end visual kit for The Big Exchange: crafting the campaign key lockup, Ganesh Chaturthi special storefront banners, desktop and mobile homepage takeovers, range-level performance creatives, and single-SKU upgrade banners engineered for instant price-and-exchange clarity.',
    designSystem:
      'Trade-in conversion system uniting bold offer hierarchy, festive regional warmth, and category-coded product framing.',
    swatches: ['#0B3D91', '#0072CE', '#F97316', '#FFFFFF'],
    typeToken: 'High-Conversion Performance Sans · Exchange Offer Hierarchy',
    scope: 'The Big Exchange Key Visual, Storefront Takeovers, Ganesh Chaturthi & Performance Ads',
    tags: ['The Big Exchange', 'D2C', 'Performance Ads', 'E-Commerce'],
    media: slides('eureka-big-exchange', [
      { src: '/assets/clients/eureka/drive/the_big_ecxchange/main_image_first_image.webp', caption: 'The Big Exchange — Campaign Key Mark' },
      { src: '/assets/clients/eureka/drive/the_big_ecxchange/homepage_banners.webp?v=20261217', caption: 'The Big Exchange — Homepage Desktop & Mobile Banners' },
      { src: '/assets/clients/eureka/drive/the_big_ecxchange/ganesh_chaturthi_banner.webp?v=20261217', caption: 'The Big Exchange — Ganesh Chaturthi Special D2C Banner' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_big_ecxchange/media_creatives_range.mp4',
        poster: '/assets/clients/eureka/drive/the_big_ecxchange/media_creatives_range_poster.jpg',
        caption: 'The Big Exchange — Range Media Creatives',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_big_ecxchange/meduia_creatives_single_sku.mp4',
        poster: '/assets/clients/eureka/drive/the_big_ecxchange/meduia_creatives_single_sku_poster.jpg',
        caption: 'The Big Exchange — Single-SKU Media Creatives',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/eureka/drive/the_big_ecxchange/single_sku_banners.mp4',
        poster: '/assets/clients/eureka/drive/the_big_ecxchange/single_sku_banners_poster.jpg',
        caption: 'The Big Exchange — Category & Offer Banners',
      },
    ]),
    link: null,
  },
  {
    id: 'eureka-landing',
    brandId: 'eureka',
    category: 'Websites',
    tabLabel: 'Free-Demo Landing Pages',
    title: 'Eureka Forbes — Free-Demo Landing Pages & Cross-Sell',
    brief:
      'Big-ticket appliances like Air Purifiers and Commercial Water Purifiers (for offices, factories, and residential buildings) don’t usually sell on impulse—they convert when a prospect can book a Free Demo in seconds without hunting for a hidden form.',
    whatWeDid:
      'We designed clean, focused conversion landing pages (covering Air Purifier and Commercial Water Purifier journeys) with lead-capture forms placed directly upfront, clear product benefits, and uncluttered lifestyle visuals. We also wove in smart cross-sell touchpoints—like introducing Vacuum Cleaners to Air Purifier visitors—so buyers discovered relevant companion products naturally while making their decision.',
    designSystem:
      'Minimalist, form-forward D2C landing page layouts balancing fast demo bookings with natural cross-category discovery.',
    swatches: ['#0072CE', '#009B9F', '#0B3D91', '#FFFFFF'],
    typeToken: 'Clean D2C Web Sans',
    scope: 'Air Purifier & Commercial Free-Demo Landing Pages, Cross-Sell UX',
    tags: ['Landing Pages', 'CRO', 'D2C'],
    media: slides('eureka-landing', [
      { src: '/assets/clients/eureka/drive/desktop_1.webp', caption: 'Air Purifier Free-Demo Landing Page — Lead Form Upfront & Cross-Sell Flow' },
    ]),
    link: null,
  },

  // =========================================================================
  // 08 / QOVA
  // =========================================================================
  {
    id: 'qova-identity',
    brandId: 'qova',
    category: 'Brand Identity',
    tabLabel: 'Brand Identity & Guidelines',
    title: 'QOVA — Brand Positioning, Identity & Guidelines',
    brief:
      'QOVA operates in the Global Capability Center (GCC) space—helping international companies set up end-to-end operations in India. For a newly launched advisory firm, the challenge is earning instant authority, capability, and seriousness from overseas executives, without looking like every other corporate-blue consulting deck they’ve already seen this week.',
    whatWeDid:
      'I led the creative direction and design strategy from positioning through rollout, grounding the brand in three clear pillars: Institutional Permanence (the visual weight and stability of sovereign funds and global conglomerates, skipping short-lived trends), Architectural Precision (clean geometric alignment, mathematical balance, zero ambiguity), and Operational Velocity (controlled forward momentum that drives growth without losing discipline). For the custom logotype, we connected the V and A into an upward growth arrow—a motif that doubles as QOVA’s core brand pattern. We paired Deep Navy (#1A385C) and Muted Gold (#C1A767) with secondary tones Sage Green (#7A9A82) and Light Mist (#E4EDF5), set in Montserrat (Bold, SemiBold, Regular) for strong headings and Google Sans Flex as the supporting typeface. To keep every future touchpoint tight, I authored a 22-page Brand Guidelines manual spelling out logo do’s and don’ts, iconography, typography, photography, illustration style, design elements, value proposition, the three pillars, vision, and mission.',
    designSystem:
      'An executive GCC visual identity backed by a 22-page Brand Guidelines manual uniting the V/A growth-arrow motif, disciplined geometry, and the Deep Navy + Muted Gold palette.',
    swatches: ['#1A385C', '#C1A767', '#7A9A82', '#E4EDF5'],
    typeToken: 'Montserrat (Bold / SemiBold / Regular) · Google Sans Flex',
    scope: 'Brand Strategy, Logotype & Arrow Motif, Full Brand Governance Manual',
    tags: ['Brand Identity', 'Brand Guidelines', 'GCC Advisory'],
    media: slides('qova-identity', [
      {
        kind: 'brochure',
        caption: 'QOVA Brand Identity System — Complete Governance & Visual Infrastructure Manual',
        brochureTitle: 'QOVA Brand Guidelines',
        brochureKindLabel: 'Interactive Brand Guidelines',
        brochureLayout: 'spread',
        brochureAspect: 16 / 9,
        brochurePages: pdfBrochurePages(
          '/assets/clients/qova/brochures/qova_bg',
          22,
          'QOVA Brand Guidelines'
        ),
      },
    ]),
    link: null,
  },
  {
    id: 'qova-mascot',
    brandId: 'qova',
    category: 'Brand Identity',
    tabLabel: 'Mascot Design',
    title: 'QOVA — "Q"-Sculpted Brand Mascot',
    brief:
      'Serious B2B operations partners can easily come across as cold and distant. QOVA wanted a human touchpoint that built warmth and recall without making an enterprise advisory firm look unserious.',
    whatWeDid:
      'We conceptualized and designed a custom QOVA Brand Mascot sculpted directly out of the letter "Q" and dressed in QOVA’s signature Deep Navy (#1A385C) and Muted Gold (#C1A767). By balancing an expressive, approachable silhouette with clean geometric proportions, the mascot adds personality to brand touchpoints without ever drifting into cartoonish territory.',
    designSystem:
      'A geometric "Q"-derived brand character built to bring warmth and instant memorability into B2B communications.',
    swatches: ['#1A385C', '#C1A767'],
    typeToken: 'Brand Mascot System (Governed by QOVA Brand Guidelines)',
    scope: 'Mascot Concept, Geometric Construction, Merch & Touchpoint Application',
    tags: ['Mascot Design', 'Brand Identity', 'Merch'],
    media: slides('qova-mascot', [
      { src: '/assets/clients/qova/brochures/qova_bg/page_21.jpg', caption: 'QOVA Tactile Brand Tokens & Gold-Rimmed Emblems' },
      { src: '/assets/clients/qova/brochures/qova_bg/page_22.jpg', caption: 'QOVA Executive Merchandise, Stationery & Brand Touchpoints' },
      { src: '/assets/clients/qova/brochures/qova_bg/page_20.jpg', caption: 'Deep Navy & Muted Gold Gradient Language' },
    ]),
    link: null,
  },
  {
    id: 'qova-web',
    brandId: 'qova',
    category: 'Websites',
    tabLabel: 'Website & Interactive UX',
    title: 'QOVA — Interactive GCC Website & US-to-India Globe UX',
    brief:
      'International buyers exploring an India GCC setup are often navigating unfamiliar territory. Dump walls of consulting text on them and they bounce; oversimplify it and you lose credibility.',
    whatWeDid:
      'We directed and designed QOVA’s live website (which continues to evolve) around clarity and purposeful interaction. Right at the top, we built an interactive HTML rotating Earth banner (created using AI + HTML) mapping live US-to-India connection points. As visitors scroll through denser topics, locked/pinned scroll headings hold the section title in place while the supporting copy moves—keeping readers oriented without having to scroll back up to remember where they are. We linked Industries ↔ Services directly, softened the layout with rounded cards for approachability, and used hover-reveal descriptions (showing only card headings by default) so the page stays crisp instead of turning into a wall of text.',
    designSystem:
      'Scroll-anchored B2B web design pairing the interactive US–India globe hero, QOVA arrow-pattern accents, soft rounded cards, and progressive hover-reveal copy.',
    swatches: ['#1A385C', '#C1A767', '#7A9A82', '#E4EDF5'],
    typeToken: 'Montserrat (Bold / SemiBold / Regular) · Google Sans Flex',
    scope: 'Interactive US–India HTML Globe Hero, Pinned Scroll UX, Hover-Reveal Cards',
    tags: ['Website', 'Interactive UX', 'GCC'],
    media: slides('qova-web', [
      { src: '/assets/clients/qova/brochures/qova_bg/page_03.jpg', caption: '"We Build Capability. You Build Advantage." — Core Web Positioning' },
      {
        kind: 'comparison',
        caption: 'QOVA Digital Architecture — Uncluttered Hover-Reveal & US–India Globe Experience',
        comparison: {
          beforeLabel: 'Typical GCC Consulting Site',
          afterLabel: 'QOVA Interactive Experience',
          beforeTitle: 'Dense Walls of Corporate Text',
          beforeSub: 'Generic consulting blue templates burying service pathways in static copy.',
          beforeBullets: ['Static flat stock banners', 'Unanchored scrolling text walls', 'Disconnected Industry & Service lists'],
          afterTitle: 'US–India Rotating HTML Globe & Pinned UX',
          afterSub: 'Deep Navy (#1A385C) & Muted Gold (#C1A767) with progressive hover-reveal cards.',
          afterBullets: ['Live AI+HTML rotating US–India Earth', 'Locked headings while copy scrolls', 'Connected Industries ↔ Services matrix'],
          accent: '#C1A767',
        },
      },
      { src: '/assets/clients/qova/brochures/qova_bg/page_18.jpg', caption: 'Structural Imagery & Executive Photography System' },
    ]),
    link: null,
  },

  // =========================================================================
  // 09 / STL
  // =========================================================================
  {
    id: 'stl-expos',
    brandId: 'stl',
    category: 'Collaterals',
    tabLabel: 'International Expos',
    title: 'STL — International Expo Booth Graphics (Italy & Beyond)',
    brief:
      'At packed international telecom expos (including in Italy), booth graphics have to communicate fiber-optic speed and scale from across the hall—while working around physical booth hardware. Add cross-border execution, and you also have to bridge Indian and Italian print and file specifications before anything goes to press.',
    whatWeDid:
      'I led the design strategy and creation for STL’s large-format expo booth graphics (brochures and pamphlets were handled separately), leaning into bold, long-range light-streak visuals paired with minimal, high-impact copy. We mapped every panel directly against the real booth structure so TV screens, hardware, and furniture never chopped through key visuals or headlines (a surprisingly common expo disaster). We also researched and aligned India–Italy print specifications upfront so production ran cleanly without last-minute surprises.',
    designSystem:
      'Hardware-aware spatial expo graphics combining high-speed light visuals, tight copy, and cross-border print precision.',
    swatches: ['#0A1F44', '#0072CE', '#38BDF8', '#FFFFFF'],
    typeToken: 'STL Global Brand Sans · High-Impact Expo Display Hierarchy',
    scope: 'FTTH Italy Expo Booth Graphics, Cross-Border Print Specs',
    tags: ['Expos', 'Italy', 'Telecom'],
    media: slides('stl-expos', [
      { src: '/assets/clients/stl/drive/ftth_expo_stall_images_real/img_20220523_wa0007.webp', caption: 'STL FTTH Expo Booth (Italy) — Hardware-Aware Illuminated Wall Graphics' },
      { src: '/assets/clients/stl/drive/ftth_expo_stall_images_real/img_20220523_wa0006.webp', caption: 'FTTH Expo Stall — Front Fiber-Optic Elevation & Screens' },
      { src: '/assets/clients/stl/drive/ftth_expo_stall_images_real/img_20220523_wa0008.webp', caption: 'FTTH Expo Booth — Side Architecture & Light-Streak Graphics' },
    ]),
    link: null,
  },
  {
    id: 'stl-egd',
    brandId: 'stl',
    category: 'Collaterals',
    tabLabel: 'EGD (Environmental Graphic Design)',
    title: 'STL — Office & Experience Center Environmental Graphic Design (EGD)',
    brief:
      'The office itself started off pretty plain and simple. The goal was straightforward: turn flat, forgettable walls into living, branded spaces that felt unmistakably STL—all while staying inside strict global brand guidelines.',
    whatWeDid:
      'We put every available wall, corridor, glass partition, and meeting room to work without ever bending STL’s brand rules. Instead of relying on text-heavy panels—which get distracting fast when people are actually trying to work—we leaned into visual storytelling: lively wall doodles and bold brand graphics planned right around the office’s real seating areas and viewing angles. Every wall was mapped to what sits directly in front of visitors waiting in the seating zone or teams working at their desks, so the space feels energetic and alive without pulling focus.',
    designSystem:
      'Visual-first Environmental Graphic Design tailored to seating areas, desk viewing angles, and expressive brand-compliant wall graphics.',
    swatches: ['#0A1F44', '#0072CE', '#38BDF8', '#FFFFFF'],
    typeToken: 'STL Global Brand Sans · Architectural Environmental Scale',
    scope: 'Office & Experience Center Walls, Entrance Corridors, Glass & Meeting Room EGD',
    tags: ['EGD', 'Environmental Graphic Design', 'Spatial'],
    media: slides('stl-egd', [
      { src: '/assets/clients/stl/drive/egd/code_generated_image_11.webp', caption: 'STL Office & Experience Center — Back Wall Environmental Graphics' },
      { src: '/assets/clients/stl/drive/egd/code_generated_image_12.webp', caption: 'STL Office — Left Wall & Spatial Brand Integration' },
      { src: '/assets/clients/stl/drive/egd/code_generated_image_14.webp', caption: 'Digital Networks Integrator Feature Wall' },
      { src: '/assets/clients/stl/drive/egd/code_generated_image_15.webp', caption: 'STL Entrance Corridor Framed Graphics' },
      { src: '/assets/clients/stl/drive/egd/code_generated_image_17.webp', caption: 'Glass & Door Environmental Branding' },
      { src: '/assets/clients/stl/drive/egd/code_generated_image_18.webp', caption: 'STL Meeting Room Environmental Graphics' },
    ]),
    link: null,
  },
  {
    id: 'stl-social',
    brandId: 'stl',
    category: 'Social Media Campaign',
    tabLabel: 'Social Media',
    title: 'STL — Fiber-Optic Light-Streak Visual Language & Social Media',
    brief:
      'Working inside strict global brand guidelines doesn’t leave much room to improvise—which makes it very easy for LinkedIn feeds to start looking repetitive, even when you’re talking about next-gen tech like AR/VR and IT infrastructure.',
    whatWeDid:
      'Collaborating with a focused design team, account manager, and copywriters, we developed a kinetic light-streak and double-exposure photography language—inspired by long-exposure car headlights on a night highway. Those fast-moving rays of light served as a direct visual metaphor for data flying through fiber-optic cables, blended cleanly with cities, people, and live events. Applied across LinkedIn, it kept every post sharp, modern, and easy to digest without bending a single brand rule.',
    designSystem:
      'A double-exposure light-streak visual metaphor expressing fiber-optic speed strictly inside STL’s global brand guardrails.',
    swatches: ['#0A1F44', '#0072CE', '#38BDF8', '#FFFFFF'],
    typeToken: 'STL Global Brand Sans · Clean Social Editorial Grid',
    scope: 'Light-Streak Double Exposure Visual Language, Social Media Campaigns',
    tags: ['Social Media', 'Visual Language', 'Telecom'],
    media: slides('stl-social', [
      { src: '/assets/clients/stl/drive/socials.webp', caption: 'STL Social Media Campaign System — Light-Streak & Subsea Fiber Visuals' },
    ]),
    link: null,
  },
  {
    id: 'stl-crm',
    brandId: 'stl',
    category: 'Websites',
    tabLabel: 'Emailers & Webpages',
    title: 'STL — Modular Emailers & FTTH Webpages',
    brief:
      'Enterprise CRM emailers come with dense technical copy and multi-level stakeholder approvals—a combination that usually turns emails into intimidating text documents nobody finishes reading.',
    whatWeDid:
      'We designed modular CRM emailers (alongside supporting webpages) focused on getting the most out of tight space without crowding the page. Using disciplined typographic hierarchy, clean geometric containers, logical grouping, and deliberate breathing room, we made heavy technical sends fast to scan and easy for stakeholders to sign off on.',
    designSystem:
      'A modular B2B CRM grid combining structured geometric framing, generous whitespace, and clear typographic hierarchy.',
    swatches: ['#0A1F44', '#0072CE', '#FFFFFF'],
    typeToken: 'STL Global Brand Sans · Clean Enterprise Email & Web Grid',
    scope: 'Modular Enterprise Emailers, FTTH Event Webpages',
    tags: ['Emailers', 'Webpages'],
    media: slides('stl-crm', [
      {
        kind: 'video',
        videoSrc: '/assets/clients/stl/drive/webpage_for_ftth.mp4',
        poster: '/assets/clients/stl/drive/webpage_for_ftth_poster.jpg',
        caption: 'STL FTTH Expo Webpage — Interactive Scroll Walkthrough',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/stl/drive/emailer_1.mp4',
        poster: '/assets/clients/stl/drive/emailer_1_poster.jpg',
        caption: 'Enterprise Emailer Architecture 01',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/stl/drive/emailer_ftth.mp4',
        poster: '/assets/clients/stl/drive/emailer_ftth_poster.jpg',
        caption: 'STL FTTH Event Emailer 02',
      },
    ]),
    link: null,
  },

  // =========================================================================
  // 10 / UNBOTTLE
  // =========================================================================
  {
    id: 'unbottle-collab',
    brandId: 'unbottle',
    category: 'Websites',
    tabLabel: 'Alicia Souza Campaign',
    title: 'Unbottle — Alicia Souza Artist Collaboration Campaign',
    brief:
      'Almost nobody buys an Unbottle because they don’t already own a water bottle. For Unbottle’s limited collaboration with renowned illustrator Alicia Souza—featuring her custom artwork printed directly on the bottles—every digital touchpoint had to feel genuinely "Alicia Souza" without losing "Unbottle."',
    whatWeDid:
      'We created a dedicated collaboration webpage, launch emailer, and bespoke social media visual language that blended Alicia Souza’s signature illustrative charm (with her permission and close creative alignment) with Unbottle’s minimal Montserrat typography and clean product framing. Around the drop, we designed playful, engagement-led social formats—including interactive "Spot the Difference" and visual-puzzle posts—alongside supporting D2C webpages featuring Bloom, Ele-Happy, and Few Of My Favourite Things.',
    designSystem:
      'A co-branded artist-collab digital and social system balancing custom surface illustration with Unbottle’s clean D2C layout framework.',
    swatches: ['#E85D75', '#FAF9F6', '#E9C46A', '#1F4D3B'],
    typeToken: 'Montserrat (Minimal Thin/Light Weights · Paired with Alicia Souza Illustration)',
    scope: 'Co-Branded Webpage, Social Launch Grid, Engagement Posts & Launch Emailer',
    tags: ['Alicia Souza', 'Artist Collaboration', 'Webpages', 'Social Media'],
    media: slides('unbottle-collab', [
      { src: '/assets/clients/unbottle/drive/campaign_1/first_image.webp?v=20261217', caption: 'Unbottle × Alicia Souza — Illustrated Bottle Collection Hero' },
      { src: '/assets/clients/unbottle/drive/campaign_1/frame_1410103618.webp', caption: 'Unbottle × Alicia Souza — "Bottoms Up To A Better Planet" Webpage' },
      { src: '/assets/clients/unbottle/drive/campaign_1/socials.webp', caption: 'Unbottle × Alicia Souza — Illustrated Collection Grid & Stories' },
      { src: '/assets/clients/unbottle/drive/campaign_1/social_media.webp', caption: 'Collab Social Posts — Bloom, Ele-Happy & Few Of My Favourite Things' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/unbottle/drive/campaign_1/emailer.mp4',
        poster: '/assets/clients/unbottle/drive/campaign_1/emailer_poster.jpg',
        caption: 'Unbottle × Alicia Souza — Collaboration Launch Emailer',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/unbottle/drive/campaign_1/webpage.mp4',
        poster: '/assets/clients/unbottle/drive/campaign_1/webpage_poster.jpg',
        caption: 'Unbottle — Storefront & Personalisation Webpage Walkthrough',
      },
    ]),
    link: null,
  },
  {
    id: 'unbottle-lifestyle',
    brandId: 'unbottle',
    category: 'Social Media Campaign',
    tabLabel: 'Lid Launch Campaign',
    title: 'Unbottle — SportsLids Lid Launch Campaign',
    brief:
      'Unbottle already had a great carry-around bottle—but we spotted a clear gap: it didn’t quite fit an athletic, sporty persona. Plenty of active people wanted to carry the brand, just not with a screw-cap you have to twist all the way open mid-workout. Stepping into that sporty audience was brand-new territory for us, making the whole launch a genuine experiment.',
    whatWeDid:
      'We introduced two new sipper-style SportsLids built to snap open quickly so you can drink straight from them without unscrewing the whole lid—turning the everyday Unbottle into something gym- and sport-friendly. To get the launch right for an audience we were still getting to know, we ran a dedicated photoshoot and real-world testing with people using the lids hands-on. From there, we built the campaign creatives—videos, GIFs, Instagram carousels, Stories, and static emailers—around one practical job: showing clearly how the lids work, how smoothly they plug onto the bottle, and how easy it is to flip, sip, and go.',
    designSystem:
      'A sleek, demo-first launch system combining quick-action product videos, GIFs, and clean emailers built to introduce Unbottle to an athletic audience.',
    swatches: ['#1F4D3B', '#E9C46A', '#111111', '#FAF9F6'],
    typeToken: 'Montserrat (Minimal Thin/Light Weights · Selective Bold Accents)',
    scope: 'SportsLids Launch Reels, Sneak Peek Videos, Social Carousels, Stories & Launch Emailer',
    tags: ['Lid Launch', 'D2C', 'Reels', 'Social Media'],
    media: slides('unbottle-lifestyle', [
      {
        kind: 'video-group',
        caption: 'SportsLids Launch Reels — Vertical Social Video Trio',
        videos: [
          {
            videoSrc: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sp1_gif.mp4',
            poster: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sp1_gif_poster.jpg',
            caption: 'SportsLids Motion Teaser',
            aspectRatio: 1080 / 1920,
          },
          {
            videoSrc: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sp_sneekpeek.mp4',
            poster: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sp_sneekpeek_poster.jpg',
            caption: 'SportsLids Sneak Peek',
            aspectRatio: 1080 / 1080,
          },
          {
            videoSrc: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sportslidslaunchoffer.mp4',
            poster: '/assets/clients/unbottle/drive/campaign_2/launch_videos/sportslidslaunchoffer_poster.jpg',
            caption: 'SportsLids Launch Offer Reel',
            aspectRatio: 1080 / 1920,
          },
        ],
      },
      { src: '/assets/clients/unbottle/drive/campaign_2/social_media_post.webp', caption: 'SportsLids — Flip-Cap Carousel Post Series' },
      { src: '/assets/clients/unbottle/drive/campaign_2/socials_story.webp', caption: 'SportsLids — Instagram Stories Launch Sequence' },
      {
        kind: 'video',
        videoSrc: '/assets/clients/unbottle/drive/campaign_2/emailer.mp4',
        poster: '/assets/clients/unbottle/drive/campaign_2/emailer_poster.jpg',
        caption: 'SportsLids — Launch Offer Emailer',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/unbottle/drive/banner_image.mp4',
        poster: '/assets/clients/unbottle/drive/banner_image_poster.jpg',
        caption: 'Unbottle — 24 Hrs Cold / 12 Hrs Hot Multi-Colour Bottle Banner',
      },
    ]),
    link: null,
  },

  // =========================================================================
  // 11 / ZENDALE BY A NEW LEAF
  // =========================================================================
  {
    id: 'zendale-identity',
    brandId: 'zendale',
    category: 'Brand Identity',
    tabLabel: 'Naming & Stone Logo',
    title: 'Zendale — Naming, Positioning & Three-Stone Balance Logo',
    brief:
      'Tucked off the expressway corridor near Urse—just outside Pune and a couple of hours from Mumbai—with the Sahyadri mountain range ahead and a river behind, A New Leaf’s open plot land had a great setting. What it didn’t have was an identity that separated it from dozens of generic "NA plots available" real-estate listings.',
    whatWeDid:
      'We positioned the project as a calm nature sanctuary and farmhouse retreat—an antidote to Mumbai and Pune city chaos where families can breathe and kids can grow up closer to nature. We coined the name Zendale (blending Zen calm with Dale valley charm) and designed the logo in Blue (the river) and Green (Sahyadri foliage) using three balancing stones to capture Zen harmony and life balance. We paired it with a refined Serif + Sans-Serif font combination chosen for quiet confidence and understated luxury.',
    designSystem:
      'A mindful nature-retreat identity built around symmetry, balanced proportions, refined serif + sans typography, and the three-stone Blue & Green Zendale mark.',
    swatches: ['#1B5E7A', '#3B6E52', '#C5B89E', '#FAF9F6'],
    typeToken: 'Sophisticated Serif + Sans-Serif Combination',
    scope: 'Project Naming, Three-Stone Balance Logo, Stationery & Merch System',
    tags: ['Naming', 'Brand Identity', 'Real Estate'],
    media: slides('zendale-identity', [
      { src: '/assets/clients/zendale/drive/brand_identity/logo.webp', caption: 'Zendale By A New Leaf — Three-Stone Balance Primary Logo' },
      { src: '/assets/clients/zendale/drive/brand_identity/lkogo_construction.webp', caption: 'Logo Construction & Proportion Grid' },
      { src: '/assets/clients/zendale/drive/brand_identity/stationary.webp', caption: 'Complete Zen Stationery Suite' },
      { src: '/assets/clients/zendale/drive/brand_identity/buisness_card.webp', caption: 'Embossed Three-Stone Business Cards' },
      { src: '/assets/clients/zendale/drive/brand_identity/envelope.webp', caption: 'Brand Envelopes & Print Collateral' },
      { src: '/assets/clients/zendale/drive/brand_identity/tote_bag.webp?v=20261217', caption: 'Sanctuary Visitor Canvas Tote Bag' },
    ]),
    link: null,
  },
  {
    id: 'zendale-web',
    brandId: 'zendale',
    category: 'Websites',
    tabLabel: 'Zen Website Experience',
    title: 'Zendale — Symmetrical Zen Website Experience',
    brief:
      'Most real-estate landing pages shout at you with flashing badges and cramped popups. Zendale’s site had to do the exact opposite—make visitors feel calmer in the first three seconds while still delivering location proof, USPs, landscape renders, and brochure downloads.',
    whatWeDid:
      'We designed a quietly paced webpage pairing calm blues, earthy soil tones, bamboo silhouettes, and parallel Zen sand-garden line patterns. Instead of loud edge-to-edge full bleeds, we deliberately gave hero and banner images breathing margins to create symmetry and visual stillness. Key scroll moments featured a Sahyadri mountain range cutout, an animated opening lotus flower whose petals sequentially revealed Zendale’s USPs, architectural landscape renders, lifestyle amenities, and clean brochure downloads.',
    designSystem:
      'A symmetrical, margin-framed web layout pairing meditating lotus-petal USP reveals, Sahyadri mountain cutouts, and Zen sand-line dividers.',
    swatches: ['#1B5E7A', '#3B6E52', '#C5B89E'],
    typeToken: 'Sophisticated Serif + Sans-Serif Combination',
    scope: 'Responsive Sanctuary Landing Page, Lotus-Petal USP Reveal, Symmetrical Grid',
    tags: ['Website', 'UI/UX', 'Real Estate'],
    media: slides('zendale-web', [
      { src: '/assets/clients/zendale/drive/website/website.webp', caption: 'Zendale Landing Page — Symmetrical Margin Framing & Nature Hero' },
      { src: '/assets/clients/zendale/drive/website/website_2.webp', caption: 'Desktop, Tablet & Mobile — Opening Lotus USP Reveal & Amenity Flow' },
    ]),
    link: null,
  },
  {
    id: 'zendale-print-ooh',
    brandId: 'zendale',
    category: 'Collaterals',
    tabLabel: 'Print, Site & Highway OOH',
    title: 'Zendale — Brochure, Site Recce Branding, Highway OOH & Bilingual Ads',
    brief:
      'The Mumbai–Pune highway is packed with competing real-estate hoardings, and Zendale had to speak to two very different buyer groups: urban professionals dreaming of weekend quiet, and local Maharashtrian families and investors.',
    whatWeDid:
      'We started on the ground with an on-site recce at Urse, mapping pathway banners, standees, and directional signage around the sales office so visitors felt the calm of Zendale before anyone even started a sales pitch. For print, we designed a lifestyle- and pricing-led brochure alongside pamphlets anchored by a double-exposure portrait of a peaceful man with his eyes closed and a lush forest inside his mind ("nature in mind = inner peace"). On the highway, instead of wasting expensive billboard space on generic slogans, we turned the hoardings into live navigation landmarks—telling drivers exactly how close the next turn-off was from that specific billboard, paired with an approachable starting price anchor (₹1,200/sq. ft., with entry plots around ₹38–39 Lakhs). Online, we launched AI-envisioned performance ads (yoga, nature, waterside calm) tailored separately in English (for Mumbai/Pune urban buyers) and Marathi (for affluent regional locals).',
    designSystem:
      'A multi-channel acquisition suite spanning double-exposure Zen print, on-site spatial signage, turn-by-turn highway OOH, and persona-split bilingual ads.',
    swatches: ['#1B5E7A', '#3B6E52', '#1F2937', '#C5B89E'],
    typeToken: 'Sophisticated Serif + Sans-Serif Combination',
    scope: 'Interactive Brochure (9 Spreads), Highway Landmarks, On-Site Signage, Bilingual Ads',
    tags: ['Brochure', 'Highway OOH', 'Site Branding', 'Bilingual Ads'],
    media: slides('zendale-print-ooh', [
      {
        kind: 'brochure',
        caption: 'Zendale By A New Leaf — Sanctuary Brochure (9 Spreads) Interactive Edition',
        brochureTitle: 'Zendale Sanctuary Brochure',
        brochureKindLabel: 'Interactive Sanctuary Brochure',
        brochureLayout: 'spread',
        brochureAspect: 2.0,
        brochurePages: pdfBrochurePages(
          '/assets/clients/zendale/brochures/zendale_brochure',
          9,
          'Zendale Brochure'
        ),
      },
      { src: '/assets/clients/zendale/drive/brochure_mockup.webp', caption: 'Zendale Printed Brochure Spreads & Sanctuary Map Mockup' },
      { src: '/assets/clients/zendale/drive/sitre_branding/billboard.webp', caption: 'Mumbai–Pune Expressway Turn-Off Landmark Hoarding' },
      { src: '/assets/clients/zendale/drive/sitre_branding/hoaridng.webp', caption: 'English & Marathi Bilingual Highway Performance Hoardings' },
      { src: '/assets/clients/zendale/drive/sitre_branding/hoaridng_1.webp', caption: 'On-Site Billboard — "A Tranquil Escape in Meditation & Nature Therapy"' },
      { src: '/assets/clients/zendale/drive/sitre_branding/standees.webp', caption: 'Sales Office Standees & Site Directional System' },
      { src: '/assets/clients/zendale/drive/sitre_branding/handout_flyer.webp', caption: 'Double-Exposure Forest-in-Mind Flyer & Print Leave-Behind' },
    ]),
    link: null,
  },

  // =========================================================================
  // 12 / AMDOCS
  // =========================================================================
  {
    id: 'amdocs-social',
    brandId: 'amdocs',
    category: 'Social Media Campaign',
    tabLabel: 'Brand-Consistent Social',
    title: 'Amdocs — Single-Subject Illustration & Vignette Social System',
    brief:
      'Fresh off a major global rebrand out of London, Amdocs arrived with a bold, illustration-heavy visual language built around one focused human subject surrounded by expressive, copy-linked illustrations. Looks great in a brand book—much harder to maintain every week on social media when real internal and employee photos show up unevenly lit, candid, or far from studio-ready.',
    whatWeDid:
      'We translated Amdocs’ global visual system into an everyday LinkedIn and social engine. We stuck firmly to the single-subject focal rule, designing bespoke illustrations orbiting around each subject’s head and silhouette so the artwork directly echoed the post’s headline. Behind the scenes, a huge part of the craft was photo rescue: heavy retouching, calibrated vignette framing, and careful illustration scaling that turned casual internal snapshots into cohesive, campaign-grade visuals.',
    designSystem:
      'A single-subject editorial social grid uniting dark vignette framing, custom copy-driven orbital illustrations, and strict global brand fidelity.',
    swatches: ['#111111', '#D61664', '#F97316', '#00A99D'],
    typeToken: 'Amdocs Global Brand Typography',
    scope: 'Global Rebrand Rollout, Photo Retouching, Copy-Linked Orbital Illustrations',
    tags: ['Social Media', 'Enterprise Tech', 'Art Direction'],
    media: slides('amdocs-social', [
      { src: '/assets/clients/amdocs/drive/social_medai.webp?v=20261217', caption: '"Make It Amazing" — Retouched Single-Subject & Orbital Illustration System' },
      { src: '/assets/clients/amdocs/drive/sm_4.webp?v=20261217', caption: '"Give Thanks / Give Time / Give a Break to Earth" — Multi-Card Series' },
      { src: '/assets/clients/amdocs/drive/sm_5.webp', caption: 'Amdocs Global Sustainability & Culture Social Carousels' },
    ]),
    link: null,
  },
  {
    id: 'amdocs-hiring',
    brandId: 'amdocs',
    category: 'Social Media Campaign',
    tabLabel: 'Concept-Led Hiring',
    title: 'Amdocs — Concept-Led Lateral Hiring Campaigns',
    brief:
      'Standard "We’re Hiring" graphics disappear instantly in enterprise tech feeds. Amdocs needed recruitment posts that actually stopped strong talent mid-scroll without stepping outside their new rebrand.',
    whatWeDid:
      'I led the concept strategy and design strategy to turn routine hiring briefs into sharp, lateral conceptual campaigns—drawing unexpected parallels to athletes and game shows instead of repeating generic corporate perks—and executed every idea in Amdocs’ signature focal-subject + bespoke-illustration visual grammar.',
    designSystem:
      'Concept-first recruitment campaigns pairing lateral pop-culture metaphors (sports and game shows) with Amdocs’ focal-subject illustration language.',
    swatches: ['#111111', '#D61664', '#F97316', '#00A99D'],
    typeToken: 'Amdocs Global Brand Typography · Concept-First Headline Hierarchy',
    scope: 'Lateral Recruitment Concepts, Athletes & Game-Show Parallels, Social Feeds',
    tags: ['Employer Branding', 'Hiring Campaigns', 'Social Media'],
    media: slides('amdocs-hiring', [
      { src: '/assets/clients/amdocs/drive/sm_2.webp', caption: 'Concept-Led Hiring Series — Sports & Game-Show Narrative Hooks' },
      { src: '/assets/clients/amdocs/drive/sm_3.webp', caption: 'Amdocs Recruitment Feed — LinkedIn & Instagram Showcase' },
    ]),
    link: null,
  },

  // =========================================================================
  // 13 / RAMAYANA PLAYING CARDS
  // =========================================================================
  {
    id: 'ramayana-narrative',
    brandId: 'ramayana',
    category: 'Packaging',
    tabLabel: 'Ramayan Playing Cards',
    title: 'Ramayan Playing Cards — Dual-Axis 52-Card Storytelling System',
    brief:
      'Diwali celebrates the spirit and victory of the Ramayana, yet most corporate Diwali hampers are forgotten by the time the dry fruits run out. Created internally as Vibe Brand and Communications’ festive gift for clients, we wanted to make an interactive keepsake people would actually play with, talk about, and hold onto for years.',
    whatWeDid:
      'We reimagined a standard 52-card deck as a playable, interconnected epic. We assigned the four suits to the four pivotal figures who shape the Ramayana—Hearts for Ram, Spades for Ravan, Diamonds for Dashrath, and Clubs for Sugriv—and built a two-axis storytelling structure: read vertically down any suit to follow that character’s personal journey, or lay out matching ranks side-by-side (2 of Diamonds, 2 of Spades, 2 of Hearts, 2 of Clubs) to uncover a synchronized horizontal chapter from all four perspectives. After plenty of visual exploration and dead ends, we landed on a bespoke minimal-geometric illustration style built from balanced geometric shapes—expressive enough for 52 distinct dramatic moments, yet clean enough to stay cohesive across the deck. Every card back carried Vibe’s signature brand pattern, paired with a micro-story caption beneath each scene and a companion short-story booklet. The finished deck went on to be featured on Packaging of the World.',
    designSystem:
      'A two-axis storytelling deck indexing character-coded suits in a scalable minimal-geometric 52-card illustration language paired with micro-story captions, brand-patterned card backs, and a companion keepsake booklet.',
    swatches: ['#C8102E', '#F4A728', '#1D4ED8', '#111111'],
    typeToken: 'Editorial Story Caption Typography · Classic Playing-Card Indexing',
    scope: '52-Card Dual-Axis Narrative Matrix, Minimal-Geometric Illustrations & Companion Booklet',
    tags: ['Playing Cards', 'Packaging of the World', 'Diwali Gift', 'Storytelling'],
    media: slides('ramayana-narrative', [
      { src: '/assets/clients/ramayana/drive/ramayana.webp', caption: 'Ramayan Playing Cards — Collector Deck, Patterned Backs & Box Edition' },
      { src: '/assets/clients/ramayana/drive/ramayana_cards.webp?v=20261217', caption: 'Vertical & Horizontal Suit Story Spread Across All 4 Characters' },
      { src: '/assets/clients/ramayana/drive/ramayan_cards.webp?v=20261217', caption: 'Collector Cards & Packaging Presentation' },
      { src: '/assets/clients/ramayana/drive/cards.webp?v=20261217', caption: 'Complete Minimal-Geometric Card Faces & Patterned Reverse Backs' },
    ]),
    link: 'https://packagingoftheworld.com',
  },

  // =========================================================================
  // 14 / TRADE KINGS GROUP
  // =========================================================================
  {
    id: 'tradekings-pipeline',
    brandId: 'tradekings',
    category: 'Social Media Campaign',
    tabLabel: '16-Brand Content Pipeline',
    title: 'Trade Kings Group — Scaling a 16-Brand Automated Content Pipeline',
    brief:
      'Trade Kings Group is one of Zambia’s largest FMCG conglomerates, touching nearly every part of a household’s day across 16 brands. Early on, trying to ship monthly social creatives and motion videos for 16 distinct brands at once led to bottlenecks and exhausting late nights—made even trickier by the fact that Zambia’s digital market sits roughly 20 years behind India, meaning visuals have to grab attention immediately and communicate with zero ambiguity.',
    whatWeDid:
      'I spent the first month rebuilding the team structure and production workflow from the ground up until monthly delivery ran like clockwork—shipping every video and creative on time without burning out the team: (1) Concept & Copy: Locked monthly hero products across sub-brands, brainstormed audience-specific concepts with copywriters (stepping in to write copy directly whenever needed), and deliberately separated even near-identical products aimed at different demographics; (2) Storyboarding: Dedicated storyboard designers mapped out frame-by-frame visual flow the moment copy was approved; (3) Motion & Production: Storyboard artists briefed motion graphic designers directly on pacing, continuity, and AI-generated scene execution before animation began; and (4) Two-Tier QC: Finished cuts went back to the storyboard artist first for creative fidelity checks, then moved to account managers for brand accuracy and clean sign-off.',
    designSystem:
      'An assembly-line multi-brand creative ops model combining category-distinct storytelling templates with a disciplined 4-stage storyboard-to-motion QA loop.',
    swatches: ['#005A9C', '#0095D9', '#0B2942', '#FFFFFF'],
    typeToken: 'Multi-Brand FMCG Social & Motion Hierarchy',
    scope: '16-Brand Monthly Production Engine, 4-Stage Storyboard-to-Motion QA & Copy Direction',
    tags: ['FMCG', 'Creative Ops', 'Social Media', 'Zambia'],
    media: slides('tradekings-pipeline', [
      {
        src: '/assets/aistudio/Code_Generated_Image__16__893ac255.png',
        caption: 'Trade Kings — Video Pipeline (70 Videos / Mo · 16 Brands)',
      },
      {
        kind: 'video',
        videoSrc: '/assets/clients/tradekings/tradekings_overview.mp4',
        poster: '/assets/clients/tradekings/tradekings_overview_poster.jpg',
        caption: 'Trade Kings Group — Multi-Brand Social & Creative Showcase Wall',
      },
    ]),
    link: null,
  },
  {
    id: 'tradekings-subbrands',
    brandId: 'tradekings',
    category: 'Digital marketing',
    tabLabel: 'Multi-Category Storytelling',
    title: 'Trade Kings Group — Multi-Category Sub-Brand Storytelling',
    brief:
      'When your roster stretches from morning cereals and snack-time juices to cookies, laundry detergents, and ayurvedic soaps, recycling one generic template isn’t an option. Every brand needed to feel rooted in its own everyday moment and audience.',
    whatWeDid:
      'I directed ongoing monthly creative strategy, hands-on design execution, and storytelling across flagship Trade Kings Group brands including Boom, Banja, and Aloha (washing powders), Vatra (mineral water), Fruticana and Fruticana Smoothie (juices & smoothies), Sippa / Ama SipSip and Sorgo (dairy & nutritional drinks), Windmill (Cookies, Lemon Cream, Marie), Breakfast Cereals, HygieniX (Soap & Liquid Hand Wash), Mediherb (Ayurvedic Soap across 4 varieties), and more—balancing clear product persuasion with approachable, everyday warmth tailored to Zambian households.',
    designSystem:
      'Audience-segmented FMCG social and motion visual systems spanning family warmth, youth snacking culture, and daily household utility.',
    swatches: ['#005A9C', '#0095D9', '#F4A728', '#16A34A'],
    typeToken: 'High-Clarity Motion & Social Sans',
    scope: 'Boom, Banja, Aloha, Vatra, Fruticana, Sippa, Sorgo, Windmill, HygieniX & Mediherb Campaigns',
    tags: ['FMCG', '16 Sub-Brands', 'Campaigns'],
    media: slides('tradekings-subbrands', [
      {
        kind: 'image-group',
        caption: 'Windmill Campaign Creatives — Set 01',
        images: [
          { src: '/assets/clients/tradekings/statics/01_marie.webp', caption: 'Windmill Marie — The Key to Downtime' },
          { src: '/assets/clients/tradekings/statics/001_windmill-Lemon.webp', caption: 'Windmill Lemon Creams — No Ordinary Bite' },
          { src: '/assets/clients/tradekings/statics/02_windmill-Fingers.webp', caption: 'Windmill Fingers — Campaign Key Visual 01' },
          { src: '/assets/clients/tradekings/statics/002_windmill-Fingers2.webp', caption: 'Windmill Fingers — Why Have One Flavour When You Can Have All 3' },
          { src: '/assets/clients/tradekings/statics/03_windmill-Fingers.webp', caption: 'Windmill Fingers — Study Break Series' },
          { src: '/assets/clients/tradekings/statics/05_windmill-Marie.webp', caption: 'Windmill Marie — Happy Holidays' },
        ],
      },
      {
        kind: 'image-group',
        caption: 'Windmill & Banja Campaign Creatives — Set 02',
        images: [
          { src: '/assets/clients/tradekings/statics/005_windmill-Marie.webp', caption: 'Windmill Marie — You Can’t Stop at One' },
          { src: '/assets/clients/tradekings/statics/06_windmill-Farmers-day.webp', caption: 'Windmill — Happy Farmers’ Day' },
          { src: '/assets/clients/tradekings/statics/05_Banja-Brand.webp', caption: 'Banja — A Swirl of Freshness in Every Wash' },
          { src: '/assets/clients/tradekings/statics/05_Banja-original.webp', caption: 'Banja Original — Laundry Campaign Creative' },
          { src: '/assets/clients/tradekings/statics/03_Banja-orange_4.webp', caption: 'Banja Orange — Fragrance Campaign Creative' },
          { src: '/assets/clients/tradekings/statics/03_Banja-ultra-4.webp', caption: 'Banja Ultra — More Power, More Foam, More Fragrance' },
        ],
      },
      {
        kind: 'image-group',
        caption: 'Banja Ultra Key Visuals — Set 03',
        images: [
          { src: '/assets/clients/tradekings/statics/04_Banja-ultra-4.webp', caption: 'Banja Ultra — Household Wash Series' },
          { src: '/assets/clients/tradekings/statics/Banja-Ultra-MV.webp', caption: 'Banja Ultra — Master Key Visual' },
        ],
      },
    ]),
    link: null,
  },
  {
    id: 'tradekings-ai-video',
    brandId: 'tradekings',
    category: 'Long form videos',
    tabLabel: 'Cultural AI Video Stories',
    title: 'Trade Kings Group — From Stock Footage to Culturally Authentic AI Video Stories',
    brief:
      'Standard stock footage libraries simply don’t represent Zambia well—often missing authentic local faces, cultural dress, and relatable Zambian homes—which forced awkward workarounds and held local storytelling back.',
    whatWeDid:
      'We shifted our video pipeline away from generic stock clips toward bespoke AI-generated video stories. Using generative AI, we cast authentic Zambian characters in culturally accurate attire and everyday local settings, unlocking fresh story formats and relatable product scenarios that connected far more strongly with audiences across our ongoing partnership with Trade Kings Group.',
    designSystem:
      'A generative AI video direction workflow pairing authentic Zambian cultural representation with sub-brand motion typography and clean pack-shot integration.',
    swatches: ['#005A9C', '#0095D9', '#0B2942', '#FFFFFF'],
    typeToken: 'Sub-Brand Motion Typography · Local-First Cultural Story Framing',
    scope: 'Generative AI Character Casting, Culturally Authentic Zambian Video Storytelling & Motion Integration',
    tags: ['AI Video', 'Motion Direction', 'Zambia', 'FMCG'],
    media: slides('tradekings-ai-video', [
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Beverages & Smoothies',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/01_aug_fruticana_smoothie.mp4',
            poster: '/assets/clients/tradekings/videos/01_aug_fruticana_smoothie_poster.jpg',
            caption: 'Fruticana Smoothie — Aug',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/13_fruticana_smoothie_range.mp4',
            poster: '/assets/clients/tradekings/videos/13_fruticana_smoothie_range_poster.jpg',
            caption: 'Fruticana Smoothie Range',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/12_feb_brothers_fruity.mp4',
            poster: '/assets/clients/tradekings/videos/12_feb_brothers_fruity_poster.jpg',
            caption: 'Brothers Fruity — Feb',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Home Care & Laundry',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/03_banja_ultra_powder.mp4',
            poster: '/assets/clients/tradekings/videos/03_banja_ultra_powder_poster.jpg',
            caption: 'Banja Ultra Powder',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/05_boom_sparkle_paste.mp4',
            poster: '/assets/clients/tradekings/videos/05_boom_sparkle_paste_poster.jpg',
            caption: 'Boom Sparkle Plus Paste',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/06_boom_dishwashing_oct.mp4',
            poster: '/assets/clients/tradekings/videos/06_boom_dishwashing_oct_poster.jpg',
            caption: 'Boom Dishwashing Paste',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Cereals & Pantry',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/02_aug_bigtree_chokis.mp4',
            poster: '/assets/clients/tradekings/videos/02_aug_bigtree_chokis_poster.jpg',
            caption: 'Bigtree Chokis Cereal Bar',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/04_bigtree_custard.mp4',
            poster: '/assets/clients/tradekings/videos/04_bigtree_custard_poster.jpg',
            caption: 'Bigtree Custard Powder',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/09_dec_binto_sauces.mp4',
            poster: '/assets/clients/tradekings/videos/09_dec_binto_sauces_poster.jpg',
            caption: 'Binto Sauces — Dec',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — D’lite & Windmill',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/08_dec_dlite_grownups.mp4',
            poster: '/assets/clients/tradekings/videos/08_dec_dlite_grownups_poster.jpg',
            caption: 'D’lite GrownUps — Dec',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/10_dec_dlite_baby_cereal.mp4',
            poster: '/assets/clients/tradekings/videos/10_dec_dlite_baby_cereal_poster.jpg',
            caption: 'D’lite Baby Cereal',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/11_dec_windmill_lemon.mp4',
            poster: '/assets/clients/tradekings/videos/11_dec_windmill_lemon_poster.jpg',
            caption: 'Windmill Lemon Creams',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Energy & Hydration',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/07_bt_bev_mojo_energy.mp4',
            poster: '/assets/clients/tradekings/videos/07_bt_bev_mojo_energy_poster.jpg',
            caption: 'Mojo Energy — BT Bev',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/19_oct_mojo_students.mp4',
            poster: '/assets/clients/tradekings/videos/19_oct_mojo_students_poster.jpg',
            caption: 'Mojo Energy — Students',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/16_jan_bt_bev_vatra.mp4',
            poster: '/assets/clients/tradekings/videos/16_jan_bt_bev_vatra_poster.jpg',
            caption: 'Vatra Mineral Water — Jan',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Snacking & Bakery',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/20_swiss_bake_cookie_joe.mp4',
            poster: '/assets/clients/tradekings/videos/20_swiss_bake_cookie_joe_poster.jpg',
            caption: 'Swiss Bake Cookie Joe',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/21_tkg_soothers.mp4',
            poster: '/assets/clients/tradekings/videos/21_tkg_soothers_poster.jpg',
            caption: 'TKG Soothers',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/23_windmill_marie_trio.mp4',
            poster: '/assets/clients/tradekings/videos/23_windmill_marie_trio_poster.jpg',
            caption: 'Windmill Marie Trio',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Care, Water & Strength',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/14_hygienix_handwash_refill.mp4',
            poster: '/assets/clients/tradekings/videos/14_hygienix_handwash_refill_poster.jpg',
            caption: 'HygieniX Handwash Refill',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/18_nov_vatra_18_9.mp4',
            poster: '/assets/clients/tradekings/videos/18_nov_vatra_18_9_poster.jpg',
            caption: 'Vatra 18.9L — Nov',
            aspectRatio: 9 / 16,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/22_umz_500_strength.mp4',
            poster: '/assets/clients/tradekings/videos/22_umz_500_strength_poster.jpg',
            caption: 'UMZ 500 — Strength',
            aspectRatio: 9 / 16,
          },
        ],
      },
      {
        kind: 'video-group',
        caption: 'Trade Kings Reels — Square Campaign Cuts',
        videos: [
          {
            videoSrc: '/assets/clients/tradekings/videos/15_hygienix_175gm_soap.mp4',
            poster: '/assets/clients/tradekings/videos/15_hygienix_175gm_soap_poster.jpg',
            caption: 'HygieniX 175g Soap',
            aspectRatio: 1,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/17_mediherb_range_july.mp4',
            poster: '/assets/clients/tradekings/videos/17_mediherb_range_july_poster.jpg',
            caption: 'Mediherb Ayurvedic Range',
            aspectRatio: 1,
          },
          {
            videoSrc: '/assets/clients/tradekings/videos/24_windmill_marie_v01.mp4',
            poster: '/assets/clients/tradekings/videos/24_windmill_marie_v01_poster.jpg',
            caption: 'Windmill Marie',
            aspectRatio: 1,
          },
        ],
      },
    ]),
    link: null,
  },
];
