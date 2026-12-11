"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppIcon } from "./AppIcon";

export default function FeaturesExplorer() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  return (
    <div className="space-y-10">
      <div className="py-10 px-6 md:px-10 rounded-2xl border border-white/[0.07] bg-[#101613] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-[11px] font-medium text-emerald-400">
            <AppIcon name="verified_user" className="w-3.5 h-3.5" />
            Core Platform Modules
          </div>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white">
            Every workflow anchored to real numbers.
          </h2>
          <p className="text-[#8a9790] text-sm leading-relaxed">
            Sixteen integrated financial modules share one schema—connecting expense categories, monthly budgets, SIP projections, and credit utilization factors.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => router.push("/login?signup=true")}
            className="bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] px-5 py-2.5 rounded-lg font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <span>Open Account</span>
            <AppIcon name="arrow_forward" className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const el = document.getElementById("ai-engine");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] px-5 py-2.5 rounded-lg font-medium text-xs text-white flex items-center gap-2 transition-colors"
          >
            <span>Try SIP Calculator</span>
            <AppIcon name="insights" className="w-4 h-4 text-emerald-400" />
          </button>
        </div>
      </div>

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h3 className="text-xl font-semibold text-white">Module Architecture</h3>
            <p className="text-[#8a9790] text-xs mt-1">Inspect how cash flow, wealth compounding, credit factors, and utility payments work together.</p>
          </div>
          <div className="flex p-1 bg-[#101613] border border-white/[0.07] rounded-lg self-end">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === "grid" ? "bg-white/[0.08] text-white" : "text-[#8a9790] hover:text-white"
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === "list" ? "bg-white/[0.08] text-white" : "text-[#8a9790] hover:text-white"
              }`}
            >
              List View
            </button>
          </div>
        </div>

        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-4"}>
          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
                <AppIcon name="smart_toy" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">AI Financial Strategist</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Reads your real income, spending categories, and portfolio weights to recommend actionable budget shifts and rebalances.
              </p>
            </div>
            <ul className="space-y-2 mt-auto pt-3 border-t border-white/[0.06]">
              <li className="flex items-center gap-2 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-3.5 h-3.5 text-emerald-400" />
                One-click budget &amp; asset actions
              </li>
              <li className="flex items-center gap-2 text-xs text-[#cfd8d3]">
                <AppIcon name="check_circle" className="w-3.5 h-3.5 text-emerald-400" />
                80C &amp; LTCG tax-harvest checks
              </li>
            </ul>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/20 rounded-lg flex items-center justify-center text-sky-400 mb-4">
                <AppIcon name="trending_up" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">SIP &amp; Mutual Fund Tracker</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Track Nifty 50 direct funds, Sovereign Gold Bonds, and monthly SIP schedules with accurate XIRR &amp; step-up projections.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] flex items-center justify-between text-xs mt-auto">
              <span className="text-[#8a9790]">Sample 10Y SIP (₹15k/mo)</span>
              <span className="text-emerald-400 font-semibold tabular-nums">₹34.85L</span>
            </div>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <AppIcon name="account_balance_wallet" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">Category Budgets &amp; Alerts</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Set monthly category caps with daily safe-spend pacing and real-time overspending flags across Food, Travel, and Bills.
              </p>
            </div>
            <div className="space-y-1.5 mt-auto pt-3 border-t border-white/[0.06]">
              <div className="flex justify-between text-[11px] text-[#8a9790]">
                <span>Monthly Target Utilization</span>
                <span className="text-emerald-400 font-medium tabular-nums">68%</span>
              </div>
              <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[68%] rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
                <AppIcon name="query_stats" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">Credit Score Simulator</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Simulate payoff scenarios, credit limit changes, and utilization drops before taking loans or opening new credit lines.
              </p>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] mt-auto">
              <div>
                <p className="text-[11px] text-[#8a9790]">Simulated Score</p>
                <p className="text-sm font-semibold text-white tabular-nums">816 / 900</p>
              </div>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">Optimal (&lt;15% Util)</span>
            </div>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
                <AppIcon name="account_balance" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">Cards, Utilities &amp; Khata</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Calculate revolving card interest vs full statement payoff, track electricity and telecom dues, and maintain merchant khata balances.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-auto pt-3 border-t border-white/[0.06]">
              {["HDFC", "ICICI", "SBI", "UPI"].map((bank) => (
                <span key={bank} className="px-2.5 py-1 rounded bg-[#0b100e] border border-white/[0.07] text-[10px] font-semibold text-[#cfd8d3]">
                  {bank}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-6 rounded-xl transition-colors flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <AppIcon name="shield" className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-white mb-1.5">Insurance Adequacy &amp; Rewards</h4>
              <p className="text-[#8a9790] text-xs leading-relaxed mb-4">
                Benchmark term life cover (HLV multiple) and family floater adequacy while converting verified bill payments into cashback credits.
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0b100e] border border-white/[0.06] text-[11px] font-medium text-[#cfd8d3] mt-auto">
              Term Life Benchmark: 12× Annual Income
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
