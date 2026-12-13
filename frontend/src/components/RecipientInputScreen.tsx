import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { GiftRequest, HealthResponse } from "../types/council";
import { WorkshopSceneBackdrop } from "./WorkshopSceneBackdrop";

interface RecipientInputScreenProps {
  onSubmit: (request: GiftRequest) => Promise<void>;
  onBackToWelcome: () => void;
  isGenerating: boolean;
  loadingStage?: string;
  errorMessage: string | null;
  health: HealthResponse | null;
  initialRequest?: GiftRequest | null;
}

const INTEREST_SUGGESTIONS = [
  "Wireless audio & indie music",
  "Gaming & retro consoles",
  "Books & pour-over coffee",
  "Tech & mechanical keyboards",
  "Sketching & photography",
];

const BUDGET_PRESETS = [500, 1500, 3000, 5000, 10000];

export const RecipientInputScreen: React.FC<RecipientInputScreenProps> = ({
  onSubmit,
  onBackToWelcome,
  isGenerating,
  loadingStage = "The elves are gathering ideas...",
  errorMessage,
  health,
  initialRequest,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [recipientName, setRecipientName] = useState(initialRequest?.recipient_name ?? "");
  const [interests, setInterests] = useState(initialRequest?.interests ?? "");
  const [budget, setBudget] = useState(
    initialRequest?.budget ? String(initialRequest.budget) : ""
  );
  const [showOptional, setShowOptional] = useState(false);
  const [ageGroup, setAgeGroup] = useState(initialRequest?.age_group ?? "");
  const [relationship, setRelationship] = useState(initialRequest?.relationship ?? "");
  const [category, setCategory] = useState(initialRequest?.category ?? "");

  const [nameError, setNameError] = useState<string | null>(null);
  const [interestsError, setInterestsError] = useState<string | null>(null);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  const numericBudget = Number(budget);
  const sliderVal = Number.isFinite(numericBudget) && numericBudget >= 300
    ? Math.min(25000, numericBudget)
    : 3000;

  // Prevent accidental Enter-key submission in single-line inputs
  const preventEnterSubmit = (e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  const validateStepOne = (): boolean => {
    const cleanInterests = interests.replace(/\s+/g, " ").trim();
    if (cleanInterests.length < 2) {
      setInterestsError("Please enter their interests or hobbies before continuing.");
      return false;
    }
    setInterestsError(null);
    setNameError(null);
    return true;
  };

  const handleNextStep = () => {
    if (validateStepOne()) {
      setStep(2);
    }
  };

  const handleFinalSubmit = async () => {
    if (isGenerating) return;

    const cleanInterests = interests.replace(/\s+/g, " ").trim();
    let hasError = false;

    if (cleanInterests.length < 2) {
      setInterestsError("Please enter their interests or hobbies.");
      setStep(1);
      hasError = true;
    } else {
      setInterestsError(null);
    }

    if (!budget.trim() || !Number.isFinite(numericBudget) || numericBudget < 100) {
      setBudgetError("Please enter a valid INR budget of at least ₹100.");
      hasError = true;
    } else if (numericBudget > 10_000_000) {
      setBudgetError("Please keep the budget under ₹1,00,00,000.");
      hasError = true;
    } else {
      setBudgetError(null);
    }

    if (hasError) return;

    await onSubmit({
      interests: cleanInterests,
      budget: Math.round(numericBudget),
      recipient_name: recipientName.trim() || undefined,
      age_group: ageGroup || undefined,
      relationship: relationship || undefined,
      category: category || undefined,
      occasion: "Christmas",
    });
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-84px)] max-w-2xl items-center px-4 py-8 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.4 }}
        className="relative w-full overflow-hidden rounded-[28px] border border-white/12 bg-[#1C2540]/75 p-6 shadow-2xl sm:p-9"
      >
        <WorkshopSceneBackdrop />

        <div className="relative z-10">
          {isGenerating ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center py-8 text-center sm:py-10"
            >
              {/* Santa & Elves Gathering Around the Table */}
              <div className="relative flex items-center justify-center gap-3 sm:gap-5">
                <motion.img
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                  src="/images/elf-practical.jpg"
                  alt="Barnaby preparing notes"
                  className="h-14 w-14 rounded-full border-2 border-[#39B86A] object-cover shadow-lg sm:h-16 sm:w-16"
                />
                <motion.img
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                  src="/images/santa-village.jpg"
                  alt="Santa preparing the council table"
                  className="h-20 w-20 rounded-full border-2 border-[#FFC857] object-cover shadow-2xl sm:h-24 sm:w-24"
                />
                <motion.img
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                  src="/images/elf-sentimental.jpg"
                  alt="Rosie gathering ideas"
                  className="h-14 w-14 rounded-full border-2 border-[#F28BAA] object-cover shadow-lg sm:h-16 sm:w-16"
                />
                <motion.img
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                  src="/images/elf-chaotic.jpg"
                  alt="Jinx preparing surprises"
                  className="h-14 w-14 rounded-full border-2 border-[#9B72CF] object-cover shadow-lg sm:h-16 sm:w-16"
                />
              </div>

              <h2 className="font-display mt-6 text-2xl font-bold text-white sm:text-3xl">
                Preparing Santa&apos;s Council Table...
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#B8C1D9]">
                {loadingStage}
              </p>

              {/* Stage-based workshop readiness pills (no fake percentages) */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CCB7B]/45 bg-[#183D32]/85 px-3 py-1 text-[#4CCB7B]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Barnaby checking utility
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6A6C1]/45 bg-[#44283D]/85 px-3 py-1 text-[#F6A6C1]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Rosie finding meaning
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B18AE8]/45 bg-[#34264E]/85 px-3 py-1 text-[#B18AE8]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Jinx plotting surprises
                </span>
              </div>
            </motion.div>
          ) : (
            <>
              {/* Top Row: Back + Step Indicator */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (step === 2) {
                      setStep(1);
                    } else {
                      onBackToWelcome();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#10172B]/70 px-3 py-1.5 text-xs font-semibold text-[#B8C1D9] transition hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{step === 2 ? "Previous Step" : "Back"}</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <span className="rounded-full border border-[#FFC857]/40 bg-[#FFC857]/12 px-3 py-1 text-xs font-semibold text-[#FFC857]">
                    Step {step} of 2
                  </span>
                  {health && !health.ai_configured && (
                    <span className="rounded-full border border-[#FF6262]/45 bg-[#FF6262]/15 px-2.5 py-1 text-[11px] font-medium text-[#FF6262]">
                      Gemini Key Missing
                    </span>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#10172B]/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E63946] to-[#FFC857] transition-all duration-300"
                  style={{ width: step === 1 ? "50%" : "100%" }}
                />
              </div>

              <div className="mt-5 text-center">
                <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  {step === 1 ? "Who are we gifting?" : "Set your workshop budget"}
                </h1>
                <p className="mt-1.5 text-sm text-[#B8C1D9]">
                  {step === 1
                    ? "Share their interests so Santa's elves can brainstorm."
                    : "Choose a budget in INR (₹) and any optional details."}
                </p>
              </div>

              {/* NOTE: No form auto-submit on Enter! Submission happens ONLY on explicit button click */}
              <div className="workshop-glass mt-6 rounded-[22px] p-5 sm:p-7">
                <AnimatePresence mode="wait">
                  {step === 1 ? (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      {/* Recipient Name (Optional) */}
                      <div>
                        <label
                          htmlFor="recipient-name-input"
                          className="block text-sm font-semibold text-white"
                        >
                          Recipient&apos;s Name{" "}
                          <span className="text-xs font-normal text-[#B8C1D9]">(Optional)</span>
                        </label>
                        <input
                          id="recipient-name-input"
                          type="text"
                          value={recipientName}
                          onKeyDown={preventEnterSubmit}
                          onChange={(e) => {
                            setRecipientName(e.target.value);
                            if (nameError) setNameError(null);
                          }}
                          placeholder="e.g. Aarav, Maya, Best Friend..."
                          className="mt-2 w-full rounded-2xl border border-white/15 bg-[#10172B]/85 px-4 py-3 text-base text-white placeholder-[#B8C1D9]/50 transition focus:border-[#FFC857] focus:outline-none"
                        />
                        {nameError && (
                          <p className="mt-1.5 text-xs font-medium text-[#FF6262]">{nameError}</p>
                        )}
                      </div>

                      {/* Interests & Hobbies (Multiline textarea — Enter adds newline naturally!) */}
                      <div>
                        <label
                          htmlFor="interests-textarea"
                          className="block text-sm font-semibold text-white"
                        >
                          Interests &amp; Hobbies <span className="text-[#E63946]">*</span>
                        </label>
                        <textarea
                          id="interests-textarea"
                          rows={3}
                          value={interests}
                          onChange={(e) => {
                            setInterests(e.target.value);
                            if (interestsError) setInterestsError(null);
                          }}
                          placeholder="e.g. Wireless music, indie gaming, pour-over coffee, sketching... (Press Enter for a new line)"
                          className="mt-2 w-full resize-none rounded-2xl border border-white/15 bg-[#10172B]/85 px-4 py-3 text-base text-white placeholder-[#B8C1D9]/50 transition focus:border-[#FFC857] focus:outline-none"
                        />
                        {interestsError && (
                          <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6262]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{interestsError}</span>
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {INTEREST_SUGGESTIONS.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => {
                                setInterests((prev) =>
                                  prev.trim() ? `${prev.trim()}, ${item}` : item
                                );
                                setInterestsError(null);
                              }}
                              className="rounded-lg border border-white/10 bg-[#222B46]/80 px-2.5 py-1 text-xs text-[#B8C1D9] transition hover:border-[#FFC857]/45 hover:text-white"
                            >
                              + {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E63946] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#E63946]/30 transition hover:bg-[#FF4D5A]"
                      >
                        <span>Continue to Budget</span>
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      {/* Gift Budget (Required) */}
                      <div>
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="budget-input"
                            className="text-sm font-semibold text-white"
                          >
                            Gift Budget (INR ₹) <span className="text-[#E63946]">*</span>
                          </label>
                          <span className="rounded-xl bg-[#222B46] px-3 py-1 text-sm font-bold text-[#FFC857]">
                            {Number.isFinite(numericBudget) && numericBudget > 0
                              ? `₹${numericBudget.toLocaleString("en-IN")}`
                              : "Enter amount"}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                          <div className="relative sm:w-44">
                            <IndianRupee className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFC857]" />
                            <input
                              id="budget-input"
                              type="number"
                              min={100}
                              max={10000000}
                              step={50}
                              value={budget}
                              onKeyDown={preventEnterSubmit}
                              onChange={(e) => {
                                setBudget(e.target.value);
                                if (budgetError) setBudgetError(null);
                              }}
                              placeholder="e.g. 3000"
                              className="w-full rounded-2xl border border-white/15 bg-[#10172B]/85 py-3 pr-3 pl-9 text-base font-semibold text-white placeholder-[#B8C1D9]/50 focus:border-[#FFC857] focus:outline-none"
                            />
                          </div>

                          <div className="flex-1">
                            <input
                              aria-label="Budget slider in Indian Rupees"
                              type="range"
                              min={300}
                              max={25000}
                              step={100}
                              value={sliderVal}
                              onChange={(e) => {
                                setBudget(e.target.value);
                                if (budgetError) setBudgetError(null);
                              }}
                              className="workshop-slider w-full"
                            />
                          </div>
                        </div>

                        {budgetError && (
                          <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6262]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{budgetError}</span>
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {BUDGET_PRESETS.map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => {
                                setBudget(String(amt));
                                setBudgetError(null);
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                numericBudget === amt
                                  ? "border-[#FFC857] bg-[#FFC857]/15 text-[#FFC857]"
                                  : "border-white/10 bg-[#222B46]/80 text-[#B8C1D9] hover:text-white"
                              }`}
                            >
                              ₹{amt.toLocaleString("en-IN")}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Progressive Disclosure: Optional Preferences */}
                      <div className="border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => setShowOptional((prev) => !prev)}
                          aria-expanded={showOptional}
                          className="flex w-full items-center justify-between text-xs font-semibold text-[#B8C1D9] transition hover:text-white"
                        >
                          <span>Optional preferences (age, relationship, category)</span>
                          {showOptional ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>

                        {showOptional && (
                          <div className="mt-3 grid gap-3 sm:grid-cols-3">
                            <div>
                              <label htmlFor="opt-age" className="block text-xs text-[#B8C1D9]">
                                Age Group
                              </label>
                              <select
                                id="opt-age"
                                value={ageGroup}
                                onKeyDown={preventEnterSubmit}
                                onChange={(e) => setAgeGroup(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-white/15 bg-[#10172B]/90 px-3 py-2 text-sm text-white focus:border-[#FFC857] focus:outline-none"
                              >
                                <option value="">Any age</option>
                                <option value="Kid (6-12)">Kid (6-12)</option>
                                <option value="Teen (13-17)">Teen (13-17)</option>
                                <option value="Young Adult (18-25)">Young Adult (18-25)</option>
                                <option value="Adult (26-45)">Adult (26-45)</option>
                                <option value="Senior (65+)">Senior (65+)</option>
                              </select>
                            </div>

                            <div>
                              <label htmlFor="opt-rel" className="block text-xs text-[#B8C1D9]">
                                Relationship
                              </label>
                              <select
                                id="opt-rel"
                                value={relationship}
                                onKeyDown={preventEnterSubmit}
                                onChange={(e) => setRelationship(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-white/15 bg-[#10172B]/90 px-3 py-2 text-sm text-white focus:border-[#FFC857] focus:outline-none"
                              >
                                <option value="">Anyone</option>
                                <option value="Close Friend">Close Friend</option>
                                <option value="Sibling">Sibling</option>
                                <option value="Partner / Spouse">Partner / Spouse</option>
                                <option value="Parent">Parent</option>
                                <option value="Colleague">Colleague</option>
                              </select>
                            </div>

                            <div>
                              <label htmlFor="opt-cat" className="block text-xs text-[#B8C1D9]">
                                Category
                              </label>
                              <select
                                id="opt-cat"
                                value={category}
                                onKeyDown={preventEnterSubmit}
                                onChange={(e) => setCategory(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-white/15 bg-[#10172B]/90 px-3 py-2 text-sm text-white focus:border-[#FFC857] focus:outline-none"
                              >
                                <option value="">Any category</option>
                                <option value="Tech & Gadgets">Tech &amp; Gadgets</option>
                                <option value="Books & Stationery">Books &amp; Stationery</option>
                                <option value="Personalized Keepsakes">Keepsakes</option>
                                <option value="Cozy Home & Lifestyle">Cozy Home</option>
                                <option value="Games & Hobbies">Games &amp; Hobbies</option>
                              </select>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* API Error Banner */}
                      {errorMessage && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-xl border border-[#FF6262]/45 bg-[#FF6262]/12 px-4 py-3 text-sm text-white"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6262]" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Explicit Final Submit Button */}
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={handleFinalSubmit}
                        className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#E63946] px-6 py-4 text-base font-semibold text-white shadow-xl shadow-[#E63946]/30 transition hover:bg-[#FF4D5A] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
                      >
                        <Sparkles className="h-5 w-5" />
                        <span>Let&apos;s Find the Perfect Gift</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </section>
  );
};
