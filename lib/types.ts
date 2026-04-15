export interface DosageItem {
  ingredient: string;
  amount: string;
  note: string;
  daily_recommended: string;
}

export interface Reference {
  title: string;
  url: string;
}

export type SafetyVerdict = "SAFE" | "CAUTION" | "AVOID";

export interface MixResult {
  ingredients: string[];
  health_goal?: string;
  // Safety verdict — shown first, above all else
  safety_verdict: SafetyVerdict;
  safety_reason: string;
  // Optimal ingestion window
  optimal_window_start: string;
  optimal_window_end: string;
  optimal_window_tag: string;
  metabolic_peak_time: string;
  window_duration: string;
  circadian_type: string;
  // Performance metrics
  efficacy_score: number;
  synergy_index: number;
  bioavailability: number;
  neuro_impact: number;
  efficacy_grade: string;
  // Stats
  synthesis_rate: number;
  energy_yield: number;
  energy_density: string;
  compatibility_score: number;
  // Benefits & warnings
  bio_benefits: string[];
  warning_title: string;
  warning_detail: string;
  // Score rationale
  score_rationale: string;
  // Mechanism & culture
  biochemical_mechanism: string;
  cultural_origin: string;
  // Dosage
  dosage: DosageItem[];
  dosage_note: string;
  // Pairings
  recommended_pairings: string[];
  references: Reference[];
  created_at: string;
}
