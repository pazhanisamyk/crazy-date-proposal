export type VibeOption = {
  id: string;
  name: string;
  image: string;
  enabled: boolean;
};

export type DateData = {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  vibes: string[];
  note?: string;
  proposalId?: string;
};

export type DateStep =
  | 'welcome'
  | 'yes-confirmation'
  | 'date-selection'
  | 'vibe-selection'
  | 'confirmation'
  | 'seal'
  | 'success';

export type SiteConfig = {
  general: {
    siteTitle: string;
    siteDescription: string;
    footerText: string;
  };
  welcome: {
    headline: string;
    subtitle: string;
    yesButtonText: string;
    noButtonTexts: string[];
  };
  yesConfirmation: {
    emoji: string;
    headline: string;
    quote: string;
    buttonText: string;
  };
  datePicker: {
    headline: string;
    subtitle: string;
    dateLabel: string;
    timeLabel: string;
    hintText: string;
    selectedHintText: string;
    buttonText: string;
  };
  vibeSelector: {
    headline: string;
    subtitle: string;
    buttonText: string;
    footerQuote: string;
    vibes: VibeOption[];
  };
  confirmation: {
    headline: string;
    subtitle: string;
    quote: string;
    buttonText: string;
  };
  seal: {
    headline: string;
    subtitle: string;
    treatyTitle: string;
    treatySubtitle: string;
    promises: string[];
    buttonText: string;
    holdHint: string;
    stampText: string;
    processingSteps: string[];
  };
  success: {
    headline: string;
    subtitle: string;
    quote: string;
    resetButtonText: string;
  };
};

export type SelectedVibeSnapshot = {
  id: string;
  name: string;
};

export type DateProposalRecord = {
  _id: string;
  date: string;
  time: string;
  vibes: string[];
  vibeSnapshots: SelectedVibeSnapshot[];
  note?: string;
  createdAt: string;
};
