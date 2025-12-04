export interface IdentificationResult {
  name: string;
  scientificName: string;
  category: string;
  description: string;
  keyFeatures: string[];
  funFacts: string[];
  dangerLevel?: string; 
  similarItems: string[]; 
}

export interface AppState {
  view: 'home' | 'camera' | 'processing' | 'result' | 'error';
  imageSrc: string | null;
  result: IdentificationResult | null;
  error: string | null;
}