export type PageId = 'home' | 'products' | 'services' | 'about' | 'enquiry' | 'contact' | 'users';

export type CompatibilityProtocol = 'Wi-Fi' | 'Zigbee' | 'Intranet' | 'Alexa' | 'Google Home';

export type ProductCategory =
  | 'Switches & Lighting'
  | 'Locks & Doorbells'
  | 'Climate & AC'
  | 'Security & Sensors'
  | 'Voice & Hubs'
  | 'Bundles';

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  priceInr: string;
  priceNote: string;
  compatibility: CompatibilityProtocol[];
  image: string;
  isBundle?: boolean;
  highlights: string[];
}

export interface AutomationScene {
  id: string;
  name: string;
  triggerLabel: string;
  summary: string;
  actions: {
    system: string;
    detail: string;
  }[];
}

export interface ServicePillar {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  neighborhood: string;
  propertyType: string;
  before: string;
  outcome: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  timeline: string;
  description: string;
}

export type FaqCategory = 'Installation & Wiring' | 'Reliability & Power' | 'Warranty & Support';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}
