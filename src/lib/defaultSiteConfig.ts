import { SiteConfig, VibeOption } from '@/types/dating';

export const AVAILABLE_ASSET_IMAGES: string[] = [
  '/assets/pani_poori.jpg',
  '/assets/roadside_kaalan.jpg',
  '/assets/fried_rice.webp',
  '/assets/coffee.jpg',
  '/assets/pizza.jpg',
  '/assets/chocolate.jpg',
  '/assets/biscuit.jpg',
  '/assets/ice_cream.webp',
  '/assets/burger.jpg',
  '/assets/momos.jpeg',
  '/assets/movie.jpg',
  '/assets/movie1.jpg',
  '/assets/long_drive.jpg',
  '/assets/beach_walk.jpg',
  '/assets/surprise_me.jpg',
];

export const DEFAULT_VIBE_OPTIONS: VibeOption[] = [
  { id: 'pani-poori', name: 'Pani Poori 😋', image: '/assets/pani_poori.jpg', enabled: true },
  { id: 'kaalan', name: 'Roadside Kaalan 🍄', image: '/assets/roadside_kaalan.jpg', enabled: true },
  { id: 'fried-rice', name: 'Fried Rice 🍚', image: '/assets/fried_rice.webp', enabled: true },
  { id: 'coffee', name: 'Coffee ☕', image: '/assets/coffee.jpg', enabled: true },
  { id: 'pizza', name: 'Pizza 🍕', image: '/assets/pizza.jpg', enabled: true },
  { id: 'chocolate', name: 'Chocolate 🍫', image: '/assets/chocolate.jpg', enabled: true },
  { id: 'biscuit', name: 'Biscuit 🍪', image: '/assets/biscuit.jpg', enabled: true },
  { id: 'ice-cream', name: 'Ice Cream 🍦', image: '/assets/ice_cream.webp', enabled: true },
  { id: 'burger', name: 'Burger 🍔', image: '/assets/burger.jpg', enabled: true },
  { id: 'momos', name: 'Momos 🥟', image: '/assets/momos.jpeg', enabled: true },
  { id: 'movie', name: 'Movie 🎬', image: '/assets/movie.jpg', enabled: true },
  { id: 'long-drive', name: 'Long Drive 🏍️', image: '/assets/long_drive.jpg', enabled: true },
  { id: 'beach-walk', name: 'Beach Walk 🌊', image: '/assets/beach_walk.jpg', enabled: true },
  { id: 'surprise-me', name: 'Surprise Me 🎁', image: '/assets/surprise_me.jpg', enabled: true },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  general: {
    siteTitle: 'Will you go on a date with me? ❤️',
    siteDescription: 'A very serious, highly coordinated, and completely suspicious digital date proposal. 😌',
    footerText: '"Someone put way too much effort into asking one person on a date." 😌💖',
  },
  welcome: {
    headline: 'Will you go on a date with me? ❤️',
    subtitle: 'Choose wisely. One option leads to premium food and great memories, the other is aggressively self-defending. 😌',
    yesButtonText: 'YES! ❤️',
    noButtonTexts: [
      'No 😭',
      'Are you sure? 🤔',
      'Think again! 😳',
      'Really? 💔',
      'Please? 🥺',
      "Don't do this! 😭",
      'Wrong button! ❌',
      'Nice try! 😏',
      "You can't escape love ❤️",
    ],
  },
  yesConfirmation: {
    emoji: '😳❤️🎉',
    headline: 'Wait... you actually said YES??',
    quote: '"I was so ready for you to say no 😭, now I actually have to step up and make this happen!"',
    buttonText: "OKAY, LET'S PLAN IT! 👀",
  },
  datePicker: {
    headline: 'So... when are you free? 👀',
    subtitle: "Let's pretend we're both extremely busy and this requires serious scheduling coordinates.",
    dateLabel: 'Pick a day 📅',
    timeLabel: 'What time? ⏰',
    hintText: '"When should I come steal you? 👀"',
    selectedHintText: 'Excellent choice. I knew you had taste. 😌',
    buttonText: 'SET THE DATE ❤️',
  },
  vibeSelector: {
    headline: 'What are we feeling? 😋',
    subtitle: 'Pick your vibe. You can choose one or multiple!',
    buttonText: "THAT'S THE VIBE ❤️",
    footerQuote: '"Okay, this is getting serious."',
    vibes: DEFAULT_VIBE_OPTIONS,
  },
  confirmation: {
    headline: "Glad you didn't say no. ❤️",
    subtitle: "Be ready by {time}, I'm coming to get you 😌",
    quote: '"You picked the vibes, so I\'m trusting your excellent decision-making skills."',
    buttonText: 'OK, I ACCEPT ❤️',
  },
  seal: {
    headline: 'Seal the Deal 💌',
    subtitle: 'No fees, no catch — just one official pinky promise to lock in our date forever. 😌',
    treatyTitle: 'Official Date Treaty',
    treatySubtitle: 'Zero cost • 100% good vibes • Unbreakable pinky promise ❤️',
    promises: [
      'Mandatory smiles & top-tier food energy',
      'Zero awkward silences (only cute ones)',
      'Phones down when the food arrives',
      'No last-minute escapes allowed 😌',
    ],
    buttonText: 'PRESS & HOLD TO SEAL ❤️',
    holdHint: 'Hold (or tap) to stamp your official promise',
    stampText: 'PINKY PROMISE SEALED ❤️',
    processingSteps: [
      'Locking in date & time coordinates...',
      'Checking romantic compatibility (1000%)...',
      'Stamping the Official Date Treaty...',
      'Officially sealed with love ❤️',
    ],
  },
  success: {
    headline: 'DATE CONFIRMED! 🎉❤️',
    subtitle: 'Congratulations. You are officially going on a date with me.',
    quote: '"Pinky promise locked. No cancellations. No escaping now. 😌❤️"',
    resetButtonText: 'START OVER',
  },
};

export function cloneDefaultSiteConfig(): SiteConfig {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG)) as SiteConfig;
}

export function getSelectedVibes(selectedIds: string[], vibes: VibeOption[]): VibeOption[] {
  return selectedIds
    .map((id) => vibes.find((v) => v.id === id))
    .filter((v): v is VibeOption => Boolean(v));
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return 'TBD';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return 'TBD';
  const [hourStr, minStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const minute = Number(minStr);
  if (isNaN(hour) || isNaN(minute)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}
