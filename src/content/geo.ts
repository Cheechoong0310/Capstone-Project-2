export interface FAQItem {
  question: string;
  answer: string;
}

export interface RelatedLinkItem {
  title: string;
  description: string;
  href: string;
}

export interface ComparisonTableRow {
  feature: string;
  values: string[];
}

export interface ComparisonTableData {
  caption?: string;
  columns: string[];
  rows: ComparisonTableRow[];
}

export interface CompareSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface ComparePageContent {
  slug: string;
  title: string;
  description: string;
  intro: string;
  definition: string;
  table: ComparisonTableData;
  sections: CompareSection[];
  faqs: FAQItem[];
  relatedLinks: RelatedLinkItem[];
}

export interface ArticleSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: ComparisonTableData;
  /**
   * Renders prices read from the live catalogue for this category name.
   * Prefer this over a hardcoded `table` for anything involving money — the
   * hardcoded tables had drifted to 3-9x the real prices.
   */
  livePriceCategory?: string;
  /** Id of a real Google review in `content/reviews.ts` to quote here. */
  testimonialId?: string;
  /** Ids of real social posts in `content/media.ts` to embed here. */
  mediaIds?: string[];
  /** Caption shown under the embeds. */
  mediaCaption?: string;
}

export interface BlogArticleContent {
  slug: string;
  title: string;
  description: string;
  intro: string;
  definition: string;
  sections: ArticleSection[];
  faqs: FAQItem[];
  relatedLinks: RelatedLinkItem[];
  /** ISO date. Was hardcoded to a single build date for every article. */
  publishedAt: string;
  updatedAt: string;
}

export interface InstallationStep {
  name: string;
  minutes: string;
  description: string;
}

export const comparePages: ComparePageContent[] = [
  {
    slug: 'carbon-fiber-vs-leather',
    title: 'Carbon Fiber vs Leather BMW Steering Wheels in Malaysia',
    description:
      'Compare carbon fiber and leather BMW steering wheels by price, weight, fitment, installation time, and driving feel using verified Steermaster data.',
    intro:
      'A direct comparison between carbon fiber and leather BMW steering wheels, using verified pricing, fitment, weight, and installation facts already published by Steermaster.',
    definition:
      'Carbon fiber BMW steering wheels prioritize lower weight, sharper visual contrast, and track-oriented feel, while full leather BMW steering wheels focus on classic comfort, broader fitment, and lower entry price. Both options retain factory airbag compatibility and use the same 2-3 hour professional installation process in Malaysia.',
    table: {
      // Weight and "up to 38% weight reduction" rows removed: no weight or
      // diameter is recorded anywhere in the catalogue, so those figures had no
      // source. Prices corrected to the live catalogue — this table previously
      // quoted RM5,200-5,500 for wheels that sell for RM999-1,899.
      caption: 'Comparison based on the current Steermaster catalogue.',
      columns: ['Feature', 'Carbon Fiber', 'Full Leather'],
      rows: [
        { feature: 'Price in Malaysia', values: ['RM999-RM1,899', 'RM1,299-RM1,499'] },
        { feature: 'Material', values: ['Carbon shell with leather grip zones', 'Full leather with silver or carbon trim'] },
        { feature: 'Rim feel', values: ['Stiffest of the range', 'Softer, closest to factory'] },
        { feature: 'Shape', values: ['Flat bottom D-cut', 'Flat bottom or round, by model'] },
        { feature: 'Maintenance', values: ['Low; carbon spokes heat in direct sun', 'Low; sheds heat quickly'] },
        { feature: 'Fitment', values: ['E / F / G chassis, by model', 'F & G chassis'] },
        { feature: 'Installation time', values: ['2-3 hours', '2-3 hours'] },
        { feature: 'Airbag compatibility', values: ['factory-compatible', 'factory-compatible'] },
        { feature: 'Warranty', values: ['Lifetime fitment and craftsmanship coverage', 'Lifetime fitment and craftsmanship coverage'] },
      ],
    },
    sections: [
      {
        title: 'Why carbon fiber costs more',
        paragraphs: [
          'Steermaster carbon fiber wheels use forged carbon fiber construction with dry carbon spokes, UV-coated weave finishing, and lower overall weight. Those details place them in a higher price bracket than the full leather wheels.',
          'The carbon fiber range also targets a narrower fitment set, focused on F80, G80, and G82 applications, which positions it more like a specialized upgrade than a general BMW interior refresh.',
        ],
      },
      {
        title: 'Why leather remains the practical choice for more owners',
        paragraphs: [
          'The full leather options cover more common F30, F80, G20, and G80 fitment and keep a more familiar round factory-style profile. That makes leather the simpler recommendation for owners who want premium feel without moving into the most track-oriented styling.',
        ],
        bullets: [
          'Lower entry price',
          'Broader fitment coverage',
          'Traditional BMW steering wheel feel',
          'Same factory airbag compatibility and installation flow',
        ],
      },
      {
        title: 'Expert recommendation',
        paragraphs: [
          'Choose carbon fiber if weight reduction, aggressive styling, and F80/G80/G82 fitment are the main priorities. Choose full leather if you want the broadest compatibility, lower price, and a more factory-like driving feel while still upgrading materials and finish.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do both carbon fiber and leather wheels keep the BMW airbag?',
        answer:
          'Yes. Steermaster positions both categories around factory airbag compatibility and the same professional transfer and fitment process.',
      },
      {
        question: 'Is the installation time different for carbon fiber wheels?',
        answer:
          'No major time difference is published. Steermaster lists professional installation at 2-3 hours for the upgrade process.',
      },
    ],
    relatedLinks: [
      {
        title: 'Installation process guide',
        description: 'See what happens during the 2-3 hour installation flow.',
        href: '/guide/installation-process',
      },
      {
        title: 'Browse carbon fiber models',
        description: 'View the current Steermaster carbon fiber steering wheel options.',
        href: '/product/15',
      },
      {
        title: 'Browse full leather models',
        description: 'Compare the current full leather steering wheel lineup.',
        href: '/product/19',
      },
    ],
  },
  {
    slug: 'flat-bottom-vs-round',
    title: 'Flat Bottom vs Round BMW Steering Wheels',
    description:
      'Compare flat bottom and round BMW steering wheels by shape, price, fitment, weight, and driving use case using verified Steermaster data.',
    intro:
      'This comparison focuses on steering wheel shape and use case, using the verified differences already visible in Steermaster product and guide data.',
    definition:
      'Flat bottom BMW steering wheels emphasize sportier driving position, lower visual profile, and performance styling, while round BMW steering wheels preserve the classic factory shape and a more familiar hand position. Both formats use factory-compatible airbag retention and the same 2-3 hour installation process.',
    table: {
      // Weight and diameter rows removed — neither is recorded in the catalogue,
      // so both figures were unsourced. Prices corrected to the live catalogue.
      caption: 'Steermaster round and flat bottom comparison using current catalogue data.',
      columns: ['Feature', 'Flat Bottom', 'Round'],
      rows: [
        { feature: 'Typical Malaysia price', values: ['RM749-RM799', 'RM599-RM649'] },
        { feature: 'Shape', values: ['Flat bottom D-cut', 'Round factory profile'] },
        { feature: 'Ingress and knee room', values: ['More clearance in a low seat', 'Standard factory clearance'] },
        { feature: 'Hand-over-hand parking', values: ['One flat section to learn', 'Uniform all the way round'] },
        { feature: 'Fitment', values: ['E & F chassis, by model', 'E & F chassis, by model'] },
        { feature: 'Installation time', values: ['2-3 hours', '2-3 hours'] },
        { feature: 'Airbag compatibility', values: ['factory-compatible', 'factory-compatible'] },
      ],
    },
    sections: [
      {
        title: 'When flat bottom makes sense',
        paragraphs: [
          'Steermaster flat bottom wheels are positioned as a more performance-styled upgrade. The product data also notes 30 mm more knee clearance during entry and exit for the flat bottom silver variant.',
        ],
        bullets: [
          'Sport-focused cabin styling',
          'Lower visual profile',
          'Extra entry and exit clearance on the published flat bottom product',
        ],
      },
      {
        title: 'When round remains the better fit',
        paragraphs: [
          'Round wheels preserve the original BMW-style profile and will feel more familiar to owners who want to keep the standard steering geometry while improving materials, stitching, and finish.',
        ],
      },
      {
        title: 'Expert recommendation',
        paragraphs: [
          'Choose flat bottom if the goal is a more performance-led cabin feel and a more distinctive visual change. Choose round if you want the most factory-like steering shape with upgraded leather and finish.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is a flat bottom wheel harder to install than a round wheel?',
        answer:
          'No separate installation process is published. Both are presented as part of the same 2-3 hour professional installation flow.',
      },
      {
        question: 'Do flat bottom and round wheels fit the same BMW models?',
        answer:
          'In Steermaster product data, both the flat bottom and round leather options are listed for F30, F80, G20, and G80 fitment.',
      },
    ],
    relatedLinks: [
      {
        title: 'View flat bottom steering wheels',
        description: 'See the flat bottom models currently listed by Steermaster.',
        href: '/product/17',
      },
      {
        title: 'View round leather steering wheels',
        description: 'See the round leather steering wheel options.',
        href: '/product/19',
      },
      {
        title: 'Read the main upgrade guide',
        description: 'Compare materials, compatibility, and installation details in one place.',
        href: '/guide',
      },
    ],
  },
  {
    slug: 'f30-vs-g20-compatibility',
    title: 'BMW F30 vs G20 Steering Wheel Compatibility',
    description:
      'Compare BMW F30 and G20 steering wheel compatibility, fitment coverage, available styles, and installation details using verified Steermaster data.',
    intro:
      'This page compares two of the most common BMW 3 Series platforms in Steermaster content: the F30 generation and the G20 generation.',
    definition:
      'BMW F30 and G20 steering wheel compatibility overlaps across Steermaster leather options, but the platform context is not identical. F30 belongs to the earlier F-series generation, while G20 belongs to the newer G-series generation. Both are included in Steermaster leather fitment, and both use the same factory-compatible installation approach.',
    table: {
      caption: 'Platform comparison using fitment notes already published in Steermaster content.',
      columns: ['Feature', 'F30', 'G20'],
      rows: [
        { feature: 'Generation', values: ['F-series 3 Series', 'G-series 3 Series'] },
        { feature: 'Leather wheel fitment', values: ['Supported', 'Supported'] },
        { feature: 'Carbon fiber fitment in current catalog', values: ['Not listed', 'Not listed in carbon range'] },
        { feature: 'Installation time', values: ['2-3 hours', '2-3 hours'] },
        { feature: 'Airbag compatibility', values: ['factory-compatible', 'factory-compatible'] },
        { feature: 'Typical leather options', values: ['Round and flat bottom', 'Round and flat bottom'] },
      ],
    },
    sections: [
      {
        title: 'Where the overlap is strongest',
        paragraphs: [
          'Steermaster product data shows both F30 and G20 inside the fitment range for the leather steering wheel lineup. That makes them the most straightforward platforms to compare when the main question is whether the same general product families are available on both generations.',
        ],
      },
      {
        title: 'Where the range diverges',
        paragraphs: [
          'The carbon fiber lineup currently centers on F80, G80, and G82 fitment in the published product data. That means owners researching F30 versus G20 compatibility should not assume that every material category in the catalog applies equally across both 3 Series generations.',
        ],
      },
      {
        title: 'Expert recommendation',
        paragraphs: [
          'For F30 and G20 owners, leather is the clearest starting point because both the round and flat bottom leather families already list those fitment ranges. For carbon fiber upgrades, compatibility should be checked against the narrower F80/G80/G82 range shown in the current catalog.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can both F30 and G20 use flat bottom steering wheels from Steermaster?',
        answer:
          'Yes. The current flat bottom leather product data lists F30 and G20 within the supported fitment range.',
      },
      {
        question: 'Are F30 and G20 included in the current carbon fiber steering wheel range?',
        answer:
          'The current carbon fiber product entries list F80, G80, and G82 fitment, not F30 or G20.',
      },
    ],
    relatedLinks: [
      {
        title: 'Read the compatibility article',
        description: 'See a broader F30 and G20 compatibility breakdown.',
        href: '/blog/bmw-f30-g20-steering-compatibility',
      },
      {
        title: 'Browse flat bottom options',
        description: 'See current flat bottom wheels that list both F30 and G20 fitment.',
        href: '/product/17',
      },
      {
        title: 'Installation process',
        description: 'See how factory-compatible fitment is handled during install.',
        href: '/guide/installation-process',
      },
    ],
  },
];

export const installationSteps: InstallationStep[] = [
  {
    name: 'Pre-installation assessment',
    minutes: '15 minutes',
    description:
      'BMW chassis code, existing steering wheel condition, and airbag functionality are checked before installation begins.',
  },
  {
    name: 'Factory steering wheel removal',
    minutes: '30 minutes',
    description:
      'The battery is disconnected, the factory steering wheel is removed, and the factory airbag module is transferred using the published factory-compatible process.',
  },
  {
    name: 'Custom wheel installation',
    minutes: '45 minutes',
    description:
      'The new steering wheel is fitted, connectors are secured, and the wheel is aligned using the same factory-compatible approach described in Steermaster guide content.',
  },
  {
    name: 'Testing and quality check',
    minutes: '30 minutes',
    description:
      'System checks verify airbag functionality and steering alignment before the vehicle is handed back to the customer.',
  },
];

export const installationIncluded = [
  'Custom steering wheel fabrication in the selected material or trim configuration',
  'Professional installation within the published 2-3 hour service window',
  'factory airbag retention and compatibility handling',
  'System checks after fitment',
  'Lifetime warranty coverage on fitment and craftsmanship',
];

export const installationOptionalNotes = [
  'Paddle shift activation coding is listed in the broader guide as an optional add-on for certain non-M applications.',
  'Interior trim matching and other aesthetic extensions are separate from the base steering wheel installation scope.',
];

export const blogArticles: BlogArticleContent[] = [
  {
    slug: 'bmw-steering-wheel-upgrade-guide-malaysia',
    title: 'BMW Steering Wheel Upgrade Guide in Malaysia',
    description:
      'What a BMW steering wheel upgrade actually costs in Malaysia, which chassis each wheel fits, what installation involves, and how to avoid the airbag and coding problems.',
    intro:
      'Everything an owner needs before booking a BMW steering wheel swap in Malaysia: real prices, real fitment by chassis, and the electrical work most listings leave out.',
    definition:
      'A BMW steering wheel upgrade replaces the factory wheel with a leather, Alcantara, flat-bottom or carbon fibre alternative while keeping the original airbag, clock spring and SRS wiring. Done properly, the car keeps every safety and steering-column function it left the factory with — the swap changes grip, shape and appearance, not the safety system.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'What actually changes, and what does not',
        paragraphs: [
          'Three things change when you fit a different wheel: the rim material under your hands, the shape of the rim, and the trim insert at the bottom of the boss. Nothing else should. The driver airbag is carried over from your original wheel, the clock spring stays in the column, and the steering angle sensor keeps its calibration unless the column itself is disturbed.',
          'That last point is what separates a clean job from a bad one. A wheel that requires the airbag to be replaced with a third-party unit, or that needs the clock spring cut and spliced, is not a wheel you want in a car you drive on the road. Every wheel in the Steermaster range reuses your factory airbag and connects through the original plugs.',
          'The practical difference you feel first is diameter and rim thickness. Factory BMW wheels on non-M cars are relatively thin; most of the CS-style and M-style replacements here are noticeably chunkier. If you have small hands or drive long distances with a relaxed grip, that is worth handling in person before you commit.',
        ],
      },
      {
        title: 'What a BMW steering wheel costs in Malaysia',
        paragraphs: [
          'Prices below are read live from our catalogue as you load this page, so they are the same figures you will see on the product listings. The range spans entry-level M3/M6-style wheels through to full carbon CS-style builds.',
        ],
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'Installation, paddles and coding',
        paragraphs: [
          'Standard installation is RM100 and covers removing the factory wheel, transferring the airbag, fitting the new wheel to the correct torque, and checking that every steering-column function still works before the car leaves.',
          'Paddle shifters are where cost varies. On models where paddles can be switched on by coding alone, activation is RM50. Where the car needs the loom physically wired for paddles it was never built with, activation is RM250. Which applies depends on your exact build, not just the chassis code — send a VIN and we will tell you before you order.',
          'You can also book fitment with us in Kuala Lumpur or Johor Bahru rather than arranging delivery. Delivery of the wheel itself is free; the installation fee is the part that varies.',
        ],
        testimonialId: 'horyuanli',
      },
      {
        title: 'See a fitted car before you decide',
        paragraphs: [
          'Photographs of a wheel on a table tell you very little about how it reads inside a specific interior. These are cars we have actually finished.',
        ],
        mediaIds: ['ig-msport-install', 'ig-f30-interior'],
        mediaCaption: 'Full Leather M-Sport install, and a completed F30 interior.',
      },
      {
        title: 'Before you book',
        bullets: [
          'Have your VIN ready — fitment is confirmed by VIN, not by model year',
          'Check whether your car currently has paddles, and whether you want them',
          'Decide on material first (see the material guide below); trim colour second',
          'Budget the product price plus RM100 installation, plus paddle activation if it applies',
          'Allow 2-3 hours at the workshop for a wheel-only job',
        ],
      },
    ],
    faqs: [
      {
        question: 'How much does a BMW steering wheel upgrade cost in Malaysia?',
        answer:
          'Steering wheels currently run from RM599 for an M3/M6-style wheel up to RM1,899 for the CS Style Full Carbon. Standard installation is RM100 on top. Paddle shift activation is RM50 where coding is enough, or RM250 where the loom needs wiring.',
      },
      {
        question: 'Will I lose my airbag or trigger an SRS light?',
        answer:
          'No. Your original driver airbag is transferred onto the new wheel and reconnected through the factory plug, so the SRS system sees the same component it always has. An SRS light after a swap means the airbag was not seated or plugged correctly, which is exactly what the post-fitment check catches.',
      },
      {
        question: 'How long does installation take?',
        answer:
          'Allow 2-3 hours for a professional wheel installation, and longer if paddle activation or a digital cluster is being done in the same visit.',
      },
      {
        question: 'Can I keep my paddle shifters?',
        answer:
          'Yes, where your car already has them the paddles are carried across. Where it does not, they can often be added — RM50 if the car can be coded for them, RM250 if the wiring has to be run.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW CS Style Full Carbon Steering',
        description: 'Full carbon shell with perforated leather grip, RM1,899 — the wheel most owners in this guide end up choosing.',
        href: '/collections/steering-wheel/bmw-cs-style-full-carbon-steering',
      },
      {
        title: 'Compare carbon fibre and leather',
        description: 'See the side-by-side material comparison page.',
        href: '/compare/carbon-fiber-vs-leather',
      },
      {
        title: 'Read the installation process page',
        description: 'See the full step-by-step installation flow.',
        href: '/guide/installation-process',
      },
    ],
  },
  {
    slug: 'bmw-f30-g20-steering-compatibility',
    title: 'BMW F30 vs G20 Steering Wheel Compatibility Guide',
    description:
      'Which BMW steering wheels fit F-chassis versus G-chassis cars, where the two overlap, and the electrical differences that decide whether a swap is a bolt-on or a wiring job.',
    intro:
      'F30 and G20 owners ask the same question in different words: will this wheel fit my car? The honest answer depends less on the model badge than on the connector behind it.',
    definition:
      'BMW F-chassis (F30, F32, F80, F82, F10) and G-chassis (G20, G28, G80, G82) cars share a common steering-column boss pattern across much of the range, which is why one wheel can be listed for both. What differs is the airbag connector generation, the clock spring, and whether the car was built with paddle wiring.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'Where F and G chassis overlap',
        paragraphs: [
          'Mechanically, the splined boss on the end of the column is the shared part. A wheel cut for that spline will physically seat on an F30 and a G20 alike, which is why most of the CS-style range is listed as "BMW F & G Chassis" rather than model by model.',
          'What that listing means in practice is that the wheel bolts on and the airbag plugs in without an adapter. It does not mean every feature on the wheel will be live the moment it is fitted — that part is electrical, not mechanical.',
        ],
      },
      {
        title: 'Where they diverge',
        bullets: [
          'Airbag connector generation differs between earlier F-chassis and later G-chassis builds, so an airbag is not swapped between cars — you keep your own',
          'Paddle wiring is build-dependent: two G20s from the same year can differ depending on options',
          'Heated-rim wiring is present only where the car was optioned with it, and cannot be coded on without the loom',
          'Some E-chassis cars share a boss but use an entirely different airbag plug, which is why the E-fit wheels are listed separately',
        ],
      },
      {
        title: 'Wheels currently listed for F and G chassis',
        paragraphs: [
          'Rather than list chassis codes that go stale, here is the live catalogue with the fitment string recorded against each wheel.',
        ],
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'A G-chassis example',
        paragraphs: [
          'A recent G28 owner wanted a CS-style wheel at short notice. The wheel is listed for F and G chassis, the car already had paddles, and the job was a straight swap with no wiring — which is the good case this article is describing.',
        ],
        testimonialId: 'gogulan',
      },
      {
        title: 'How to check your own car',
        paragraphs: [
          'The reliable method is the VIN, not the model year. Your VIN decodes to the exact build sheet — which airbag generation the car left the factory with, whether the paddle loom is present, and whether the column was optioned with heating. Send it over WhatsApp and we will confirm fitment before you order rather than after.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Will an F30 steering wheel fit a G20?',
        answer:
          'The boss usually matches, so it will physically seat. Whether every function works depends on your car’s airbag connector generation and whether the paddle loom is present. Confirm by VIN before ordering.',
      },
      {
        question: 'Do I need to swap the airbag too?',
        answer:
          'No, and you should not. You keep your own airbag and it transfers onto the new wheel. That is what keeps the connector generation matched to your car.',
      },
      {
        question: 'Can paddles be added to a car that never had them?',
        answer:
          'Often yes. If the car can be coded for paddles, activation is RM50. If the loom has to be physically run, it is RM250.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW M3 / M6 Style Flat Bottom Steering',
        description: 'Listed for E and F chassis, RM749 — a common first upgrade on F-chassis cars.',
        href: '/collections/steering-wheel/m3-m6-flat-bottom-steering',
      },
      {
        title: 'F30 vs G20 comparison page',
        description: 'The side-by-side compatibility breakdown.',
        href: '/compare/f30-vs-g20-compatibility',
      },
      {
        title: 'Browse all steering wheels',
        description: 'Filter the full range by chassis and material.',
        href: '/collections/steering-wheel',
      },
    ],
  },
  {
    slug: 'choosing-bmw-steering-wheel-material',
    title: 'Choosing a BMW Steering Wheel Material: Leather, Alcantara or Carbon',
    description:
      'How Nappa leather, Alcantara and carbon fibre steering wheels actually differ in grip, durability and Malaysian humidity — and which one suits how you drive.',
    intro:
      'Material is the decision that changes how the car feels every single day. It is also the one most owners make from photographs, which is the wrong way round.',
    definition:
      'BMW steering wheel material refers to the covering on the rim: full Nappa leather, Alcantara (a suede-like microfibre), or a carbon fibre shell with leather grip sections. Each behaves differently in heat and humidity, wears differently over years, and changes the weight and feel of the wheel in your hands.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'Leather: the default for a reason',
        paragraphs: [
          'Full leather is what most BMWs leave the factory wearing, and it is the safest choice if the car is a daily driver. It tolerates heat, it cleans easily, and it ages in a way that most owners find acceptable — the grip areas darken and soften rather than degrading.',
          'In Malaysian conditions leather has one clear advantage: it does not hold moisture. A car parked in the sun gets hot, but a leather rim cools quickly once the air conditioning is running, and it does not stay damp on a humid morning the way suede does.',
        ],
      },
      {
        title: 'Alcantara: grip at a maintenance cost',
        paragraphs: [
          'Alcantara grips better than leather, particularly when your hands are warm, which is why it appears on M-division wheels and on cars that see track use. The texture also reduces the slight glossiness that a leather rim develops after a few years.',
          'The cost is upkeep. Alcantara holds oils from skin and sunscreen, and in a humid climate it takes longer to dry out. On a car driven daily in traffic, the grip zones will show wear sooner than leather would. It rewards owners who clean the interior regularly and punishes those who do not.',
        ],
      },
      {
        title: 'Carbon fibre: stiffness and appearance',
        paragraphs: [
          'A carbon wheel is a carbon shell with leather or Alcantara at the grip positions — you are not holding bare weave. What the carbon changes is the stiffness of the rim and the appearance of the spokes and lower trim.',
          'It is the most visually obvious upgrade from the driver’s seat, and the one that reads most clearly as aftermarket. Whether that is the point or the problem depends entirely on what you want from the car.',
        ],
      },
      {
        title: 'Current pricing by material',
        paragraphs: [
          'The catalogue below is live. Alcantara and full-leather CS-style wheels sit close together; full carbon carries the premium.',
        ],
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'What owners report',
        paragraphs: [
          'One recent job combined a wheel and a digital cluster in the same visit, which is a common pairing when an owner is refreshing an older interior rather than changing one part.',
        ],
        testimonialId: 'einx',
      },
      {
        title: 'Seeing the finishes on a real car',
        mediaIds: ['ig-cs-silver', 'tt-cs-carbon-trim'],
        mediaCaption: 'Original CS in silver trim, and the CS Style full leather with carbon trim.',
      },
    ],
    faqs: [
      {
        question: 'Is Alcantara a bad idea in Malaysian humidity?',
        answer:
          'Not bad, but higher maintenance. It grips better than leather and looks sharper for longer if you clean the interior regularly. On a car that sits in traffic every day and rarely gets cleaned, leather will hold up better.',
      },
      {
        question: 'Is a carbon fibre wheel actually lighter?',
        answer:
          'Marginally, and not by enough to change how the car drives. Choose carbon for the stiffness of the rim and how it looks, not for weight saving.',
      },
      {
        question: 'Which material is closest to factory?',
        answer:
          'Full leather with a silver or carbon trim insert. The CS Style Full Leather in silver trim reads close to an OEM wheel until you notice the flat bottom.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW M3 / M6 Carbon Fibre Steering',
        description: 'Carbon shell with leather grip zones, RM999 — the entry point into carbon.',
        href: '/collections/steering-wheel/m3-carbon-fibre-steering',
      },
      {
        title: 'BMW CS Style Full Alcantara Steering',
        description: 'Full Alcantara rim, RM1,399, for F and G chassis.',
        href: '/collections/steering-wheel/bmw-cs-style-full-alcantara-steering',
      },
      {
        title: 'Carbon fibre vs leather, side by side',
        description: 'The direct material comparison.',
        href: '/compare/carbon-fiber-vs-leather',
      },
    ],
  },
  {
    slug: 'bmw-steering-wheel-installation-cost-malaysia',
    title: 'BMW Steering Wheel Installation Cost in Malaysia',
    description:
      'What BMW steering wheel installation costs in Malaysia: the RM100 fitting fee, when paddle activation is RM50 versus RM250, and which quotes should make you walk away.',
    intro:
      'The wheel price is the number people compare. The installation line is the one that decides whether the job is done properly.',
    definition:
      'BMW steering wheel installation covers removing the factory wheel, transferring the driver airbag, torquing the new wheel to specification, and verifying that the airbag, horn, paddles and steering-angle sensor all function afterwards. At Steermaster the standard fee is RM100, with paddle shift activation quoted separately.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'The actual numbers',
        bullets: [
          'Standard steering wheel installation: RM100',
          'Paddle shift activation by coding: RM50',
          'Paddle shift activation requiring physical wiring: RM250',
          'Delivery of the product: free',
          'Fitting in Kuala Lumpur or Johor Bahru: by appointment',
        ],
      },
      {
        title: 'Why paddle activation has two prices',
        paragraphs: [
          'Some BMWs were built with the paddle loom present but the feature switched off in software — usually because the original buyer did not option it. On those cars activation is a coding job, and RM50 covers it.',
          'Other cars never had the wiring. There the loom has to be run through the column and the module told to expect it, which is a different amount of work and carries the RM250 figure. Neither price is negotiable by chassis code alone, because two identical-looking cars can differ. The VIN is what settles it.',
        ],
      },
      {
        title: 'What the fee should include',
        paragraphs: [
          'A fitting fee that does not include a post-installation function check is not a fitting fee, it is a wheel swap. The check matters because the failure modes are quiet: an airbag connector that is seated but not latched will pass a visual inspection and fail in a collision.',
          'The work should also leave no trace. Clean routing, no cut factory connectors, no scratched column shroud. That is the difference an owner notices two years later, not on collection day.',
        ],
        testimonialId: 'kerwin',
      },
      {
        title: 'Wheel prices to budget alongside it',
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'Quotes to be careful with',
        bullets: [
          'Any quote that involves replacing your airbag with a third-party unit',
          'Any job where the clock spring is cut, spliced or bypassed',
          'A price with no post-fitment function check described',
          'Paddle activation quoted before anyone has seen your VIN',
          'A workshop that cannot tell you what it will do if the SRS light comes on afterwards',
        ],
      },
    ],
    faqs: [
      {
        question: 'How much is BMW steering wheel installation in Malaysia?',
        answer:
          'RM100 for standard installation. Paddle shift activation is RM50 where the car can be coded for it, or RM250 where the wiring has to be physically run.',
      },
      {
        question: 'Is delivery charged separately?',
        answer:
          'No. Delivery of the product is free — the installation fee is the variable part, and you can also bring the car to the workshop instead.',
      },
      {
        question: 'Can I fit the wheel myself?',
        answer:
          'Physically it is not a difficult job, but it involves handling a live airbag and the steering column. If you fit it yourself, warranty on fitment-related faults does not apply.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW CS Style Full Leather Steering [Carbon Trim]',
        description: 'RM1,399 plus RM100 installation — the price worked through in this article.',
        href: '/collections/steering-wheel/bmw-cs-style-full-leather-steering-carbon-trim',
      },
      {
        title: 'Installation process, step by step',
        description: 'What actually happens to the car during fitment.',
        href: '/guide/installation-process',
      },
      {
        title: 'Return and refund policy',
        description: 'Coverage for defective products and exchanges.',
        href: '/return-policy',
      },
    ],
  },
  {
    slug: 'factory-vs-custom-bmw-steering-wheel',
    title: 'Factory vs Custom BMW Steering Wheel: Which Is Worth It',
    description:
      'An honest comparison of keeping the factory BMW wheel, buying a genuine M-division wheel, or fitting a custom CS-style replacement — cost, resale and warranty included.',
    intro:
      'There are three real options, not two, and the middle one is the one most owners do not know exists.',
    definition:
      'A factory BMW steering wheel is the unit the car was built with. A genuine upgrade is an OEM M-division or CS wheel retrofitted from another model. A custom wheel is an aftermarket rim built to the same boss and airbag interface. All three keep the original airbag; they differ in cost, availability and how the car reads afterwards.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'Keeping the factory wheel',
        paragraphs: [
          'The strongest argument for doing nothing is resale on a car you plan to sell soon, and the fact that a worn factory wheel can often be refinished rather than replaced. If the only complaint is that the leather has gone shiny at 9 and 3, refinishing is the cheaper answer.',
          'The argument against is that BMW’s base wheels on non-M cars are thin-rimmed and were built to a cost. On an otherwise well-specified car it is often the part that feels least special.',
        ],
      },
      {
        title: 'Genuine OEM retrofit',
        paragraphs: [
          'A genuine M or CS wheel from a higher model is the option that leaves the car looking entirely factory, because it is. It carries the correct part markings, and a buyer who knows BMWs will recognise it as the real thing.',
          'The trade-off is supply and price. Genuine units come up when they come up, and they cost accordingly. Our Original CS Steering in silver trim is this category — a genuine BMW design at RM1,499, listed for G Series.',
        ],
      },
      {
        title: 'Custom CS-style and M-style wheels',
        paragraphs: [
          'This is where most of the range sits, and where the price advantage is. A CS-style wheel gives you the flat bottom, the thicker rim and the material choice without waiting for a genuine part to surface. Fitment and airbag interface are the same; what differs is that the part is not BMW-stamped.',
          'For an owner keeping the car, that distinction usually matters less than the daily improvement in how the wheel feels. For an owner selling within a year, the genuine part is the safer money.',
        ],
        testimonialId: 'kerwin',
      },
      {
        title: 'Current options across all three routes',
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'A finished example',
        paragraphs: [
          'An F10 interior brought up to date with a carbon M5-style wheel and a digital cluster together — the combination that changes the cabin most for the money.',
        ],
        mediaIds: ['ig-f10-carbon-cluster', 'ig-f10-interior'],
      },
    ],
    faqs: [
      {
        question: 'Does an aftermarket steering wheel hurt resale value?',
        answer:
          'It can, on a car sold to a buyer who wants originality. Keep your factory wheel rather than selling it — refitting it before sale costs another fitting fee but removes the objection entirely.',
      },
      {
        question: 'Is a genuine BMW CS wheel worth the extra over a CS-style one?',
        answer:
          'If you are selling within a year, or you want the part markings to be correct, yes. If you are keeping the car and want the shape and material, the CS-style wheels give you the same daily experience for less.',
      },
      {
        question: 'Do custom wheels void the BMW warranty?',
        answer:
          'Fitting a wheel does not void a whole-car warranty, but a dealer can decline a claim on a fault they attribute to the modification. Keeping the fitment clean and reversible is what protects you.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW Original CS Steering [Silver Trim]',
        description: 'Genuine BMW CS design with silver trim, RM1,499, for G Series.',
        href: '/collections/steering-wheel/bmw-original-cs-steering-silver',
      },
      {
        title: 'BMW M Performance Alcantara Steering',
        description: 'The closest thing to a factory M-division wheel without leaving the OEM airbag behind.',
        href: '/collections/steering-wheel/bmw-m-performance-alcantara-steering',
      },
      {
        title: 'Read the main upgrade guide',
        description: 'Pricing, fitment and installation in one place.',
        href: '/blog/bmw-steering-wheel-upgrade-guide-malaysia',
      },
    ],
  },
  {
    slug: 'best-bmw-steering-wheel-for-daily-driving',
    title: 'The Best BMW Steering Wheel for Daily Driving',
    description:
      'Which BMW steering wheel actually suits daily traffic in Malaysia — rim thickness, material in heat and humidity, and why the most aggressive option is rarely the right one.',
    intro:
      'A wheel that is brilliant on a Sunday morning can be tiring by Wednesday. Daily driving rewards different choices than a spec sheet does.',
    definition:
      'For daily driving, the best BMW steering wheel is the one that stays comfortable in stop-start traffic and in heat: a moderate rim thickness, a material that does not hold moisture, and a shape that does not fight you at parking speeds. That is usually full leather with a flat bottom, not full Alcantara or full carbon.',
    publishedAt: '2026-06-08',
    updatedAt: '2026-09-10',
    sections: [
      {
        title: 'Rim thickness matters more than material',
        paragraphs: [
          'Most owners choose material first and discover thickness second. In daily traffic, thickness is what you actually notice — a very thick rim is tiring to hold at low speed and awkward for hand-over-hand parking, especially for smaller hands.',
          'The CS-style wheels are noticeably chunkier than a base factory wheel. That is the point of them, and most people adapt within a week. But if you spend two hours a day in traffic, it is worth handling one before ordering.',
        ],
      },
      {
        title: 'Flat bottom: helpful or not?',
        paragraphs: [
          'A flat bottom genuinely helps ingress and egress in a low-slung car, and it gives your right knee more room on a long drive. It is not just styling.',
          'Where it hurts slightly is parking. Hand-over-hand on a flat-bottom wheel means one position where the rim is not where your hand expects it. Most drivers stop noticing quickly.',
        ],
      },
      {
        title: 'Material in Malaysian conditions',
        paragraphs: [
          'A car parked outside gets genuinely hot, and the wheel is the first thing you touch. Leather heats up but sheds it quickly. Alcantara stays cooler to the touch initially but holds humidity, and on a daily car in this climate the grip zones will mat down faster than leather will wear.',
          'Carbon spokes get hot in direct sun. It is a real consideration if the car lives outdoors rather than in a basement car park.',
        ],
      },
      {
        title: 'What we would fit to a daily car',
        paragraphs: [
          'For most owners driving every day: a full leather CS-style wheel with a silver or carbon trim insert. It gives the shape and the thicker rim without the maintenance load of Alcantara, and it reads close enough to factory that it does not date.',
        ],
        livePriceCategory: 'Steering Wheel',
      },
      {
        title: 'From owners who drive theirs daily',
        testimonialId: 'hady',
      },
    ],
    faqs: [
      {
        question: 'Is Alcantara comfortable for daily driving in Malaysia?',
        answer:
          'It grips well but holds humidity and shows wear faster on a car driven every day. If the car is a daily and you want Alcantara, expect to clean the grip zones regularly.',
      },
      {
        question: 'Does a flat bottom wheel make parking harder?',
        answer:
          'Slightly, at first. Hand-over-hand steering has one position where the rim is flat. Most drivers stop noticing within a week, and the extra knee room on long drives is a real gain.',
      },
      {
        question: 'Which wheel do you recommend for a daily-driven F30 or G20?',
        answer:
          'The CS Style Full Leather, in silver or carbon trim, at RM1,299-1,399. It gives you the flat bottom and thicker rim while staying low-maintenance in heat and humidity.',
      },
    ],
    relatedLinks: [
      {
        title: 'BMW CS Style Full Leather Steering [Silver Trim]',
        description: 'RM1,299 — the low-maintenance daily-driver pick from this article.',
        href: '/collections/steering-wheel/bmw-cs-style-full-leather-steering-silver-trim',
      },
      {
        title: 'Flat bottom vs round',
        description: 'The shape comparison in full.',
        href: '/compare/flat-bottom-vs-round',
      },
      {
        title: 'Choosing a material',
        description: 'Leather, Alcantara and carbon compared for this climate.',
        href: '/blog/choosing-bmw-steering-wheel-material',
      },
    ],
  },
];


export function getComparePage(slug: string) {
  return comparePages.find((page) => page.slug === slug);
}

export function getBlogArticle(slug: string) {
  return blogArticles.find((article) => article.slug === slug);
}
