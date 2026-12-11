"use client";

import React, { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";
import type { Expense } from "@/shared";
import { simulateCreditScore } from "@/shared";
import { AppIcon } from "./AppIcon";

interface CreditScoreSimulatorProps {
  token: string;
  expenses: Expense[];
}

interface CustomEvent {
  id: string;
  name: string;
  impact: number;
}

interface HistoryLog {
  timestamp: string;
  action: string;
  score: number;
}

export default function CreditScoreSimulator({ token, expenses }: CreditScoreSimulatorProps) {
  const cardSpends = expenses
    .filter((e) => e.category === "Shopping" || e.category === "Food" || e.category === "Entertainment")
    .reduce((sum, e) => sum + e.amount, 0);
  const cardPayments = expenses
    .filter((e) => e.description.toLowerCase().includes("credit card"))
    .reduce((sum, e) => sum + e.amount, 0);
  const initialUtil = Math.max(2, Math.min(95, 24 + Math.round((cardSpends - cardPayments) / 2000)));

  const [baseUtil, setBaseUtil] = useState(initialUtil);
  const [basePaymentHistory, setBasePaymentHistory] = useState(98);
  const [baseCreditAge, setBaseCreditAge] = useState(6);
  const [totalCardLimit] = useState(250000);

  // Simulation Scenario States
  const [debtActive, setDebtActive] = useState(true);
  const [debtAmount, setDebtAmount] = useState(15000);
  const [cardActive, setCardActive] = useState(false);
  const [cardType, setCardType] = useState<"gold" | "platinum" | "black">("platinum");
  const [mortgageActive, setMortgageActive] = useState(false);

  // Action Checklist States
  const [disputeResolved, setDisputeResolved] = useState(false);
  const [paymentDateShifted, setPaymentDateShifted] = useState(false);
  const [creditMixOptimized, setCreditMixOptimized] = useState(false);

  // Custom Events & Log
  const [customEvents, setCustomEvents] = useState<CustomEvent[]>([]);
  const [newEventName, setNewEventName] = useState("");
  const [newEventImpact, setNewEventImpact] = useState(-10);
  const [showAddCustom, setShowAddCustom] = useState(false);

  const baselineScore = simulateCreditScore({
    utilization: baseUtil,
    paymentHistory: basePaymentHistory,
    creditAge: baseCreditAge,
  }).estimatedScore;

  const [historyLogs, setHistoryLogs] = useState<HistoryLog[]>(() => [
    { timestamp: new Date().toLocaleTimeString(), action: "Baseline score synced", score: baselineScore },
  ]);
  const [showHistory, setShowHistory] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Compute exact utilization impact against ₹2.5L total credit line
  const debtUtilReduction = debtActive ? Math.round((debtAmount / totalCardLimit) * 100) : 0;
  const effectiveUtil = Math.max(1, baseUtil - debtUtilReduction - (paymentDateShifted ? 4 : 0));

  const getCardImpact = (type: "gold" | "platinum" | "black") => (type === "gold" ? -4 : type === "platinum" ? -8 : -14);
  const cardImpact = cardActive ? getCardImpact(cardType) : 0;
  const mortgageImpact = mortgageActive ? -15 : 0;
  const repairDisputeImpact = disputeResolved ? 12 : 0;
  const repairMixImpact = creditMixOptimized ? 14 : 0;
  const customEventsImpact = customEvents.reduce((sum, e) => sum + e.impact, 0);

  const utilModel = simulateCreditScore({
    utilization: effectiveUtil,
    paymentHistory: paymentDateShifted ? Math.min(100, basePaymentHistory + 1) : basePaymentHistory,
    creditAge: creditMixOptimized ? baseCreditAge + 1 : baseCreditAge,
  });

  const debtPointsGain = Math.max(0, utilModel.estimatedScore - baselineScore);
  const totalProjectedScore = Math.max(
    300,
    Math.min(900, utilModel.estimatedScore + cardImpact + mortgageImpact + repairDisputeImpact + repairMixImpact + customEventsImpact)
  );
  const netDelta = totalProjectedScore - baselineScore;

  useEffect(() => {
    let active = true;
    apiRequest<{ profile: { utilization: number; paymentHistory: number; creditAge: number } | null; estimatedScore: number }>(
      "/credit-profile",
      {},
      token
    )
      .then((res) => {
        if (active && res.profile) {
          setBaseUtil(res.profile.utilization);
          setBasePaymentHistory(res.profile.paymentHistory);
          setBaseCreditAge(res.profile.creditAge);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const logAction = (actionName: string, finalScore: number) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setHistoryLogs((prev) => [{ timestamp, action: actionName, score: finalScore }, ...prev.slice(0, 19)]);
  };

  const handleReset = () => {
    setDebtActive(false);
    setDebtAmount(15000);
    setCardActive(false);
    setCardType("platinum");
    setMortgageActive(false);
    setDisputeResolved(false);
    setPaymentDateShifted(false);
    setCreditMixOptimized(false);
    setCustomEvents([]);
    logAction("Reset simulator to baseline", baselineScore);
  };

  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;
    const newEvent: CustomEvent = {
      id: Math.random().toString(36).substring(2, 9),
      name: newEventName,
      impact: Number(newEventImpact),
    };
    setCustomEvents((prev) => [...prev, newEvent]);
    logAction(`Added "${newEvent.name}" (${newEvent.impact > 0 ? "+" : ""}${newEvent.impact} pts)`, totalProjectedScore + newEvent.impact);
    setNewEventName("");
    setNewEventImpact(-10);
    setShowAddCustom(false);
  };

  const applySimulatedToProfile = async () => {
    setLoading(true);
    try {
      await apiRequest(
        "/credit-profile/simulate",
        {
          method: "POST",
          body: JSON.stringify({
            utilization: effectiveUtil,
            paymentHistory: paymentDateShifted ? Math.min(100, basePaymentHistory + 1) : basePaymentHistory,
            creditAge: creditMixOptimized ? baseCreditAge + 1 : baseCreditAge,
          }),
        },
        token
      );
      logAction("Synced simulated profile to backend", totalProjectedScore);
      setToastMsg("Credit profile updated with simulated parameters.");
      setTimeout(() => setToastMsg(""), 3500);
    } catch {
      setToastMsg("Scenario calculated locally.");
      setTimeout(() => setToastMsg(""), 3500);
    } finally {
      setLoading(false);
    }
  };

  const getRating = (score: number) => {
    if (score >= 800) return { label: "Exceptional", color: "text-emerald-400" };
    if (score >= 740) return { label: "Very Good", color: "text-emerald-400" };
    if (score >= 670) return { label: "Good", color: "text-amber-300" };
    if (score >= 580) return { label: "Fair", color: "text-amber-400" };
    return { label: "Poor", color: "text-red-400" };
  };

  const rating = getRating(totalProjectedScore);
  const percentage = Math.max(0, Math.min(1, (totalProjectedScore - 300) / 600));
  const pathLength = 109.96;
  const strokeDashoffset = pathLength - percentage * pathLength;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Credit Score Simulator</h2>
          <p className="text-[#8a9790] text-sm mt-1">
            Model balance paydowns, credit inquiries, and statement reporting timing on a 300–900 scale.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-3.5 py-2 rounded-lg font-medium text-xs bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-colors flex items-center gap-1.5 text-white"
          >
            <AppIcon name="history" className="w-4 h-4" />
            {showHistory ? "Hide Log" : "History Log"}
          </button>
          <button
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg font-semibold text-xs bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] transition-colors"
          >
            Reset Simulator
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
          {toastMsg}
        </div>
      )}

      <div className="grid grid-cols-12 gap-5">
        {/* LEFT COLUMN */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col items-center text-center">
            <p className="text-[11px] uppercase tracking-wider text-[#8a9790] font-medium mb-4">Projected Score</p>

            <div className="relative w-64 h-[145px] mb-3">
              <svg className="w-full h-full" viewBox="0 0 100 58">
                <path className="fill-none stroke-white/[0.08] stroke-[13] stroke-linecap-round" d="M15,50 A35,35 0 0,1 85,50" />
                <path
                  className="fill-none stroke-emerald-500 stroke-[13] stroke-linecap-round transition-all duration-500"
                  d="M15,50 A35,35 0 0,1 85,50"
                  strokeDasharray="109.96"
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-center">
                <span className="font-heading text-4xl font-semibold text-white tabular-nums">{totalProjectedScore}</span>
                <p className={`${rating.color} font-semibold text-xs mt-0.5`}>{rating.label}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 w-full gap-2 mt-3 text-xs border-t border-white/[0.06] pt-4 tabular-nums">
              <div>
                <p className="text-[10px] text-[#75827b]">Baseline</p>
                <p className="text-sm font-semibold text-white mt-0.5">{baselineScore}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#75827b]">Net Delta</p>
                <p className={`text-sm font-semibold mt-0.5 ${netDelta >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {netDelta >= 0 ? "+" : ""}
                  {netDelta} pts
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#75827b]">Eff. Util</p>
                <p className="text-sm font-semibold text-white mt-0.5">{effectiveUtil}%</p>
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between gap-5">
            <div className="flex items-center gap-2">
              <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Score Optimization Checklist</h3>
            </div>

            <ul className="space-y-3.5 text-xs">
              <li className="flex gap-3 items-start">
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !disputeResolved;
                    setDisputeResolved(nextState);
                    logAction(nextState ? "Enabled: Resolve Bureau Discrepancy" : "Disabled: Resolve Bureau Discrepancy", totalProjectedScore + (nextState ? 12 : -12));
                  }}
                  className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 shrink-0 ${
                    disputeResolved ? "bg-emerald-500 border-emerald-500 text-[#052e1e]" : "border-white/20 text-transparent"
                  }`}
                >
                  <AppIcon name="check" className="w-3 h-3" />
                </button>
                <div>
                  <p className="font-medium text-white">Resolve Reported Limit Discrepancy (+12 pts)</p>
                  <p className="text-[#8a9790] mt-0.5">Update bureau record when a card limit enhancement has not synced.</p>
                </div>
              </li>

              <li className="flex gap-3 items-start">
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !paymentDateShifted;
                    setPaymentDateShifted(nextState);
                    logAction(nextState ? "Enabled: Pre-Statement Payoff (-4% util)" : "Disabled: Pre-Statement Payoff", totalProjectedScore);
                  }}
                  className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 shrink-0 ${
                    paymentDateShifted ? "bg-emerald-500 border-emerald-500 text-[#052e1e]" : "border-white/20 text-transparent"
                  }`}
                >
                  <AppIcon name="check" className="w-3 h-3" />
                </button>
                <div>
                  <p className="font-medium text-white">Pay Prior to Statement Generation (-4% utilization)</p>
                  <p className="text-[#8a9790] mt-0.5">Lowers reported balance snapshot sent to credit bureaus.</p>
                </div>
              </li>

              <li className="flex gap-3 items-start">
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !creditMixOptimized;
                    setCreditMixOptimized(nextState);
                    logAction(nextState ? "Enabled: Diversify Credit Mix" : "Disabled: Diversify Credit Mix", totalProjectedScore + (nextState ? 14 : -14));
                  }}
                  className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 shrink-0 ${
                    creditMixOptimized ? "bg-emerald-500 border-emerald-500 text-[#052e1e]" : "border-white/20 text-transparent"
                  }`}
                >
                  <AppIcon name="check" className="w-3 h-3" />
                </button>
                <div>
                  <p className="font-medium text-white">Secured Installment / FD Backed Mix (+14 pts)</p>
                  <p className="text-[#8a9790] mt-0.5">Balances unsecured cards with a low-risk installment tradeline.</p>
                </div>
              </li>
            </ul>

            <button
              onClick={applySimulatedToProfile}
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-white/[0.06] border border-white/[0.1] hover:bg-white/[0.1] transition-colors font-medium text-xs text-white disabled:opacity-50"
            >
              {loading ? "Saving..." : "Sync Simulated Targets"}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-span-12 lg:col-span-8 space-y-5">
          {showHistory && (
            <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <AppIcon name="history" className="w-4 h-4 text-emerald-400" />
                  Simulation Log
                </h3>
                <button onClick={() => setShowHistory(false)} className="text-[#7f8c85] hover:text-white">
                  <AppIcon name="close" className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-2 text-xs">
                {historyLogs.map((log, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1.5 border-b border-white/[0.05] last:border-b-0">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-[#75827b] font-mono">{log.timestamp}</span>
                      <span className="text-[#cfd8d3]">{log.action}</span>
                    </div>
                    <span className="font-mono text-emerald-400 font-semibold">{log.score}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scenario Controls */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-white">What-If Financial Scenarios</h3>
              <span className="text-xs text-[#8a9790] tabular-nums">Total Credit Limit: ₹2,50,000</span>
            </div>

            {/* Scenario 1: Debt Payoff */}
            <div className={`bg-[#0b100e] rounded-xl p-4 border transition-colors ${debtActive ? "border-emerald-500/40" : "border-white/[0.06]"}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setDebtActive(!debtActive)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      debtActive ? "bg-emerald-500/15 text-emerald-400" : "bg-white/[0.04] text-[#75827b]"
                    }`}
                  >
                    <AppIcon name="account_balance" className="w-5 h-5" />
                  </button>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Pay Down Revolving Card Balance</h4>
                    <p className="text-[#8a9790] text-xs mt-0.5 tabular-nums">
                      Reduces utilization from {baseUtil}% to {Math.max(1, baseUtil - debtUtilReduction)}% (-{debtUtilReduction}%)
                    </p>
                  </div>
                </div>
                <span className={`font-semibold text-sm tabular-nums ${debtActive ? "text-emerald-400" : "text-[#75827b]"}`}>
                  +{debtPointsGain} pts
                </span>
              </div>

              <input
                type="range"
                min={2000}
                max={50000}
                step={2000}
                value={debtAmount}
                disabled={!debtActive}
                onChange={(e) => setDebtAmount(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer disabled:opacity-40"
              />
              <div className="flex justify-between text-[11px] text-[#75827b] mt-1 tabular-nums">
                <span>₹2,000</span>
                <span className="text-white font-medium">₹{debtAmount.toLocaleString("en-IN")} paid down</span>
                <span>₹50,000</span>
              </div>
            </div>

            {/* Scenario 2: New Card */}
            <div className={`bg-[#0b100e] rounded-xl p-4 border transition-colors ${cardActive ? "border-amber-500/40" : "border-white/[0.06]"}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCardActive(!cardActive)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      cardActive ? "bg-amber-500/15 text-amber-400" : "bg-white/[0.04] text-[#75827b]"
                    }`}
                  >
                    <AppIcon name="credit_card" className="w-5 h-5" />
                  </button>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Open New Credit Card Line</h4>
                    <p className="text-[#8a9790] text-xs mt-0.5">Simulates a hard inquiry + temporary drop in average credit age.</p>
                  </div>
                </div>
                <span className={`font-semibold text-sm tabular-nums ${cardActive ? "text-red-400" : "text-[#75827b]"}`}>
                  {cardImpact} pts
                </span>
              </div>

              <div className="flex gap-2">
                {(["gold", "platinum", "black"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    disabled={!cardActive}
                    onClick={() => setCardType(type)}
                    className={`flex-1 py-1.5 text-xs rounded-lg border capitalize transition-colors ${
                      !cardActive
                        ? "border-white/[0.05] text-[#66736c] cursor-not-allowed"
                        : cardType === type
                        ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10"
                        : "border-white/[0.08] text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {type} ({getCardImpact(type)} pts)
                  </button>
                ))}
              </div>
            </div>

            {/* Scenario 3: Home Loan */}
            <div className={`bg-[#0b100e] rounded-xl p-4 border transition-colors ${mortgageActive ? "border-amber-500/40" : "border-white/[0.06]"}`}>
              <div className="flex justify-between items-center">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setMortgageActive(!mortgageActive)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      mortgageActive ? "bg-amber-500/15 text-amber-400" : "bg-white/[0.04] text-[#75827b]"
                    }`}
                  >
                    <AppIcon name="home" className="w-5 h-5" />
                  </button>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Home Loan Sanction Inquiry</h4>
                    <p className="text-[#8a9790] text-xs mt-0.5">Initial 6-month hard inquiry effect for housing finance.</p>
                  </div>
                </div>
                <span className={`font-semibold text-sm tabular-nums ${mortgageActive ? "text-red-400" : "text-[#75827b]"}`}>
                  {mortgageImpact} pts
                </span>
              </div>
            </div>

            {customEvents.map((e) => (
              <div key={e.id} className="bg-[#0b100e] rounded-xl p-4 border border-white/[0.08] flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <AppIcon name="track_changes" className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h4 className="font-medium text-sm text-white">{e.name}</h4>
                    <p className="text-[#75827b] text-xs">Custom event</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold text-sm tabular-nums ${e.impact > 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {e.impact > 0 ? "+" : ""}
                    {e.impact} pts
                  </span>
                  <button onClick={() => setCustomEvents((prev) => prev.filter((item) => item.id !== e.id))} className="text-[#7f8c85] hover:text-red-400 p-1">
                    <AppIcon name="delete" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {!showAddCustom ? (
              <button
                type="button"
                onClick={() => setShowAddCustom(true)}
                className="w-full py-3.5 rounded-xl border border-dashed border-white/[0.12] hover:border-emerald-500/40 text-xs font-medium text-[#8a9790] hover:text-white flex items-center justify-center gap-2 transition-colors"
              >
                <AppIcon name="add" className="w-4 h-4" />
                Add Custom Credit Event
              </button>
            ) : (
              <form onSubmit={handleAddCustomEvent} className="bg-[#0b100e] rounded-xl p-4 border border-white/[0.1] space-y-3 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Event label (e.g. Auto Loan)"
                    required
                    value={newEventName}
                    onChange={(e) => setNewEventName(e.target.value)}
                    className="input-glass rounded-lg px-3 py-2 text-white outline-none"
                  />
                  <select
                    value={newEventImpact}
                    onChange={(e) => setNewEventImpact(Number(e.target.value))}
                    className="bg-[#101613] border border-white/[0.08] rounded-lg px-3 py-2 text-white outline-none"
                  >
                    <option value={15}>+15 pts (Credit Limit Increase)</option>
                    <option value={-5}>-5 pts (Auto Loan Inquiry)</option>
                    <option value={-25}>-25 pts (Close Oldest Card)</option>
                    <option value={-55}>-55 pts (30-day Late Payment)</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowAddCustom(false)} className="px-3 py-1.5 rounded-lg bg-white/[0.05] text-white">
                    Cancel
                  </button>
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-500 text-[#052e1e] font-semibold">
                    Add Event
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Factor Weight Transparency Footer */}
      <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-[#75827b]">Payment History (35%)</span>
          <p className="font-semibold text-white mt-0.5 tabular-nums">{basePaymentHistory}% on-time</p>
        </div>
        <div>
          <span className="text-[#75827b]">Utilization Ratio (30%)</span>
          <p className="font-semibold text-emerald-400 mt-0.5 tabular-nums">{effectiveUtil}% (Target &lt;30%)</p>
        </div>
        <div>
          <span className="text-[#75827b]">Account Age (15%)</span>
          <p className="font-semibold text-white mt-0.5 tabular-nums">{baseCreditAge} Years average</p>
        </div>
        <div>
          <span className="text-[#75827b]">Mix &amp; Inquiries (20%)</span>
          <p className="font-semibold text-white mt-0.5 tabular-nums">{(cardActive ? 1 : 0) + (mortgageActive ? 1 : 0)} simulated pulls</p>
        </div>
      </div>
    </div>
  );
}
