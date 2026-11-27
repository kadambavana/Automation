import type {AutomationScene, ProcessStep, ServicePillar, TestimonialItem} from '../types.ts';

export const BENGALURU_AREAS = [
  'Nelamangala',
  'Koramangala',
  'Whitefield',
  'Sadashivanagar',
  'HSR Layout',
  'Jayanagar',
  'JP Nagar',
  'Sarjapur Road',
  'Hebbal & Yelahanka',
  'Electronic City',
  'Bellandur',
  'Devanahalli',
];

export const VALUE_PROPOSITIONS = [
  {
    number: '01',
    title: 'Local-First Convenience',
    metric: '< 40 ms response',
    description:
      'Lighting, fans, curtains, and ACs respond instantaneously over your home intranet—even when fiber broadband goes down during Bengaluru monsoons.',
  },
  {
    number: '02',
    title: 'Measurable Energy Savings',
    metric: '18–26% lower load',
    description:
      'Presence-linked lighting, AC runtime caps, and geyser auto-cutoffs trim wasted standby draw and keep monthly BESCOM bills predictable.',
  },
  {
    number: '03',
    title: 'Layered Home Security',
    metric: '24/7 verified alerts',
    description:
      'Biometric door logs, 2K entrance video, and balcony perimeter sensors keep every entry point monitored with time-bound access for staff and guests.',
  },
];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    number: '01',
    title: 'Home Assessment & Wiring / Retrofit Consultation',
    summary:
      'Before recommending hardware, an hjot systems engineer audits your floor plan, distribution board (DB), neutral-wire availability, and Wi-Fi coverage.',
    deliverables: [
      'CAD-marked switchboard & load schedule for new constructions and interior renovations',
      'Zero-chisel retrofit blueprint for occupied apartments without breaking tiles or paint',
      'UPS / inverter backup circuit separation so hubs and locks stay active during outages',
    ],
    idealFor: 'Architects, interior designers, and homeowners at any project stage',
  },
  {
    number: '02',
    title: 'Device Installation & Configuration',
    summary:
      'In-house certified electricians handle physical mounting, Zigbee mesh balancing, router VLAN hardening, and unified iOS/Android app pairing.',
    deliverables: [
      'Neat concealed wiring, ferrule termination, and surge-safe load balancing',
      'Seamless Alexa, Google Home, and Apple/Android widget setup for every family member',
      'Clean-site execution with drop cloths, testing logs, and room-by-room labeling',
    ],
    idealFor: 'Apartments (1–2 days) and independent villas (3–5 days)',
  },
  {
    number: '03',
    title: 'Custom Automation Scenes',
    summary:
      'We program practical daily routines tailored to your household schedule—triggered by a single glass wall key, voice phrase, sunset clock, or door lock.',
    deliverables: [
      'Morning, Away, Movie, and Night Security presets tested live with your family',
      'Sunrise & sunset astro-timers calibrated to Bengaluru daylight shifts',
      'One-tap "Master Off" keypad at the foyer to shut down lights, fans, and ACs on exit',
    ],
    idealFor: 'Households seeking effortless daily routines instead of juggling apps',
  },
  {
    number: '04',
    title: 'Annual Maintenance & Support',
    summary:
      'Hardware longevity depends on clean power and timely firmware hygiene. Every installation includes ongoing local support from our Indiranagar engineering desk.',
    deliverables: [
      '2-year installation workmanship warranty + full OEM hardware replacement support',
      '24-hour on-site technician dispatch across Bengaluru municipal limits',
      'Optional Annual Maintenance Contract (AMC) with bi-annual preventive health checks',
    ],
    idealFor: 'Long-term reliability for multi-floor villas and senior-citizen residences',
  },
];

export const AUTOMATION_SCENES: AutomationScene[] = [
  {
    id: 'morning',
    name: 'Morning',
    triggerLabel: 'Scheduled 6:45 AM · Weekdays',
    summary: 'Gradual daylight entry and hot water readiness without jarring alarms.',
    actions: [
      {system: 'Master Curtains', detail: 'Sheer drapes glide open to 70% over 30 seconds'},
      {system: 'Bedroom Lighting', detail: 'Cove LED fades up to 40% warm 3000K'},
      {system: 'Utility & Geyser', detail: 'Master bath geyser switches on at 6:30 AM, auto-cuts at 7:15 AM'},
      {system: 'Climate', detail: 'Bedroom AC ramps up to 25°C fan mode and shuts off at 7:00 AM'},
    ],
  },
  {
    id: 'away',
    name: 'Away',
    triggerLabel: 'Triggered · Main Door Biometric Lock + Double Tap',
    summary: 'Zero wasted electricity and perimeter vigilance the moment everyone steps out.',
    actions: [
      {system: 'All Interior Loads', detail: 'Non-essential lights, ceiling fans, and ACs power off cleanly'},
      {system: 'Refrigerator & Hub', detail: 'Critical appliance circuits and Edge Hub remain untouched'},
      {system: 'Security Sensors', detail: 'Door/window contacts and foyer motion sensors arm automatically'},
      {system: 'Presence Simulation', detail: 'Balcony & foyer lights turn on from 6:30 PM to 10:30 PM if away overnight'},
    ],
  },
  {
    id: 'movie',
    name: 'Movie',
    triggerLabel: 'Voice or Living Room Scene Key #3',
    summary: 'Instant glare-free cinema ambience for weekend evenings in the living room.',
    actions: [
      {system: 'Living Curtains', detail: 'Blackout drapes close fully across balcony glazing'},
      {system: 'Ceiling Downlights', detail: 'Overhead spotlights dim to 0%; rear cove drops to 12% warm amber'},
      {system: 'Climate', detail: 'Living room AC sets to 22°C Quiet Swing mode'},
      {system: 'Doorbell', detail: 'Audio chime mutes; visitor preview routes silently to phone'},
    ],
  },
  {
    id: 'security',
    name: 'Security',
    triggerLabel: 'Night Arm 11:00 PM or Instant Panic Key',
    summary: 'Perimeter-locked sleep mode with safe nocturnal path illumination.',
    actions: [
      {system: 'Main & Utility Locks', detail: 'Verifies deadbolts engaged; alerts phone if any balcony latch is open'},
      {system: 'Pathway Guidance', detail: 'Corridor & washroom radar triggers 10% warm floor-level lighting on movement'},
      {system: 'Perimeter Breach', detail: 'Forced entry triggers 105 dB siren, flashes exterior floodlights, and calls phone'},
      {system: 'Backup Power', detail: 'Automatic switchover to home inverter/UPS keeps security nodes online'},
    ],
  },
];

export const INSTALLATION_PROCESS: ProcessStep[] = [
  {
    step: '01',
    title: 'Site Walk & Load Audit',
    timeline: 'Day 1',
    description:
      'We visit your Bengaluru property (or review your architect floor plans) to map switchboards, Wi-Fi dead zones, door thickness, and inverter backup lines.',
  },
  {
    step: '02',
    title: 'System Blueprint & Transparent Quote',
    timeline: 'Day 2–3',
    description:
      'You receive an itemized bill of materials, protocol selection (Zigbee/Wi-Fi/Intranet), and exact wiring recommendations with zero hidden installation charges.',
  },
  {
    step: '03',
    title: 'Pre-Wiring Guidance or Retrofit Prep',
    timeline: 'Phase-Matched',
    description:
      'For new builds, we mark neutral-wire drops and deep back-boxes with your electrical contractor. For existing homes, we prepare zero-chisel retrofit modules.',
  },
  {
    step: '04',
    title: 'Clean Installation & Scene Tuning',
    timeline: '1–4 Days',
    description:
      'Our certified technicians install hardware, balance the local Zigbee mesh, calibrate presence sensors, and program your Morning, Away, Movie, and Night scenes.',
  },
  {
    step: '05',
    title: 'Family Handover & Local SLA',
    timeline: 'Ongoing',
    description:
      'We walk every household member through the wall panels, voice commands, and mobile app—backed by our 2-year workmanship warranty and 24-hour Bengaluru dispatch.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-indiranagar',
    name: 'Raghavendra Kulkarni',
    role: 'Principal Product Architect',
    neighborhood: 'Indiranagar, 12th Main',
    propertyType: '3,400 sq ft Duplex Villa',
    before:
      'Managing 28 manual switches across two floors and worrying about balcony doors or geysers left running when traveling.',
    outcome:
      'Cut monthly electricity bills by ~22% and standardized every room on local-first touch panels that work even during ISP downtime.',
  },
  {
    id: 't-whitefield',
    name: 'Ananya & Siddharth Menon',
    role: 'Homeowners',
    neighborhood: 'Whitefield, Prestige Shantiniketan',
    propertyType: '3BHK Occupied Apartment',
    before:
      'Wanted smart lighting, AC control, and biometric main-door access without chiseling freshly painted walls or replacing switchplates.',
    outcome:
      'hjot completed a full retrofit installation in 9 hours with zero dust, keeping all original modular plates intact alongside app and Alexa control.',
  },
  {
    id: 't-sadashivanagar',
    name: 'Dr. Kavitha Rao',
    role: 'Medical Director',
    neighborhood: 'Sadashivanagar',
    propertyType: '4BHK Independent Residence',
    before:
      'Elderly parents struggled with dark hallway switches at night and juggling separate remotes for ACs, curtains, and entrance gates.',
    outcome:
      'Automated warm pathway lighting via mmWave sensors and a single bedside night-lock scene gave the entire family dependable peace of mind.',
  },
];

export const CONTACT_INFO = {
  brand: 'hjot',
  phoneDisplay: '+91 9741492962',
  mobileDisplay: '+91 9741492962',
  phoneHref: 'tel:+919741492962',
  whatsappHref:
    'https://wa.me/919741492962?text=Hi%20hjot%20team%2C%20I%20would%20like%20to%20book%20a%20smart%20home%20consultation%20in%20Bengaluru.',
  email: 'hemanthjogheesan@gmail.com',
  addressLine1: '#319, Shivanapura',
  addressLine2: 'Nelamangala, Bengaluru, Karnataka 560038',
  hoursWeekday: 'Monday – Saturday: 9:30 AM – 7:00 PM IST',
  hoursSunday: 'Sunday: Experience Studio visits by appointment',
};

export const FAQ_ITEMS: {
  id: string;
  category: 'Installation & Wiring' | 'Reliability & Power' | 'Warranty & Support';
  question: string;
  answer: string;
}[] = [
  {
    id: 'faq-retrofit-chiseling',
    category: 'Installation & Wiring',
    question: 'Do I need to chisel walls or rewire my occupied Bengaluru apartment?',
    answer:
      'No. For completed and occupied homes, we install compact retrofit relay modules behind your existing modular switchboards or swap in flush glass touch panels that fit standard 4M, 6M, and 8M Indian concealed boxes. There is zero masonry work or dust, and a typical 2BHK or 3BHK installation finishes within 1 day.',
  },
  {
    id: 'faq-neutral-wire',
    category: 'Installation & Wiring',
    question: 'What if my existing switchboards do not have a neutral wire?',
    answer:
      'During our initial site audit, our engineer checks every switchboard for neutral availability. Where neutral drops are absent in older apartments, we either pull a clean neutral wire through existing conduit or deploy certified no-neutral dimming/relay modules matched to your LED load.',
  },
  {
    id: 'faq-internet-outage',
    category: 'Reliability & Power',
    question: 'Will my lights, fans, and switches still work if broadband or Wi-Fi goes down?',
    answer:
      'Yes. Physical wall switches and touch panels always work directly like conventional switches. In addition, our Edge Hub runs Zigbee and local-intranet scenes inside your home network in under 40 ms—so schedules, motion sensors, and local app control keep functioning without active internet.',
  },
  {
    id: 'faq-bescom-inverter',
    category: 'Reliability & Power',
    question: 'How does the system handle BESCOM power cuts and inverter switchovers?',
    answer:
      'Every hjot switch panel and relay includes 440V surge tolerance and configurable power-restore memory—so a midnight grid flicker will not turn every bedroom light on unexpectedly. We also map your Edge Hub, Wi-Fi router, and smart locks onto your UPS or inverter backup circuit.',
  },
  {
    id: 'faq-existing-appliances',
    category: 'Installation & Wiring',
    question: 'Can you automate existing split ACs, ceiling fans, and geysers without replacing them?',
    answer:
      'Yes. We connect split and VRV air conditioners using room-mounted IR/RS-485 climate controllers, automate heavy 16A geysers and kitchen appliances with rated smart relays, and control ceiling fan speeds cleanly without replacing your existing appliances.',
  },
  {
    id: 'faq-family-manual-use',
    category: 'Reliability & Power',
    question: 'Do elderly parents or guests need a smartphone app to operate the house?',
    answer:
      'Not at all. Every room keeps intuitive physical wall switches or clearly labeled capacitive touch panels for everyday lighting and fans. Voice commands (Alexa or Google Home) and the mobile app are optional layers on top of reliable wall control.',
  },
  {
    id: 'faq-timeline',
    category: 'Warranty & Support',
    question: 'How long does a typical installation take from consultation to handover?',
    answer:
      'After your site walkthrough, we deliver an itemized quote within 48 hours. Occupied apartment retrofits take 1–2 days, while new-build villas take 3–5 days coordinated alongside your electrical contractor and interior schedule.',
  },
  {
    id: 'faq-warranty-sla',
    category: 'Warranty & Support',
    question: 'What warranty and after-sales support do you provide in Bengaluru?',
    answer:
      'All hardware carries 1–3 year manufacturer OEM warranties, backed by hjot’s 2-year installation workmanship warranty at zero labor cost. If you change routers or need scene adjustments, our Indiranagar desk provides remote diagnostics within 2 hours and on-site dispatch across Bengaluru within 24 business hours.',
  },
];
