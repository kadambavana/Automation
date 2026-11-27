import {CompatibilityProtocol, ProductCategory, ProductItem} from '../types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Switches & Lighting',
  'Locks & Doorbells',
  'Climate & AC',
  'Security & Sensors',
  'Voice & Hubs',
  'Bundles',
];

export const COMPATIBILITY_PROTOCOLS: CompatibilityProtocol[] = [
  'Wi-Fi',
  'Zigbee',
  'Intranet',
  'Alexa',
  'Google Home',
];

export const PRODUCT_CATALOG: ProductItem[] = [
  {
    id: 'hjot-touch-panel-6g',
    name: 'Aura 6-Gang Capacitive Touch Switch',
    category: 'Switches & Lighting',
    shortDescription:
      'Flush-mounted toughened glass switch panel engineered for standard Indian modular wall boxes with subtle warm amber night-guides and power-outage state memory.',
    priceInr: '₹6,400',
    priceNote: 'Per 6-module panel',
    compatibility: ['Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_smart_switch_1795765564034.jpg',
    highlights: [
      'Fits standard 4M/6M/8M Indian concealed boxes',
      'Surge-protected up to 440V for Bengaluru grid stability',
      'Continues manual & local intranet control without internet',
    ],
  },
  {
    id: 'hjot-retrofit-relay',
    name: 'Core 4-Channel Retrofit Relay Module',
    category: 'Switches & Lighting',
    shortDescription:
      'Concealed micro-module installed behind your existing physical switches so you retain tactile wall switches while adding full app, schedule, and voice automation.',
    priceInr: '₹4,200',
    priceNote: 'Per 4-load module',
    compatibility: ['Wi-Fi', 'Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_smart_switch_1795765564034.jpg',
    highlights: [
      'Zero masonry or switchplate replacement required',
      'Supports 16A heavy loads for geysers and kitchen appliances',
      'Instant fallback to physical rocker switch at all times',
    ],
  },
  {
    id: 'hjot-dali-dimmer',
    name: 'Lumen Tunable Cove & DALI Dimmer',
    category: 'Switches & Lighting',
    shortDescription:
      'Flicker-free architectural dimming controller for false-ceiling strips, spotlights, and warm-to-cool circadian lighting scenes across living and master suites.',
    priceInr: '₹7,800',
    priceNote: 'Per zone controller',
    compatibility: ['Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/hero_smart_living_1795765562389.jpg',
    highlights: [
      'Smooth 1% to 100% logarithmic dimming curve',
      'Circadian colour temperature shifting from 2700K to 5000K',
      'Syncs across living, dining, and balcony zones',
    ],
  },
  {
    id: 'hjot-biometric-mortise',
    name: 'Krypton Biometric Mortise Lock',
    category: 'Locks & Doorbells',
    shortDescription:
      'Anodized graphite main-door lock with 0.3s semiconductor fingerprint recognition, anti-peep PIN keypad, NFC card access, and mechanical override key.',
    priceInr: '₹24,500',
    priceNote: 'Includes timber door installation',
    compatibility: ['Wi-Fi', 'Zigbee', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_smart_lock_1795765563738.jpg',
    highlights: [
      'Time-bound visitor & house-help PIN schedules',
      'Real-time entry log alerts & auto-lock deadbolt',
      'USB-C emergency power port + 10-month battery life',
    ],
  },
  {
    id: 'hjot-video-doorbell',
    name: 'Sentry 2K Smart Video Doorbell',
    category: 'Locks & Doorbells',
    shortDescription:
      'Wide-angle HDR entrance camera with two-way audio intercom, instant mobile ring notifications, and local encrypted storage for apartments and villa gates.',
    priceInr: '₹13,900',
    priceNote: 'Includes indoor chime unit',
    compatibility: ['Wi-Fi', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_security_camera_1795765564701.jpg',
    highlights: [
      '165° vertical & horizontal parcel-to-face view',
      'Human detection zones to filter corridor foot traffic',
      'IP65 weatherproof casing for monsoon exposure',
    ],
  },
  {
    id: 'hjot-climate-ac-ctrl',
    name: 'Breeze Split & VRV AC Smart Controller',
    category: 'Climate & AC',
    shortDescription:
      'Room thermostat and smart IR/RS-485 bridge that brings split ACs, cassettes, and ceiling fans into temperature-aware schedules and occupancy auto-shutoff.',
    priceInr: '₹5,900',
    priceNote: 'Per room unit',
    compatibility: ['Wi-Fi', 'Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_climate_hub_1795765564877.jpg',
    highlights: [
      'Works with Daikin, Mitsubishi, LG, Voltas & Carrier',
      'Auto-off when balcony sliding doors stay open > 3 minutes',
      'Tracks runtime hours to reduce monthly BESCOM bills',
    ],
  },
  {
    id: 'hjot-motorized-drapes',
    name: 'Glide Whisper Curtain & Blind Motor',
    category: 'Climate & AC',
    shortDescription:
      'Ultra-quiet (< 30 dB) motorized track system for double-height living room drapes and bedroom blackout blinds with manual touch-pull start.',
    priceInr: '₹18,500',
    priceNote: 'Track up to 12 ft included',
    compatibility: ['Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/hero_smart_living_1795765562389.jpg',
    highlights: [
      'Sunrise wake-up open & afternoon heat-block schedules',
      'Supports heavy blackout + sheer dual-track configurations',
      'Hand-pull trigger works even during power maintenance',
    ],
  },
  {
    id: 'hjot-mmwave-presence',
    name: 'Pulse mmWave Presence & Lux Sensor',
    category: 'Security & Sensors',
    shortDescription:
      'Ceiling or corner-mounted radar sensor that detects stationary breathing presence—never turning off study or washroom lights while you sit still.',
    priceInr: '₹3,800',
    priceNote: 'Per sensor node',
    compatibility: ['Zigbee', 'Intranet'],
    image: '/src/assets/images/product_security_camera_1795765564701.jpg',
    highlights: [
      'Built-in ambient lux meter triggers lights only when dim',
      'Detects micro-motion unlike standard PIR sensors',
      'Dual-mode automation for daytime vs. after-midnight paths',
    ],
  },
  {
    id: 'hjot-perimeter-kit',
    name: 'Shield Door Contact & Siren Kit',
    category: 'Security & Sensors',
    shortDescription:
      'Discreet magnetic door/window sensors paired with a 105 dB indoor siren and gas/water-leak probes for ground-floor villas and utility balconies.',
    priceInr: '₹8,900',
    priceNote: 'Includes 4 sensors + siren',
    compatibility: ['Zigbee', 'Intranet', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_security_camera_1795765564701.jpg',
    highlights: [
      'Instant phone alert if main door or balcony opens while Armed',
      'Optional kitchen LPG & washroom floor leak probes',
      '2-year lithium coin cell battery life per contact sensor',
    ],
  },
  {
    id: 'hjot-local-hub',
    name: 'hjot Edge Local-First Automation Hub',
    category: 'Voice & Hubs',
    shortDescription:
      'Dedicated Ethernet-connected Zigbee & Intranet controller that keeps all scenes, schedules, and switch responses running in under 40ms even if broadband drops.',
    priceInr: '₹14,500',
    priceNote: 'Supports up to 120 devices',
    compatibility: ['Zigbee', 'Intranet', 'Wi-Fi', 'Alexa', 'Google Home'],
    image: '/src/assets/images/product_climate_hub_1795765564877.jpg',
    highlights: [
      'Local LAN execution with zero cloud dependency for scenes',
      'Automatic backup onto UPS/inverter circuit',
      'Unified iOS, Android, Alexa & Google Home bridge',
    ],
  },
  {
    id: 'hjot-bundle-2bhk',
    name: '2BHK Apartment Essential Pack',
    category: 'Bundles',
    shortDescription:
      'Turnkey automation bundle for completed 2BHK Bengaluru apartments: living + 2 bedrooms retrofit lighting, fan speed control, main-door smart lock, and Edge Hub.',
    priceInr: '₹68,000',
    priceNote: 'Includes installation & 2-yr support',
    compatibility: ['Zigbee', 'Intranet', 'Wi-Fi', 'Alexa', 'Google Home'],
    image: '/src/assets/images/hero_smart_living_1795765562389.jpg',
    isBundle: true,
    highlights: [
      '14–16 automated lighting & fan points without rewiring',
      '1x Biometric Main Door Lock + 1x Edge Local Hub',
      'Completed & commissioned in 1 single day',
    ],
  },
  {
    id: 'hjot-bundle-3bhk-villa',
    name: '3BHK / Villa Complete Living Suite',
    category: 'Bundles',
    shortDescription:
      'Comprehensive home automation covering touch panels, 3 AC controllers, motorized living curtains, video doorbell, biometric lock, and custom scene programming.',
    priceInr: '₹1,65,000',
    priceNote: 'Includes site design & commissioning',
    compatibility: ['Zigbee', 'Intranet', 'Wi-Fi', 'Alexa', 'Google Home'],
    image: '/src/assets/images/about_experience_studio_1795765565333.jpg',
    isBundle: true,
    highlights: [
      'Up to 32 lighting/fan circuits + 3 smart AC zones',
      'Motorized living room curtain track + entrance security kit',
      'Dedicated Indiranagar engineering sign-off & 2-yr SLA',
    ],
  },
];
