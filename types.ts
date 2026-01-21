
export interface GeneratorSettings {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  customChars: string;
  excludeChars: string;
}

export interface HistoryItem {
  id: string;
  value: string;
  timestamp: number;
  settings: GeneratorSettings;
}

export type StrengthLevel = 'Too Short' | 'Weak' | 'Fair' | 'Good' | 'Strong';

export interface StrengthBreakdown {
  level: StrengthLevel;
  score: number;
  factors: {
    hasLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}
