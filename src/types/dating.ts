export type DateData = {
  date: string; // YYYY-MM-DD
  time: string;
  vibes: string[];
};

export type DateStep =
  | 'welcome'
  | 'yes-confirmation'
  | 'date-selection'
  | 'vibe-selection'
  | 'confirmation'
  | 'payment'
  | 'success';
