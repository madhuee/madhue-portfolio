export type CategoryKey =
  | 'Brand Identity'
  | 'Social Media Campaign'
  | 'Websites'
  | 'Long form videos'
  | 'Digital marketing'
  | 'Packaging'
  | 'Collaterals';

export interface BrochurePage {
  tag?: string;
  title: string;
  subtitle?: string;
  body?: string;
  imageSrc?: string;
  accent?: string;
  bg?: string;
  ink?: string;
  specs?: Array<{ label: string; value: string }>;
}

export interface ComparisonSlideData {
  beforeLabel: string;
  afterLabel: string;
  beforeTitle: string;
  beforeSub: string;
  beforeBullets?: string[];
  afterTitle: string;
  afterSub: string;
  afterBullets?: string[];
  beforeSrc?: string;
  afterSrc?: string;
  accent?: string;
}

export interface VideoGroupItem {
  videoSrc: string;
  poster?: string;
  caption: string;
  aspectRatio?: number;
}

export interface ImageGroupItem {
  src: string;
  caption: string;
}

export interface MediaSlide {
  id: string;
  kind?: 'image' | 'image-group' | 'video' | 'video-group' | 'brochure' | 'comparison' | 'audio' | 'document';
  src?: string;
  videoSrc?: string;
  audioSrc?: string;
  poster?: string;
  videos?: VideoGroupItem[];
  images?: ImageGroupItem[];
  caption: string;
  fileName?: string;
  mimeType?: string;
  fit?: 'contain' | 'cover' | 'fill-width';
  brochureTitle?: string;
  brochureKindLabel?: string;
  brochureLayout?: 'book' | 'spread';
  brochureAspect?: number;
  brochurePages?: BrochurePage[];
  comparison?: ComparisonSlideData;
}

export interface ProjectItem {
  id: string;
  brandId: string;
  category: CategoryKey;
  tabLabel?: string;
  title: string;
  brief: string;
  whatWeDid: string;
  designSystem?: string;
  swatches?: string[];
  typeToken?: string;
  scope: string;
  tags: string[];
  media: MediaSlide[];
  link: string | null;
}

export interface BrandItem {
  id: string;
  name: string;
  industry: string;
  summary: string;
  eyebrow?: string;
  role?: string;
  deliverables?: string;
  headerImage?: string;
  bannerImage?: string;
  liveUrl?: string;
  liveUrlLabel?: string;
  swatches?: string[];
  typeToken?: string;
  accentColor?: string;
}

export interface MediaOverrides {
  projectMedia: Record<string, MediaSlide[]>;
  orbitFrames: Record<number, string>;
  categoryVisuals: Partial<Record<CategoryKey, string>>;
}
