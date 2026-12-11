"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Expense } from "@/shared";
import { getStoredSession } from "@/lib/api";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

export default function CreditCardBillCenter({
  session: propSession,
  onAddExpense,
  expenses = [],
}: {
  session?: { user?: { name?: string; monthlyIncome?: number } } | null;
  onAddExpense?: (amount: number, category: string, description: string) => Promise<void>;
  expenses?: Expense[];
}) {
  const [session] = useState(() => propSession ?? getStoredSession());
  const holderName = (session?.user?.name || "Demo User").toUpperCase();
  const income = session?.user?.monthlyIncome || 150000;

  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const paidHdfc = expenses
    .filter((e) => e.description.toLowerCase().includes("hdfc") && e.description.toLowerCase().includes("bill"))
    .reduce((sum, e) => sum + e.amount, 0);
  const paidAmex = expenses
    .filter((e) => e.description.toLowerCase().includes("amex") && e.description.toLowerCase().includes("bill"))
    .reduce((sum, e) => sum + e.amount, 0);
  const paidAxis = expenses
    .filter((e) => e.description.toLowerCase().includes("axis") && e.description.toLowerCase().includes("bill"))
    .reduce((sum, e) => sum + e.amount, 0);

  const hdfcDueAmt = Math.max(0, Math.round(income * 0.28) - paidHdfc);
  const amexDueAmt = Math.max(0, Math.round(income * 0.16) - paidAmex);
  const axisDueAmt = Math.max(0, Math.round(income * 0.09) - paidAxis);

  const cards = [
    {
      id: "hdfc",
      brand: "HDFC REGALIA GOLD",
      number: "4421  7281  9012  4890",
      holder: holderName,
      expiry: "10/29",
      tier: "TRAVEL & DINING",
      aprPct: 43.2,
      balance: hdfcDueAmt,
      dueDate: "Dec 22, 2026",
      rewardNote: "Earns 4X points on flights and dining (~2.6% effective return).",
      colorClass: "from-[#0b130f] via-[#13221b] to-[#1d3429]",
      textColor: "text-amber-300",
    },
    {
      id: "amex",
      brand: "AMEX MEMBERSHIP REWARDS",
      number: "3759  8765  4321  9005",
      holder: holderName,
      expiry: "11/30",
      tier: "RETAIL & GROCERIES",
      aprPct: 42.0,
      balance: amexDueAmt,
      dueDate: "Dec 28, 2026",
      rewardNote: "Milestone bonus points above ₹20,000 monthly spend (~3% value).",
      colorClass: "from-[#12161c] via-[#1f2630] to-[#2e3846]",
      textColor: "text-white",
    },
    {
      id: "axis",
      brand: "AXIS ACE CASHBACK",
      number: "4820  1028  9302  1182",
      holder: holderName,
      expiry: "12/31",
      tier: "UTILITY & BILLS",
      aprPct: 43.2,
      balance: axisDueAmt,
      dueDate: "Jan 03, 2027",
      rewardNote: "Flat 5% cashback on BBPS utility bills and mobile recharges.",
      colorClass: "from-[#061c12] via-[#0a301e] to-[#0f472d]",
      textColor: "text-emerald-400",
    },
  ];

  const activeCard = cards[activeCardIndex] || cards[0]!;
  const minDue = Math.round(activeCard.balance * 0.05);
  const residualAfterMin = Math.max(0, activeCard.balance - minDue);
  // Real Indian revolving interest + 18% GST on interest
  const monthlyRate = activeCard.aprPct / 12 / 100;
  const interestIfMinPaid = Math.round(residualAfterMin * monthlyRate * 1.18);

  const handlePay = async (cardId: string, amount: number, isMin: boolean) => {
    if (amount <= 0) return;
    if (onAddExpense) {
      await onAddExpense(amount, "Bills", `Credit Card Bill Payment (${cardId.toUpperCase()})`);
    }
    setToastMsg(
      isMin
        ? `Paid minimum due ${currency(amount)} for ${cardId.toUpperCase()}. Estimated next-cycle interest on balance: ${currency(interestIfMinPaid)}.`
        : `Settled full statement balance (${currency(amount)}) for ${cardId.toUpperCase()}. ₹0 interest accrued.`
    );
    setTimeout(() => setToastMsg(""), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.06] pb-5">
        <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Credit Card Bill Center</h2>
        <p className="text-[#8a9790] text-sm mt-1">
          Compare statement due vs revolving interest cost (including 18% GST) and settle balances.
        </p>
      </div>

      {toastMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 p-3.5 rounded-xl flex items-center gap-2.5 text-emerald-400 text-xs font-medium">
          <AppIcon name="payments" className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Card Carousel */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-semibold text-white">Linked Cards ({cards.length})</h3>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setIsFlipped(false);
                setActiveCardIndex((prev) => (prev - 1 + cards.length) % cards.length);
              }}
              className="w-9 h-9 rounded-lg bg-[#101613] border border-white/[0.08] hover:bg-white/[0.06] flex items-center justify-center text-white transition-colors"
              aria-label="Previous card"
            >
              <AppIcon name="arrow_back" className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setIsFlipped(false);
                setActiveCardIndex((prev) => (prev + 1) % cards.length);
              }}
              className="w-9 h-9 rounded-lg bg-[#101613] border border-white/[0.08] hover:bg-white/[0.06] flex items-center justify-center text-white transition-colors"
              aria-label="Next card"
            >
              <AppIcon name="arrow_forward" className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative w-full h-[265px] flex items-center justify-center overflow-hidden bg-[#101613] border border-white/[0.07] rounded-xl">
          <div className="relative w-full max-w-[380px] h-[205px] flex items-center justify-center" style={{ perspective: "1200px" }}>
            {cards.map((card, idx) => {
              const offset = idx - activeCardIndex;
              const isSelected = idx === activeCardIndex;
              return (
                <motion.div
                  key={card.id}
                  onClick={() => {
                    if (!isSelected) {
                      setIsFlipped(false);
                      setActiveCardIndex(idx);
                    }
                  }}
                  style={{
                    position: "absolute",
                    width: "330px",
                    height: "205px",
                    transformStyle: "preserve-3d",
                    zIndex: isSelected ? 30 : 30 - Math.abs(offset),
                  }}
                  animate={{
                    x: offset * 85,
                    scale: isSelected ? 1 : 0.84,
                    rotateY: offset * -22,
                    opacity: isSelected ? 1 : 0.45,
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className={isSelected ? "select-none" : "select-none cursor-pointer"}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      transformStyle: "preserve-3d",
                      transform: isSelected && isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                      transition: "transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                    className="relative"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                      className={`absolute inset-0 bg-gradient-to-br ${card.colorClass} border border-white/15 rounded-xl p-5 flex flex-col justify-between shadow-2xl`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[11px] text-white/80 font-semibold tracking-wide">{card.brand}</p>
                          <span className={`text-[10px] font-medium ${card.textColor}`}>{card.tier}</span>
                        </div>
                        <AppIcon name="contactless" className="w-4 h-4 text-white/50" />
                      </div>

                      <div className="w-9 h-6 rounded bg-amber-400/80 border border-black/20" />

                      <div>
                        <p className="text-white/90 font-mono text-sm tracking-wider mb-2">{card.number}</p>
                        <div className="flex justify-between items-end text-[10px]">
                          <div>
                            <p className="text-white/45 uppercase">Holder</p>
                            <p className="text-white font-semibold">{card.holder}</p>
                          </div>
                          <div>
                            <p className="text-white/45 uppercase">Valid Thru</p>
                            <p className="text-white font-mono">{card.expiry}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-[#0d1110] border border-white/15 rounded-xl flex flex-col justify-between py-5"
                    >
                      <div className="w-full h-8 bg-black" />
                      <div className="px-5 flex items-center justify-between">
                        <div className="w-[170px] h-7 bg-white/90 rounded flex items-center px-3">
                          <span className="font-serif italic text-xs text-slate-800">{card.holder}</span>
                        </div>
                        <div className="px-2.5 py-1 bg-white text-black font-bold text-xs rounded">
                          {card.id === "hdfc" ? "421" : card.id === "amex" ? "308" : "912"}
                        </div>
                      </div>
                      <p className="px-5 text-[10px] text-[#75827b]">APR: {card.aprPct}% p.a. ({(card.aprPct / 12).toFixed(1)}%/mo)</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Card Settlement & Interest Math */}
      <section className="bg-[#101613] border border-white/[0.07] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div>
            <h4 className="text-base font-semibold text-white">{activeCard.brand} Statement</h4>
            <p className="text-xs text-[#8a9790] mt-0.5">Due {activeCard.dueDate} · Statement APR {activeCard.aprPct}% p.a.</p>
          </div>
          <button
            onClick={() => setIsFlipped((prev) => !prev)}
            className="px-3.5 py-1.5 bg-white/[0.05] hover:bg-white/[0.09] text-white text-xs font-medium rounded-lg border border-white/[0.08] flex items-center gap-1.5 self-start sm:self-auto"
          >
            <AppIcon name="autorenew" className="w-3.5 h-3.5" />
            Flip Card
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
          <div>
            <span className="text-xs text-[#8a9790]">Statement Balance Due</span>
            <h3 className="text-2xl font-semibold text-white tabular-nums mt-1">{currency(activeCard.balance)}</h3>
            <span className={`text-xs font-medium flex items-center gap-1 mt-1 ${activeCard.balance > 0 ? "text-amber-400" : "text-emerald-400"}`}>
              <AppIcon name={activeCard.balance > 0 ? "priority_high" : "check_circle"} className="w-3.5 h-3.5" />
              {activeCard.balance > 0 ? `Minimum Due (5%): ${currency(minDue)}` : "Statement Fully Settled"}
            </span>
          </div>

          <div className="bg-[#0b100e] border border-white/[0.06] rounded-lg p-3.5 text-xs">
            <span className="text-[#8a9790]">Interest Cost if Paying Only Min</span>
            <p className="text-sm font-semibold text-red-400 tabular-nums mt-1">
              {activeCard.balance > 0 ? `+${currency(interestIfMinPaid)} next cycle` : "₹0"}
            </p>
            <p className="text-[11px] text-[#75827b] mt-0.5">
              Includes {(activeCard.aprPct / 12).toFixed(1)}%/mo finance charge + 18% GST
            </p>
          </div>

          <div className="flex flex-wrap md:justify-end gap-2.5">
            {activeCard.balance > 0 ? (
              <>
                <button
                  onClick={() => void handlePay(activeCard.id, activeCard.balance, false)}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] text-xs font-semibold rounded-lg transition-colors"
                >
                  Pay Full ({currency(activeCard.balance)})
                </button>
                <button
                  onClick={() => void handlePay(activeCard.id, minDue, true)}
                  className="px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white text-xs font-medium rounded-lg transition-colors"
                >
                  Pay Min ({currency(minDue)})
                </button>
              </>
            ) : (
              <span className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium">
                <AppIcon name="check_circle" className="w-4 h-4" />
                Paid in Full
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Payment Schedule & Reward Tip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-white">Upcoming Statement Schedule</h3>
          {cards.map((c) => (
            <div key={c.id} className="bg-[#0b100e] border border-white/[0.06] rounded-lg p-3.5 flex items-center justify-between text-xs tabular-nums">
              <div className="flex items-center gap-3">
                <AppIcon name={c.balance === 0 ? "check_circle" : "credit_card"} className={`w-4 h-4 ${c.balance === 0 ? "text-emerald-400" : "text-amber-400"}`} />
                <div>
                  <p className="font-medium text-white">{c.brand}</p>
                  <p className="text-[11px] text-[#75827b]">Due {c.dueDate}</p>
                </div>
              </div>
              <span className={`font-semibold ${c.balance === 0 ? "text-emerald-400" : "text-white"}`}>
                {c.balance === 0 ? "Settled" : currency(c.balance)}
              </span>
            </div>
          ))}
        </section>

        <section className="lg:col-span-4 bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AppIcon name="insights" className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-semibold text-white">Reward Routing</h3>
          </div>
          <p className="text-xs text-[#94a19a] leading-relaxed">{activeCard.rewardNote}</p>
          <div className="p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] text-[11px] text-[#8a9790]">
            Always pay 100% of statement due before the grace deadline to preserve your interest-free credit window.
          </div>
        </section>
      </div>
    </div>
  );
}
