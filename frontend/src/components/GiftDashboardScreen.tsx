import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookmarkCheck,
  Calendar,
  Eye,
  Gift,
  History,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import type { CouncilResponse, HistoryItem, SavedGiftRecord } from "../types/council";
import { GiftVisualIcon } from "./GiftVisualIcon";

interface GiftDashboardScreenProps {
  savedGifts: SavedGiftRecord[];
  historyItems: HistoryItem[];
  onDeleteSavedGift: (id: string) => Promise<void>;
  onDeleteHistoryItem: (id: string) => Promise<void>;
  onOpenInCouncil: (council: CouncilResponse) => void;
  onStartNewSearch: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export const GiftDashboardScreen: React.FC<GiftDashboardScreenProps> = ({
  savedGifts,
  historyItems,
  onDeleteSavedGift,
  onDeleteHistoryItem,
  onOpenInCouncil,
  onStartNewSearch,
}) => {
  const [activeTab, setActiveTab] = useState<"saved" | "history">("saved");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState<string>("all");
  const [modalItem, setModalItem] = useState<{
    title: string;
    recipient: string;
    council: CouncilResponse;
  } | null>(null);

  const recipients = useMemo(() => {
    const names = new Set<string>();
    savedGifts.forEach((g) => names.add(g.recipient_label));
    return ["all", ...Array.from(names)];
  }, [savedGifts]);

  const filteredSaved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedGifts.filter((item) => {
      if (selectedRecipient !== "all" && item.recipient_label !== selectedRecipient) {
        return false;
      }
      if (!q) return true;
      return (
        item.selected_gift_name.toLowerCase().includes(q) ||
        item.recipient_label.toLowerCase().includes(q) ||
        item.interests.toLowerCase().includes(q)
      );
    });
  }, [savedGifts, selectedRecipient, searchQuery]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return historyItems;
    return historyItems.filter(
      (item) =>
        item.selected_gift_name.toLowerCase().includes(q) ||
        item.recipient_label.toLowerCase().includes(q) ||
        item.interests.toLowerCase().includes(q)
    );
  }, [historyItems, searchQuery]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC857]/35 bg-[#FFC857]/12 px-3 py-1 text-xs font-semibold text-[#FFC857]">
            <BookmarkCheck className="h-3.5 w-3.5" />
            Multi-Recipient Organizer
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Gift Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#B8C1D9] sm:text-base">
            Track saved Christmas picks across recipients and revisit past elf debates.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewSearch}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63946] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#E63946]/25 transition hover:bg-[#FF4D5A]"
        >
          <Gift className="h-4 w-4" />
          <span>Find Another Gift</span>
        </button>
      </div>

      {/* Tabs + Search + Recipient Filter */}
      <div className="workshop-glass mt-6 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("saved")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "saved"
                ? "bg-[#E63946] text-white"
                : "bg-[#1C2540] text-[#B8C1D9] hover:text-white"
            }`}
          >
            <BookmarkCheck className="h-4 w-4" />
            Saved Gifts ({savedGifts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "history"
                ? "bg-[#E63946] text-white"
                : "bg-[#1C2540] text-[#B8C1D9] hover:text-white"
            }`}
          >
            <History className="h-4 w-4" />
            Council History ({historyItems.length})
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {activeTab === "saved" && recipients.length > 1 && (
            <select
              aria-label="Filter by recipient"
              value={selectedRecipient}
              onChange={(e) => setSelectedRecipient(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#10172B]/85 px-3 py-2 text-sm text-white focus:border-[#FFC857] focus:outline-none"
            >
              {recipients.map((name) => (
                <option key={name} value={name}>
                  {name === "all" ? "All Recipients" : name}
                </option>
              ))}
            </select>
          )}

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#B8C1D9]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gift or interests..."
              className="w-full rounded-xl border border-white/15 bg-[#10172B]/85 py-2 pr-3 pl-9 text-sm text-white placeholder-[#B8C1D9]/60 focus:border-[#FFC857] focus:outline-none sm:w-60"
            />
          </div>
        </div>
      </div>

      {/* SAVED GIFTS TAB */}
      {activeTab === "saved" && (
        <div className="mt-6">
          {filteredSaved.length === 0 ? (
            <div className="workshop-glass flex flex-col items-center justify-center rounded-[22px] px-6 py-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FFC857]/40 bg-[#3B2D25] text-[#FFC857]">
                <Gift className="h-8 w-8" />
              </div>
              <h2 className="font-display mt-4 text-2xl font-bold text-white">
                {savedGifts.length === 0 ? "Your Gift Bag Is Empty" : "No Matching Saved Gifts"}
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#B8C1D9]">
                {savedGifts.length === 0
                  ? "Summon Barnaby, Rosie, and Jinx to discover thoughtful gifts and save favorites for each person on your holiday list."
                  : "Try clearing your search or switching the recipient filter."}
              </p>
              <button
                type="button"
                onClick={onStartNewSearch}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#FFC857] px-6 py-3 text-sm font-bold text-[#10172B] transition hover:brightness-105"
              >
                <Sparkles className="h-4 w-4" />
                Launch Gift Finder
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredSaved.map((gift) => {
                const candidate = gift.council_result.candidates.find(
                  (c) => c.id === gift.council_result.santa_decision.selected_gift_id
                );
                return (
                  <motion.article
                    key={gift.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="workshop-glass flex flex-col justify-between rounded-[20px] p-5 transition hover:-translate-y-0.5 hover:border-[#FFC857]/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <GiftVisualIcon theme={candidate?.visual_theme ?? "gift"} size="md" />
                          <div>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFC857]">
                              <UserCheck className="h-3.5 w-3.5" />
                              {gift.recipient_label}
                            </span>
                            <h3 className="font-display text-lg font-bold text-white">
                              {gift.selected_gift_name}
                            </h3>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-xl bg-[#3B2D25] px-2.5 py-1 text-xs font-bold text-[#FFC857]">
                          Est. ₹{gift.estimated_price_inr.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="mt-4 space-y-1.5 text-xs text-[#B8C1D9]">
                        <p>
                          <strong className="text-white">Interests:</strong> {gift.interests}
                        </p>
                        <p>
                          <strong className="text-white">Budget:</strong> ₹
                          {gift.budget.toLocaleString("en-IN")}
                          {gift.occasion ? ` • ${gift.occasion}` : ""}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#FFC857]" />
                          <span>{formatDate(gift.created_at)}</span>
                          <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {gift.mode === "live_ai" ? "Live Gemini AI" : "Demo Preview"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setModalItem({
                            title: gift.selected_gift_name,
                            recipient: gift.recipient_label,
                            council: gift.council_result,
                          })
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#29334F] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#334063]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedGift(gift.id)}
                        aria-label={`Delete saved gift ${gift.selected_gift_name}`}
                        className="inline-flex items-center justify-center rounded-xl border border-[#FF6262]/30 bg-[#FF6262]/10 p-2 text-[#FF6262] transition hover:bg-[#FF6262]/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === "history" && (
        <div className="mt-6">
          {filteredHistory.length === 0 ? (
            <div className="workshop-glass rounded-[22px] px-6 py-12 text-center">
              <p className="text-sm text-[#B8C1D9]">
                No council sessions recorded yet. Run Santa&apos;s Gift Finder to see your history here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="workshop-glass flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-white">
                        {item.selected_gift_name}
                      </span>
                      <span className="rounded-lg bg-[#3B2D25] px-2 py-0.5 text-xs font-semibold text-[#FFC857]">
                        Est. ₹{item.estimated_price_inr.toLocaleString("en-IN")}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#B8C1D9]">
                        {item.mode === "live_ai" ? "Live Gemini AI" : "Demo Preview"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#B8C1D9]">
                      For <strong className="text-white">{item.recipient_label}</strong> • Interests:{" "}
                      {item.interests} • Budget: ₹{item.budget.toLocaleString("en-IN")} •{" "}
                      {formatDate(item.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenInCouncil(item.council_result)}
                      className="rounded-xl bg-[#29334F] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#344166]"
                    >
                      Reopen Council
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      aria-label={`Delete history item ${item.selected_gift_name}`}
                      className="rounded-xl border border-[#FF6262]/30 bg-[#FF6262]/10 p-2 text-[#FF6262] transition hover:bg-[#FF6262]/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${modalItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="workshop-glass max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[22px] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#FFC857]">
                  Saved for {modalItem.recipient}
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-white">
                  {modalItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                aria-label="Close modal"
                className="rounded-xl border border-white/15 bg-[#1C2540] p-2 text-white hover:bg-[#29334F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-2xl border border-[#FFC857]/35 bg-[#3B2D25]/70 p-4">
                <p className="font-semibold text-[#FFC857]">Santa&apos;s Reasoning</p>
                <p className="mt-1 text-white/90">{modalItem.council.santa_decision.why_selected}</p>
                <p className="mt-2 text-xs text-[#B8C1D9]">
                  {modalItem.council.santa_decision.why_won_against_others}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-[#B8C1D9] uppercase">
                  The Three Elves&apos; Arguments
                </p>
                {modalItem.council.elves.map((elf) => (
                  <div
                    key={elf.elf_id}
                    className="rounded-xl border border-white/10 bg-[#1C2540]/80 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        {elf.elf_name} ({elf.personality_label})
                      </span>
                      <span className="text-xs font-semibold text-[#FFC857]">
                        {elf.recommended_gift_name} (₹{elf.estimated_price_inr.toLocaleString("en-IN")})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#B8C1D9]">{elf.argument}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onOpenInCouncil(modalItem.council);
                  setModalItem(null);
                }}
                className="rounded-xl bg-[#FFC857] px-4 py-2 text-xs font-bold text-[#10172B]"
              >
                Open Full Screen View
              </button>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="rounded-xl border border-white/15 bg-[#222B46] px-4 py-2 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
