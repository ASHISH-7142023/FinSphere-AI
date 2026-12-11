"use client";

import React, { useMemo, useState, useEffect } from "react";
import { apiRequest, getStoredSession } from "@/lib/api";
import type { Expense, InvestmentType } from "@/shared";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

interface CreditViewProps {
  token: string;
  expenses: Expense[];
  onBuyGold?: (name: string, assetType: InvestmentType, amount: number) => Promise<void>;
  onAddExpense?: (amount: number, category: string, description: string) => Promise<void>;
}

export default function CreditView({ token, expenses, onBuyGold, onAddExpense }: CreditViewProps) {
  const [session] = useState(() => getStoredSession());
  const income = session?.user?.monthlyIncome || 150000;

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const cardSpends = expenses
    .filter((e) => e.category === "Shopping" || e.category === "Food" || e.category === "Entertainment")
    .reduce((sum, e) => sum + e.amount, 0);
  const cardPayments = expenses
    .filter((e) => e.description.toLowerCase().includes("credit card"))
    .reduce((sum, e) => sum + e.amount, 0);
  const dynamicUtilization = Math.max(2, Math.min(95, 24 + Math.round((cardSpends - cardPayments) / 2000)));

  const [utilization, setUtilization] = useState(dynamicUtilization);
  const [paymentHistory, setPaymentHistory] = useState(98);
  const [creditAge, setCreditAge] = useState(6);
  const [simulatedScore, setSimulatedScore] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [goldModal, setGoldModal] = useState<"buy" | "sell" | null>(null);
  const [goldAmount, setGoldAmount] = useState("5000");
  const [loanModal, setLoanModal] = useState(false);
  const [loanAmount, setLoanAmount] = useState("300000");
  const [loanTenure, setLoanTenure] = useState("24");
  const [loanRatePct, setLoanRatePct] = useState("10.5");
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  useEffect(() => {
    let active = true;
    apiRequest<{ profile: { utilization: number; paymentHistory: number; creditAge: number } | null; estimatedScore: number; recommendations: string[] }>(
      "/credit-profile",
      {},
      token
    )
      .then((res) => {
        if (!active) return;
        if (res.profile) {
          setUtilization(res.profile.utilization);
          setPaymentHistory(res.profile.paymentHistory);
          setCreditAge(res.profile.creditAge);
          setSimulatedScore(res.estimatedScore);
          setRecommendations(res.recommendations);
        } else {
          setUtilization(dynamicUtilization);
        }
      })
      .catch(() => {
        if (active) setUtilization(dynamicUtilization);
      });
    return () => {
      active = false;
    };
  }, [token, dynamicUtilization]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void runSimulation();
    }, 250);
    return () => clearTimeout(timer);
  }, [utilization, paymentHistory, creditAge]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ estimatedScore: number; recommendations: string[] }>(
        "/credit-profile/simulate",
        {
          method: "POST",
          body: JSON.stringify({ utilization, paymentHistory, creditAge }),
        },
        token
      );
      setSimulatedScore(res.estimatedScore);
      setRecommendations(res.recommendations);
    } catch {
      const utilScore = Math.max(0, 100 - utilization) * 1.8;
      const payScore = paymentHistory * 3.5;
      const ageScore = Math.min(creditAge, 20) * 6;
      const calculated = Math.round(300 + utilScore + payScore + ageScore);
      setSimulatedScore(Math.min(900, Math.max(300, calculated)));
      setRecommendations([
        utilization > 30 ? "Reduce revolving credit utilization below 30%." : "Credit utilization is within healthy threshold.",
        paymentHistory < 95 ? "Maintain 100% on-time payments for 6 consecutive cycles." : "Payment history factor is strong.",
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loanCalc = useMemo(() => {
    const P = Math.max(0, Number(loanAmount) || 0);
    const n = Math.max(1, Number(loanTenure) || 24);
    const r = (Number(loanRatePct) || 10.5) / 12 / 100;
    const emi = r > 0 ? Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : Math.round(P / n);
    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - P);
    const maxSafeEmi = Math.round(income * 0.4);
    return { emi, totalPayable, totalInterest, maxSafeEmi };
  }, [loanAmount, loanTenure, loanRatePct, income]);

  const liquidSurplus = Math.max(0, income - totalExpenses);
  const eligibleCreditLimit = Math.round(income * 3.5);
  const goldRatePerGram = 7485.5;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.06] pb-5">
        <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Wealth &amp; Credit Engine</h2>
        <p className="text-[#8a9790] text-sm mt-1">
          Score factor modeling, loan EMI amortization, and 24K vault bullion allocation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Credit Profile Summary */}
        <div className="lg:col-span-2 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-[#8a9790] text-xs font-medium">Monthly Credit Capacity (3.5× Income)</p>
              <h3 className="font-heading text-3xl font-semibold text-white tabular-nums mt-1">{currency(eligibleCreditLimit)}</h3>
            </div>
            <span className="bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 text-xs text-emerald-400 font-medium">
              40% Safe DTI Cap: {currency(loanCalc.maxSafeEmi)}/mo
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs tabular-nums">
            <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
              <p className="text-[#8a9790]">Monthly Income</p>
              <p className="text-sm font-semibold text-white mt-1">{currency(income)}</p>
            </div>
            <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
              <p className="text-[#8a9790]">Net Cash Surplus</p>
              <p className="text-sm font-semibold text-emerald-400 mt-1">{currency(liquidSurplus)}</p>
            </div>
            <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
              <p className="text-[#8a9790]">Recorded Spend</p>
              <p className="text-sm font-semibold text-white mt-1">{currency(totalExpenses)}</p>
            </div>
            <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
              <p className="text-[#8a9790]">Credit Utilization</p>
              <p className={`text-sm font-semibold mt-1 ${utilization <= 30 ? "text-emerald-400" : "text-amber-400"}`}>
                {utilization}%
              </p>
            </div>
          </div>
        </div>

        {/* Credit Score Gauge */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <div className="relative w-28 h-28 mb-3">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" fill="none" r="15.915" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                fill="none"
                r="15.915"
                stroke="#10b981"
                strokeDasharray={`${((simulatedScore || 782) / 900) * 100}, 100`}
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-white font-semibold text-xl tabular-nums">{simulatedScore ?? 782}</span>
              <span className="text-emerald-400 text-[10px] font-medium">/ 900</span>
            </div>
          </div>
          <p className="text-white font-semibold text-sm">Estimated FICO Score</p>
          <p className="text-[#8a9790] text-xs mt-0.5">
            {(simulatedScore ?? 782) >= 780 ? "Prime Low-APR Eligibility" : "Standard Credit Tier"}
          </p>
        </div>

        {/* Gold Trading Desk */}
        <div className="lg:col-span-2 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400">
                  <AppIcon name="savings" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">24K Digital Gold Vault</h3>
                  <p className="text-xs text-[#8a9790]">999.9 purity insured bullion</p>
                </div>
              </div>
              <div className="text-right text-xs tabular-nums">
                <p className="text-[#8a9790]">Spot Price (24K/gm)</p>
                <p className="text-emerald-400 font-semibold">₹{goldRatePerGram.toLocaleString("en-IN")}</p>
              </div>
            </div>
            <p className="text-[#8a9790] text-xs leading-relaxed mb-5">
              Accumulate sovereign-grade 24K gold directly into your portfolio or liquidate holdings to offset near-term dues.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setGoldAmount("2500");
                setGoldModal("sell");
              }}
              className="flex-1 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] py-2.5 rounded-lg font-medium transition-colors text-xs text-white"
            >
              Redeem Gold
            </button>
            <button
              onClick={() => {
                setGoldAmount("5000");
                setGoldModal("buy");
              }}
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] py-2.5 rounded-lg font-semibold transition-colors text-xs"
            >
              Buy 24K Gold
            </button>
          </div>
        </div>

        {/* Loan Amortization Card */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-white mb-1">Personal Loan EMI Preview</h3>
            <p className="text-xs text-[#8a9790] mb-4 tabular-nums">
              For {currency(Number(loanAmount) || 0)} over {loanTenure}m @ {loanRatePct}% p.a.
            </p>
            <div className="space-y-2.5 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Monthly EMI</span>
                <span className="text-emerald-400 font-semibold">{currency(loanCalc.emi)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Total Interest</span>
                <span className="text-white font-medium">{currency(loanCalc.totalInterest)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Total Repayment</span>
                <span className="text-white font-medium">{currency(loanCalc.totalPayable)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setLoanModal(true)}
            className="w-full mt-5 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.09] py-2.5 rounded-lg font-medium text-xs text-white transition-colors"
          >
            Configure EMI &amp; Apply
          </button>
        </div>

        {/* Interactive Score Engine */}
        <div className="lg:col-span-3 bg-[#101613] border border-white/[0.07] rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h3 className="text-base font-semibold text-white">Interactive FICO Score Simulator</h3>
            <span className="text-xs text-[#8a9790] tabular-nums">Projected Score: <strong className="text-emerald-400">{simulatedScore ?? 782}</strong></span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#8a9790]">Credit Utilization</span>
                <span className="text-white font-semibold tabular-nums">{utilization}%</span>
              </div>
              <input type="range" min={0} max={100} value={utilization} onChange={(e) => setUtilization(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#8a9790]">On-Time History</span>
                <span className="text-white font-semibold tabular-nums">{paymentHistory}%</span>
              </div>
              <input type="range" min={50} max={100} value={paymentHistory} onChange={(e) => setPaymentHistory(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#8a9790]">Average Account Age</span>
                <span className="text-white font-semibold tabular-nums">{creditAge} Years</span>
              </div>
              <input type="range" min={0} max={20} value={creditAge} onChange={(e) => setCreditAge(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.06]">
            <div className="space-y-1 text-xs text-[#8a9790]">
              {recommendations.map((rec, i) => (
                <p key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{rec}</span>
                </p>
              ))}
            </div>
            <button
              onClick={runSimulation}
              disabled={loading}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 rounded-lg text-[#052e1e] font-semibold text-xs flex items-center justify-center gap-1.5 shrink-0"
            >
              <AppIcon name="speed" className="w-4 h-4" />
              {loading ? "Calculating..." : "Run Simulator Engine"}
            </button>
          </div>
        </div>
      </div>

      {/* Gold Modal */}
      {goldModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-sm p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-base text-white">{goldModal === "buy" ? "Buy 24K Digital Gold" : "Redeem 24K Gold"}</h4>
              <button onClick={() => setGoldModal(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const amt = Number(goldAmount);
                if (Number.isNaN(amt) || amt <= 0) return;
                if (goldModal === "buy" && onBuyGold) {
                  await onBuyGold("24K Digital Gold Vault", "Gold", amt);
                } else if (goldModal === "sell" && onAddExpense) {
                  await onAddExpense(amt, "Other", "Digital Gold Redemption Sale");
                }
                setGoldModal(null);
                showToast(`${goldModal === "buy" ? "Purchased" : "Redeemed"} ${currency(amt)} of 24K Digital Gold.`);
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1.5">
                <label className="text-[#aeb9b3] font-medium">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={goldAmount}
                  onChange={(e) => setGoldAmount(e.target.value)}
                  className="w-full input-glass rounded-lg px-3.5 py-2.5 text-white text-sm outline-none"
                />
                <p className="text-[11px] text-emerald-400 tabular-nums">
                  ≈ {(Number(goldAmount || 0) / goldRatePerGram).toFixed(4)} grams @ ₹{goldRatePerGram.toLocaleString("en-IN")}/gm
                </p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setGoldModal(null)} className="flex-1 py-2 bg-white/[0.05] rounded-lg font-medium text-white">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2 bg-emerald-500 text-[#052e1e] rounded-lg font-semibold">
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Loan EMI Config Modal */}
      {loanModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-md p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-base text-white">Personal Loan Amortization</h4>
              <button onClick={() => setLoanModal(false)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLoanModal(false);
                showToast(`Loan application for ${currency(Number(loanAmount))} (EMI ${currency(loanCalc.emi)}/mo) queued.`);
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="text-[#aeb9b3] font-medium">Principal Amount (₹)</label>
                <input
                  type="number"
                  min="10000"
                  max={eligibleCreditLimit}
                  required
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-full input-glass rounded-lg px-3.5 py-2 text-white text-sm outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#aeb9b3] font-medium">Tenure (Months)</label>
                  <select
                    value={loanTenure}
                    onChange={(e) => setLoanTenure(e.target.value)}
                    className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg px-3 py-2 text-white outline-none"
                  >
                    <option value="12">12 Months</option>
                    <option value="24">24 Months</option>
                    <option value="36">36 Months</option>
                    <option value="60">60 Months</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[#aeb9b3] font-medium">APR (%)</label>
                  <input
                    type="number"
                    step="0.25"
                    min="7"
                    max="24"
                    value={loanRatePct}
                    onChange={(e) => setLoanRatePct(e.target.value)}
                    className="w-full input-glass rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06] space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Monthly EMI</span>
                  <span className="text-emerald-400 font-semibold">{currency(loanCalc.emi)}/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Total Interest Payable</span>
                  <span className="text-white">{currency(loanCalc.totalInterest)}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setLoanModal(false)} className="flex-1 py-2 bg-white/[0.05] rounded-lg font-medium text-white">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2 bg-emerald-500 text-[#052e1e] rounded-lg font-semibold">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[120] bg-[#141c18] border border-white/[0.12] px-4 py-2.5 rounded-xl text-xs font-medium text-white shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
