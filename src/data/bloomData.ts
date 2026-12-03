export interface FloralUniverse {
  id: 'roses' | 'peonies' | 'sunflowers' | 'lavender' | 'lilies' | 'tulips';
  index: string;
  name: string;
  shortName: string;
  quote: string;
  description: string;
  languageMeaning: string;
  languagePoem: string;
  palette: {
    deep: string;
    mid: string;
    soft: string;
    bgFrom: string;
    bgTo: string;
    text: string;
    accent: string;
  };
  bouquetSrc: string;
  flowerSrc: string;
  petalCount: number;
  ribbonColor: string;
  petalFallbackColors: string[];
}

export const FLORAL_UNIVERSES: FloralUniverse[] = [
  {
    id: 'roses',
    index: '01',
    name: 'Eternal Roses',
    shortName: 'ROSES',
    quote: 'Love in full bloom.',
    description:
      'Velvety crimson petals hand-tied in crimson satin—an unmistakable declaration of timeless devotion.',
    languageMeaning: 'Love',
    languagePoem: 'Deep velvet whispers what words leave unspoken.',
    palette: {
      deep: '#590D22',
      mid: '#A4133C',
      soft: '#FFB3C1',
      bgFrom: '#2B0712',
      bgTo: '#590D22',
      text: '#FFF8F1',
      accent: '#FFB3C1',
    },
    bouquetSrc: '/assets/bouquets/roses.webp',
    flowerSrc: '/assets/flowers/roses.webp',
    petalCount: 6,
    ribbonColor: '#A4133C',
    petalFallbackColors: ['#A4133C', '#800F2F', '#C9184A', '#52634B'],
  },
  {
    id: 'peonies',
    index: '02',
    name: 'Peony Dreams',
    shortName: 'PEONIES',
    quote: 'Softness in every petal.',
    description:
      'Cloud-like blush layers and plump morning buds wrapped in silk—a fleeting romance captured in bloom.',
    languageMeaning: 'Romance',
    languagePoem: 'A hundred silken folds unfolding like a secret.',
    palette: {
      deep: '#B76E79',
      mid: '#ECA8BA',
      soft: '#FFF0F5',
      bgFrom: '#4A242D',
      bgTo: '#8D4B58',
      text: '#FFF8F1',
      accent: '#FFE0EA',
    },
    bouquetSrc: '/assets/bouquets/peonies.webp',
    flowerSrc: '/assets/flowers/peonies.webp',
    petalCount: 6,
    ribbonColor: '#ECA8BA',
    petalFallbackColors: ['#ECA8BA', '#F4C2D0', '#B76E79', '#FFE5EE'],
  },
  {
    id: 'sunflowers',
    index: '03',
    name: 'Golden Sunshine',
    shortName: 'SUNFLOWERS',
    quote: 'Send a little sunshine.',
    description:
      'Radiant golden crowns turned toward the light, radiating warmth, optimism, and effortless joy.',
    languageMeaning: 'Happiness',
    languagePoem: 'Born to follow the sun and warm every room.',
    palette: {
      deep: '#C98B19',
      mid: '#F8C537',
      soft: '#FFF1B8',
      bgFrom: '#472E06',
      bgTo: '#94620D',
      text: '#FFFDF7',
      accent: '#FFF1B8',
    },
    bouquetSrc: '/assets/bouquets/sunflowers.webp',
    flowerSrc: '/assets/flowers/sunflowers.webp',
    petalCount: 6,
    ribbonColor: '#F8C537',
    petalFallbackColors: ['#F8C537', '#E5A91A', '#FFF1B8', '#52634B'],
  },
  {
    id: 'lavender',
    index: '04',
    name: 'Lavender Whisper',
    shortName: 'LAVENDER',
    quote: 'Beauty in the quiet.',
    description:
      'Fragrant Provençal sprigs in twilight violet—crafted for stillness, grace, and unhurried moments.',
    languageMeaning: 'Calm',
    languagePoem: 'A soft exhale of summer wind over silver fields.',
    palette: {
      deep: '#493267',
      mid: '#9676BA',
      soft: '#E8DDF5',
      bgFrom: '#231636',
      bgTo: '#493267',
      text: '#F9F5FF',
      accent: '#E8DDF5',
    },
    bouquetSrc: '/assets/bouquets/lavender.webp',
    flowerSrc: '/assets/flowers/lavender.webp',
    petalCount: 6,
    ribbonColor: '#9676BA',
    petalFallbackColors: ['#9676BA', '#7A56A3', '#E8DDF5', '#6B7E64'],
  },
  {
    id: 'lilies',
    index: '05',
    name: 'Ivory Elegance',
    shortName: 'LILIES',
    quote: 'Purity in every bloom.',
    description:
      'Sculptural ivory trumpets kissed with morning dew, balanced by deep botanical foliage.',
    languageMeaning: 'Elegance',
    languagePoem: 'Poised in ivory stillness, luminous and serene.',
    palette: {
      deep: '#52634B',
      mid: '#DCDDC9',
      soft: '#FFF9EE',
      bgFrom: '#242E21',
      bgTo: '#465640',
      text: '#FFF9EE',
      accent: '#E8E9D8',
    },
    bouquetSrc: '/assets/bouquets/lilies.webp',
    flowerSrc: '/assets/flowers/lilies.webp',
    petalCount: 6,
    ribbonColor: '#DCDDC9',
    petalFallbackColors: ['#FFF9EE', '#E7E7D6', '#52634B', '#C5A46D'],
  },
  {
    id: 'tulips',
    index: '06',
    name: 'Tulip Symphony',
    shortName: 'TULIPS',
    quote: 'Every moment deserves flowers.',
    description:
      'Vibrant coral-peach stems curving in graceful harmony—modern, expressive, and full of life.',
    languageMeaning: 'Affection',
    languagePoem: 'A gentle gesture that turns ordinary days into art.',
    palette: {
      deep: '#D85C55',
      mid: '#FFA98E',
      soft: '#FFE5D5',
      bgFrom: '#541E1B',
      bgTo: '#A8423C',
      text: '#FFF8F3',
      accent: '#FFE5D5',
    },
    bouquetSrc: '/assets/bouquets/tulips.webp',
    flowerSrc: '/assets/flowers/tulips.webp',
    petalCount: 6,
    ribbonColor: '#FFA98E',
    petalFallbackColors: ['#FF8C73', '#D85C55', '#FFA98E', '#FFE5D5'],
  },
];

export interface StoryChapter {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  imageSrc: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'garden',
    eyebrow: '01 / DAWN HARVEST',
    title: 'Awakened at Sunrise',
    caption:
      'Cut at first light while petals hold the coolness of dawn and every stem is at its most luminous.',
    imageSrc: '/assets/story/garden.webp',
  },
  {
    id: 'dew',
    eyebrow: '02 / LIVING DETAIL',
    title: 'Kissed by Morning Dew',
    caption:
      'Selected stem by stem for velvety texture, natural scent, and the subtle poetry of organic imperfection.',
    imageSrc: '/assets/story/dew.webp',
  },
  {
    id: 'studio',
    eyebrow: '03 / THE ATELIER',
    title: 'Composed by Hand',
    caption:
      'Inside our quiet studio, florists balance silhouette, rhythm, and movement like a sculptural still life.',
    imageSrc: '/assets/story/studio.webp',
  },
  {
    id: 'wrapping',
    eyebrow: '04 / THE FINISHING TOUCH',
    title: 'Dressed in Silk & Cotton',
    caption:
      'Folded in archival French paper and finished with hand-tied satin ribbon, ready to be remembered.',
    imageSrc: '/assets/story/wrapping.webp',
  },
];

export interface WrapStyle {
  id: 'ivory-gold' | 'blush-burgundy' | 'green-cream';
  name: string;
  subtitle: string;
  paperColor: string;
  ribbonColor: string;
  accentColor: string;
  wrappedSrc: string;
}

export const WRAP_STYLES: WrapStyle[] = [
  {
    id: 'ivory-gold',
    name: 'Ivory & Gold',
    subtitle: 'Archival cotton wrap with gilded satin bow',
    paperColor: '#FFF8F1',
    ribbonColor: '#C5A46D',
    accentColor: '#792B43',
    wrappedSrc: '/assets/wrapping/ivory-gold.webp',
  },
  {
    id: 'blush-burgundy',
    name: 'Blush & Burgundy',
    subtitle: 'Rose-tinted parchment with deep wine ribbon',
    paperColor: '#F7D9E2',
    ribbonColor: '#792B43',
    accentColor: '#590D22',
    wrappedSrc: '/assets/wrapping/blush-burgundy.webp',
  },
  {
    id: 'green-cream',
    name: 'Botanical & Cream',
    subtitle: 'Sage linen wrap with raw silk cream ribbon',
    paperColor: '#DCE2D6',
    ribbonColor: '#52634B',
    accentColor: '#FFF8F1',
    wrappedSrc: '/assets/wrapping/green-cream.webp',
  },
];

export interface OccasionCampaign {
  id: string;
  title: string;
  subtitle: string;
  flowerId: FloralUniverse['id'];
  moodColor: string;
  tagline: string;
}

export const OCCASION_CAMPAIGNS: OccasionCampaign[] = [
  {
    id: 'birthdays',
    title: 'Birthdays',
    subtitle: 'Celebrate another year in full color.',
    flowerId: 'sunflowers',
    moodColor: '#F8C537',
    tagline: 'Radiant & Joyful',
  },
  {
    id: 'weddings',
    title: 'Weddings',
    subtitle: 'Sculptural ivory blooms for forever.',
    flowerId: 'lilies',
    moodColor: '#DCDDC9',
    tagline: 'Timeless & Pure',
  },
  {
    id: 'romance',
    title: 'Romance',
    subtitle: 'Crimson velvet and blush silk.',
    flowerId: 'roses',
    moodColor: '#A4133C',
    tagline: 'Deeply Devoted',
  },
  {
    id: 'celebrations',
    title: 'Celebrations',
    subtitle: 'Lush peonies for milestones worth savoring.',
    flowerId: 'peonies',
    moodColor: '#ECA8BA',
    tagline: 'Effortlessly Grand',
  },
  {
    id: 'thank-you',
    title: 'Thank You',
    subtitle: 'Quiet grace in fragrant lavender.',
    flowerId: 'lavender',
    moodColor: '#9676BA',
    tagline: 'Warm & Grateful',
  },
  {
    id: 'just-because',
    title: 'Just Because',
    subtitle: 'No calendar needed to make someone smile.',
    flowerId: 'tulips',
    moodColor: '#FFA98E',
    tagline: 'Spontaneous Art',
  },
];
