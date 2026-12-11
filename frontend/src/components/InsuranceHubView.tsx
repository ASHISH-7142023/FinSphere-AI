"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { getStoredSession } from "@/lib/api";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

interface Policy {
  id: string;
  title: string;
  provider: string;
  premium: number;
  sumAssured: number;
  policyNo: string;
  renewalDate: string;
  deductible: number;
  type: "Health" | "Life" | "Motor";
  status: "Active" | "Pending" | "Lapsed";
}

export default function InsuranceHubView({
  expenses = [],
  onAddExpense,
}: {
  expenses?: Array<{ description: string }>;
  onAddExpense?: (amount: number, category: string, description: string) => Promise<void>;
}) {
  const [session] = useState(() => getStoredSession());
  const income = session?.user?.monthlyIncome || 150000;
  const annualIncome = income * 12;

  const dynamicPolicies: Policy[] = [
    {
      id: "1",
      title: "Family Floater Health Protect",
      provider: "HDFC ERGO Optima Secure",
      premium: Math.round(income * 0.011),
      sumAssured: 2000000,
      policyNo: "FS-HL-88291",
      renewalDate: expenses.some((e) => e.description.includes("Insurance Renewal: Family Floater Health Protect"))
        ? "2027-10-14"
        : "2026-12-28",
      deductible: 0,
      type: "Health",
      status: "Active",
    },
    {
      id: "2",
      title: "Pure Term Life Cover (Till Age 60)",
      provider: "ICICI Prudential iProtect Smart",
      premium: Math.round(income * 0.0085),
      sumAssured: 20000000,
      policyNo: "FS-LF-77289",
      renewalDate: expenses.some((e) => e.description.includes("Insurance Renewal: Pure Term Life Cover"))
        ? "2027-11-20"
        : "2027-01-15",
      deductible: 0,
      type: "Life",
      status: "Active",
    },
  ];

  // Real Human Life Value (HLV) benchmark: 12x annual income
  const recommendedTermCover = annualIncome * 12;
  const activeLifeCover = dynamicPolicies.filter((p) => p.type === "Life").reduce((s, p) => s + p.sumAssured, 0);
  const lifeCoverRatio = Math.min(100, Math.round((activeLifeCover / recommendedTermCover) * 100));

  const [activeTab, setActiveTab] = useState<"all" | "Health" | "Life" | "Motor">("all");
  const [calculatorState, setCalculatorState] = useState({
    type: "Life" as "Health" | "Life" | "Motor",
    coverAmount: 10000000,
    age: 30,
    smoker: false,
  });

  const [showClaimModal, setShowClaimModal] = useState<Policy | null>(null);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [calculatedAnnual, setCalculatedAnnual] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState("");

  const filteredPolicies = activeTab === "all" ? dynamicPolicies : dynamicPolicies.filter((p) => p.type === activeTab);

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClaimSuccess(true);
    setTimeout(() => {
      setClaimSuccess(false);
      setShowClaimModal(null);
    }, 1800);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const ageFactor = Math.max(0.8, 1 + (calculatorState.age - 25) * 0.045);
    let annual = 0;
    if (calculatorState.type === "Life") {
      // Pure term actuarial rate ~₹1,050 per ₹10L cover at age 25, scaling with age
      annual = (calculatorState.coverAmount / 1000000) * 1050 * ageFactor;
    } else if (calculatorState.type === "Health") {
      annual = 9500 + (calculatorState.coverAmount / 1000000) * 3200 * ageFactor;
    } else {
      // Motor OD + TP (~2.1% IDV)
      annual = calculatorState.coverAmount * 0.021;
    }
    if (calculatorState.smoker && calculatorState.type !== "Motor") {
      annual *= 1.4;
    }
    setCalculatedAnnual(Math.round(annual));
  };

  const handleRenew = async (id: string) => {
    const policy = dynamicPolicies.find((p) => p.id === id);
    if (policy && onAddExpense) {
      await onAddExpense(policy.premium, "Health", `Insurance Renewal: ${policy.title}`);
      setToastMsg(`Renewed "${policy.title}" (${currency(policy.premium)}) and posted to Expenses.`);
      setTimeout(() => setToastMsg(""), 3500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.06] pb-5">
        <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Coverage &amp; Insurance Hub</h2>
        <p className="text-[#8a9790] text-sm mt-1">
          Human Life Value (HLV) adequacy audit, active policy tracking, and actuarial premium estimator.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-5">
        {/* Left Rail */}
        <div className="col-span-12 lg:col-span-4 space-y-5">
          {/* HLV Adequacy Audit */}
          <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl space-y-4">
            <div className="flex items-center gap-2">
              <AppIcon name="shield" className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-sm text-white">Protection Adequacy Audit</h4>
            </div>

            <div className="p-3.5 bg-[#0b100e] rounded-lg border border-white/[0.06] text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Recommended Term (12× Annual)</span>
                <span className="text-white font-semibold">{currency(recommendedTermCover)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Active Term Sum Assured</span>
                <span className="text-emerald-400 font-semibold">{currency(activeLifeCover)}</span>
              </div>
              <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden mt-1">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${lifeCoverRatio}%` }} />
              </div>
              <p className="text-[11px] text-[#75827b]">
                {activeLifeCover >= recommendedTermCover
                  ? "Term protection meets 12× annual income replacement benchmark."
                  : `Coverage gap of ${currency(recommendedTermCover - activeLifeCover)} recommended via pure term top-up.`}
              </p>
            </div>
          </div>

          {/* Premium Estimator */}
          <div className="bg-[#101613] p-5 rounded-xl space-y-4 border border-white/[0.07]">
            <h4 className="font-semibold text-sm text-white flex items-center gap-2">
              <AppIcon name="calculate" className="w-4 h-4 text-emerald-400" />
              Premium Estimator
            </h4>

            <form onSubmit={handleCalculate} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[#aeb9b3] font-medium">Policy Type</label>
                <select
                  value={calculatorState.type}
                  onChange={(e) => setCalculatorState((prev) => ({ ...prev, type: e.target.value as "Health" | "Life" | "Motor" }))}
                  className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value="Life">Pure Term Life</option>
                  <option value="Health">Family Health Floater</option>
                  <option value="Motor">Comprehensive Motor</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#aeb9b3] font-medium">Sum Assured / IDV</label>
                <select
                  value={calculatorState.coverAmount}
                  onChange={(e) => setCalculatorState((prev) => ({ ...prev, coverAmount: Number(e.target.value) }))}
                  className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value={1000000}>₹10,00,000 (10 Lakh)</option>
                  <option value={2500000}>₹25,00,000 (25 Lakh)</option>
                  <option value={10000000}>₹1,00,00,000 (1 Crore)</option>
                  <option value={20000000}>₹2,00,00,000 (2 Crore)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="space-y-1">
                  <label className="text-[#aeb9b3] font-medium">Age (Years)</label>
                  <input
                    type="number"
                    min={18}
                    max={70}
                    value={calculatorState.age}
                    onChange={(e) => setCalculatorState((prev) => ({ ...prev, age: Number(e.target.value) }))}
                    className="w-full input-glass rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 cursor-pointer text-[#aeb9b3]">
                  <input
                    type="checkbox"
                    checked={calculatorState.smoker}
                    onChange={(e) => setCalculatorState((prev) => ({ ...prev, smoker: e.target.checked }))}
                    className="rounded accent-emerald-500"
                  />
                  <span>Tobacco / Smoker</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold rounded-lg transition-colors"
              >
                Calculate Indicative Quote
              </button>
            </form>

            {calculatedAnnual !== null && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3.5 bg-[#0b100e] rounded-lg border border-white/[0.06] text-xs space-y-1 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Estimated Annual Premium</span>
                  <span className="text-white font-semibold">{currency(calculatedAnnual)}/yr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Monthly Equivalent</span>
                  <span className="text-emerald-400 font-semibold">{currency(Math.round(calculatedAnnual / 12))}/mo</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Policy Portfolio */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <div className="flex gap-2 border-b border-white/[0.06] pb-3">
            {(["all", "Health", "Life", "Motor"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  activeTab === tab
                    ? "bg-emerald-500 text-[#052e1e] border-emerald-500 font-semibold"
                    : "bg-[#101613] text-[#8a9790] border-white/[0.07] hover:text-white"
                }`}
              >
                {tab === "all" ? "All Policies" : tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredPolicies.map((p) => (
              <div key={p.id} className="bg-[#101613] rounded-xl p-5 border border-white/[0.07] hover:border-white/[0.14] transition-colors space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <AppIcon name={p.type === "Health" ? "medical_services" : "shield"} className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-base text-white">{p.title}</h4>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-medium">{p.status}</span>
                      </div>
                      <p className="text-xs text-[#8a9790]">{p.provider}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right tabular-nums">
                    <p className="text-lg font-semibold text-white">
                      {currency(p.premium)}
                      <span className="text-xs text-[#75827b] font-normal">/mo</span>
                    </p>
                    <p className="text-xs text-emerald-400">Cover {currency(p.sumAssured)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-y border-white/[0.06] py-3 text-xs tabular-nums">
                  <div>
                    <p className="text-[11px] text-[#75827b]">Policy Number</p>
                    <p className="font-medium text-white font-mono mt-0.5">{p.policyNo}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#75827b]">Next Renewal</p>
                    <p className="font-medium text-white mt-0.5">{p.renewalDate}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#75827b]">Deductible</p>
                    <p className="font-medium text-white mt-0.5">{currency(p.deductible)}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowClaimModal(p)}
                    className="flex-1 py-2 rounded-lg bg-white/[0.05] text-xs text-white hover:bg-white/[0.09] font-medium border border-white/[0.08]"
                  >
                    File Claim
                  </button>
                  <button
                    onClick={() => handleRenew(p.id)}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 rounded-lg font-semibold text-xs text-[#052e1e]"
                  >
                    Pay Premium ({currency(p.premium)})
                  </button>
                </div>
              </div>
            ))}

            {filteredPolicies.length === 0 && (
              <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-8 text-center text-xs text-[#8a9790]">
                No policies found under &quot;{activeTab}&quot;.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* File Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-md p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-white text-base">Submit Claim Notice</h3>
              <button onClick={() => setShowClaimModal(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>

            {claimSuccess ? (
              <div className="text-center py-6 space-y-2.5">
                <AppIcon name="check_circle" className="w-9 h-9 text-emerald-400 mx-auto" />
                <p className="text-xs font-semibold text-white">Claim Intimation Registered</p>
                <p className="text-[11px] text-[#8a9790] font-mono">REF: CLM-{Math.floor(Math.random() * 899999 + 100000)}</p>
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="text-[#aeb9b3] font-medium block mb-1">Claim Amount (₹)</label>
                  <input type="number" required placeholder="e.g. 50000" className="w-full input-glass rounded-lg px-3.5 py-2 text-white outline-none" />
                </div>
                <div>
                  <label className="text-[#aeb9b3] font-medium block mb-1">Hospitalization / Incident Details</label>
                  <textarea required rows={3} placeholder="Brief summary..." className="w-full input-glass rounded-lg px-3.5 py-2 text-white outline-none" />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowClaimModal(null)} className="flex-1 py-2 bg-white/[0.05] rounded-lg font-medium text-white">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-500 text-[#052e1e] rounded-lg font-semibold">
                    Submit Claim
                  </button>
                </div>
              </form>
            )}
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
