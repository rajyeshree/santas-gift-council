export type ElfId = "practical" | "sentimental" | "chaotic";

export type StoryState =
  | "welcome"
  | "input"
  | "validating"
  | "generating"
  | "workshop"
  | "practical_elf"
  | "sentimental_elf"
  | "chaotic_elf"
  | "santa_decision"
  | "gift_opening"
  | "gift_revealed"
  | "error";

export type ScreenId = "story" | "dashboard";

export interface GiftRequest {
  interests: string;
  budget: number;
  recipient_name?: string | null;
  age_group?: string | null;
  relationship?: string | null;
  occasion?: string | null;
  category?: string | null;
  refinement_note?: string | null;
  previous_gifts?: string[];
  force_demo?: boolean;
}

export interface GiftCandidate {
  id: string;
  name: string;
  description: string;
  estimated_price_inr: number;
  category: string;
  why_it_matches: string;
  practical_usefulness: string;
  emotional_value: string;
  originality_score: number;
  visual_theme: string;
  image_search_query?: string | null;
  image_url?: string | null;
}

export interface ElfOpinion {
  elf_id: ElfId;
  elf_name: string;
  personality_label: string;
  recommended_gift_id: string;
  recommended_gift_name: string;
  estimated_price_inr: number;
  image_url?: string | null;
  visual_theme?: string;
  opening_quip: string;
  argument: string;
  best_reason: string;
  rebuttal_to_others: string;
}

export interface EvaluationCriterion {
  criterion: string;
  rating_label: string;
  summary: string;
}

export interface SantaDecision {
  selected_gift_id: string;
  selected_gift_name: string;
  estimated_price_inr: number;
  category: string;
  winning_elf_id: ElfId;
  image_url?: string | null;
  visual_theme?: string;
  santa_deliberation?: string;
  santa_quote: string;
  why_selected: string;
  interest_match_explanation: string;
  budget_fit_explanation: string;
  why_won_against_others: string;
  evaluation_breakdown: EvaluationCriterion[];
  price_disclaimer: string;
}

export interface CouncilResponse {
  session_id: string;
  mode: "live_ai" | "demo";
  mode_notice: string;
  model_used?: string | null;
  created_at: string;
  request: GiftRequest;
  candidates: GiftCandidate[];
  elves: ElfOpinion[];
  santa_decision: SantaDecision;
}

export interface SavedGiftRecord {
  id: string;
  recipient_label: string;
  interests: string;
  budget: number;
  occasion?: string | null;
  selected_gift_name: string;
  estimated_price_inr: number;
  category: string;
  winning_elf_id: ElfId;
  mode: "live_ai" | "demo";
  created_at: string;
  council_result: CouncilResponse;
}

export interface HistoryItem {
  id: string;
  recipient_label: string;
  interests: string;
  budget: number;
  selected_gift_name: string;
  estimated_price_inr: number;
  mode: "live_ai" | "demo";
  created_at: string;
  council_result: CouncilResponse;
}

export interface HealthResponse {
  status: string;
  ai_configured: boolean;
  mode: "live_ai" | "demo";
  model: string;
  message: string;
}
