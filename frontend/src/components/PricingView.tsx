"use client";

import React, { useState, useEffect } from "react";
import { AppIcon } from "./AppIcon";

interface PricingViewProps {
  currentTier?: "free" | "pro" | "elite";
  onTierChange?: (tier: "free" | "pro" | "elite") => void;
}

export default function PricingView({ currentTier: propTier, onTierChange }: PricingViewProps = {}) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [localTier, setLocalTier] = useState<"free" | "pro" | "elite">("pro");
  const [successMsg, setSuccessMsg] = useState("");
  const [showSupportModal, setShowSupportModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("finsphere.selectedPlan") as "free" | "pro" | "elite";
      if (saved) setLocalTier(saved);
    }
  }, []);

  const activeTier = propTier ?? localTier;

  const handleUpgrade = (tier: "free" | "pro" | "elite") => {
    if (onTierChange) {
      onTierChange(tier);
    } else {
      setLocalTier(tier);
      localStorage.setItem("finsphere.selectedPlan", tier);
    }
    setSuccessMsg(`Plan switched to ${tier.toUpperCase()} (${billingPeriod} billing).`);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const proPrice = billingPeriod === "monthly" ? 499 : 399;
  const elitePrice = billingPeriod === "monthly" ? 1499 : 1199;

  return (
    <div className="space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Transparent Pricing</span>
        <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-white">Plans &amp; Membership Tiers</h2>
        <p className="text-[#8a9790] text-sm">
          Start free with core expense tracking, or unlock multi-account aggregation, credit factor simulation, and tax-harvest reporting.
        </p>

        <div className="flex items-center justify-center gap-3 pt-3">
          <span className={`text-xs font-medium ${billingPeriod === "monthly" ? "text-white" : "text-[#75827b]"}`}>Monthly</span>
          <button
            onClick={() => setBillingPeriod(billingPeriod === "monthly" ? "yearly" : "monthly")}
            className="w-11 h-6 bg-[#101613] rounded-full relative p-0.5 border border-white/[0.12] transition-colors"
            aria-label="Toggle billing cycle"
          >
            <div
              className={`w-4 h-4 bg-emerald-400 rounded-full transition-transform duration-200 ${
                billingPeriod === "yearly" ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
          <span className={`text-xs font-medium flex items-center gap-1.5 ${billingPeriod === "yearly" ? "text-white" : "text-[#75827b]"}`}>
            Annual <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] px-2 py-0.5 rounded-full font-medium">Save 20%</span>
          </span>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 p-3.5 rounded-xl flex items-center gap-2.5 text-emerald-400 text-xs font-medium">
          <AppIcon name="verified" className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Core */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-7 flex flex-col justify-between">
          <div>
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-white">Core</h3>
              <p className="text-[#8a9790] text-xs mt-1">Personal ledger and starter budgets</p>
            </div>
            <div className="mb-6">
              <span className="text-3xl font-bold text-white">Free</span>
              <p className="text-[11px] text-[#75827b] mt-1">No card required</p>
            </div>
            <ul className="space-y-3 mb-7">
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Unlimited expense &amp; khata entries
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Single-category monthly budgets
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Standard CSV &amp; ledger export
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#66736c]">
                <AppIcon name="cancel" className="w-4 h-4 shrink-0" />
                AI Portfolio &amp; Tax Optimization
              </li>
            </ul>
          </div>
          <button
            onClick={() => handleUpgrade("free")}
            className={`w-full py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
              activeTier === "free"
                ? "bg-white/[0.06] border-emerald-500/40 text-emerald-400 cursor-default"
                : "border-white/[0.1] hover:bg-white/[0.05] text-white"
            }`}
          >
            {activeTier === "free" ? "Current Plan" : "Select Core"}
          </button>
        </div>

        {/* Pro */}
        <div className="bg-[#101613] border border-emerald-500/40 rounded-xl p-7 flex flex-col justify-between relative">
          <div className="absolute -top-3 right-5 bg-emerald-500 text-[#052e1e] px-2.5 py-0.5 rounded-full text-[10px] font-semibold">
            Recommended
          </div>
          <div>
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-white">Pro</h3>
              <p className="text-[#8a9790] text-xs mt-1">Active investors and credit planners</p>
            </div>
            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white tabular-nums">₹{proPrice}</span>
                <span className="text-[#8a9790] text-xs">/month</span>
              </div>
              <p className="text-[11px] text-[#75827b] mt-1 tabular-nums">
                {billingPeriod === "yearly" ? `₹${(proPrice * 12).toLocaleString("en-IN")} billed annually (save ₹1,200/yr)` : "Billed monthly · cancel anytime"}
              </p>
            </div>
            <ul className="space-y-3 mb-7">
              <li className="flex items-center gap-2.5 text-xs text-white">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                All category budgets &amp; anomaly alerts
              </li>
              <li className="flex items-center gap-2.5 text-xs text-white">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                SIP step-up &amp; mutual fund analytics
              </li>
              <li className="flex items-center gap-2.5 text-xs text-white">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Interactive credit score simulator
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#66736c]">
                <AppIcon name="cancel" className="w-4 h-4 shrink-0" />
                Dedicated advisor review
              </li>
            </ul>
          </div>
          <button
            onClick={() => handleUpgrade("pro")}
            className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTier === "pro"
                ? "bg-white/[0.06] border border-emerald-500/40 text-emerald-400 cursor-default"
                : "bg-emerald-500 hover:bg-emerald-400 text-[#052e1e]"
            }`}
          >
            {activeTier === "pro" ? "Current Plan" : "Upgrade to Pro"}
          </button>
        </div>

        {/* Elite */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-7 flex flex-col justify-between">
          <div>
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-emerald-400">Elite</h3>
              <p className="text-[#8a9790] text-xs mt-1">Full wealth desk &amp; tax optimization</p>
            </div>
            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white tabular-nums">₹{elitePrice.toLocaleString("en-IN")}</span>
                <span className="text-[#8a9790] text-xs">/month</span>
              </div>
              <p className="text-[11px] text-[#75827b] mt-1 tabular-nums">
                {billingPeriod === "yearly" ? `₹${(elitePrice * 12).toLocaleString("en-IN")} billed annually (save ₹3,600/yr)` : "Includes advisory & LTCG tax reports"}
              </p>
            </div>
            <ul className="space-y-3 mb-7">
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Everything in Pro
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Tax-loss harvesting &amp; 80C planner
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Priority BBPS utility cashback credits
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                Annual insurance adequacy audit
              </li>
            </ul>
          </div>
          <button
            onClick={() => handleUpgrade("elite")}
            className={`w-full py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
              activeTier === "elite"
                ? "bg-white/[0.06] border-emerald-500/40 text-emerald-400 cursor-default"
                : "border-white/[0.1] hover:bg-white/[0.05] text-white"
            }`}
          >
            {activeTier === "elite" ? "Current Plan" : "Upgrade to Elite"}
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-[#101613] border border-white/[0.07] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] font-medium uppercase tracking-wider text-[#7f8c85]">
                <th className="py-3.5 px-5">Capability</th>
                <th className="py-3.5 px-5 text-center">Core</th>
                <th className="py-3.5 px-5 text-center">Pro</th>
                <th className="py-3.5 px-5 text-center text-emerald-400">Elite</th>
              </tr>
            </thead>
            <tbody className="text-xs text-[#cfd8d3] divide-y divide-white/[0.05]">
              <tr>
                <td className="py-3.5 px-5 font-medium text-white">AI Financial Strategist &amp; Actions</td>
                <td className="py-3.5 px-5 text-center text-[#66736c]">—</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Included</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-white">Tracked Investment Portfolios</td>
                <td className="py-3.5 px-5 text-center text-[#8a9790]">1</td>
                <td className="py-3.5 px-5 text-center text-[#8a9790]">Up to 5</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-white">Credit Score Factor Simulator</td>
                <td className="py-3.5 px-5 text-center text-[#66736c]">—</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Included</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-white">Annual Tax &amp; Insurance Audit</td>
                <td className="py-3.5 px-5 text-center text-[#66736c]">—</td>
                <td className="py-3.5 px-5 text-center text-[#66736c]">—</td>
                <td className="py-3.5 px-5 text-center text-emerald-400 font-semibold">Included</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ + Specialist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-xl font-bold text-white">Frequently Asked Questions</h3>
          <p className="text-[#8a9790] text-xs leading-relaxed">
            Questions about family workspaces, billing cycles, or data portability? Reach our advisory desk anytime.
          </p>
          <button
            onClick={() => setShowSupportModal(true)}
            className="w-full text-left bg-[#101613] border border-white/[0.07] hover:border-white/[0.15] p-4 rounded-xl flex items-center gap-3.5 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <AppIcon name="support_agent" className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-xs text-white">Contact Advisory Desk</h4>
              <p className="text-[11px] text-[#8a9790] mt-0.5">support@finsphere.ai · Response within 1 business day</p>
            </div>
          </button>
        </div>
        <div className="lg:col-span-7 space-y-3">
          <FAQItem question="Can I switch plans mid-cycle?">
            Yes. Upgrades apply immediately on a pro-rated basis, and downgrades take effect at the end of your active billing month or year.
          </FAQItem>
          <FAQItem question="How are cashback rewards calculated on utility bills?">
            Verified bill settlements earn tier-based cashback points (1% on Core/Pro, up to 2.5% on Elite) redeemable toward portfolio top-ups or statement credits.
          </FAQItem>
          <FAQItem question="Do I retain full export ownership of my ledger data?">
            Yes. Every expense, khata entry, and portfolio statement can be exported as standard CSV or printed financial summaries at any time.
          </FAQItem>
        </div>
      </div>

      {showSupportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#101613] border border-white/[0.1] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">Advisory Desk</h4>
              <button onClick={() => setShowSupportModal(false)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#94a19a] leading-relaxed">
              Reach our team directly at <span className="text-white font-mono">support@finsphere.ai</span> for custom multi-entity or family office plans.
            </p>
            <button onClick={() => setShowSupportModal(false)} className="w-full py-2 rounded-lg bg-emerald-500 text-[#052e1e] text-xs font-semibold">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FAQItem({ question, children }: { question: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      onClick={() => setIsOpen(!isOpen)}
      className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-4 rounded-xl cursor-pointer transition-colors select-none"
    >
      <div className="flex justify-between items-center gap-3">
        <span className="font-medium text-xs text-white">{question}</span>
        <AppIcon name="expand_more" className={`w-4 h-4 text-[#8a9790] transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180" : ""}`} />
      </div>
      {isOpen && (
        <p className="pt-3 mt-3 border-t border-white/[0.06] text-xs text-[#8a9790] leading-relaxed">
          {children}
        </p>
      )}
    </div>
  );
}
