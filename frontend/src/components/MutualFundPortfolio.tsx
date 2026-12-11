"use client";

import React, { useMemo, useState } from "react";
import type { Investment, InvestmentType } from "@/shared";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

export default function MutualFundPortfolio({
  investments = [],
  onBuyHolding,
}: {
  investments?: Investment[];
  onBuyHolding?: (name: string, assetType: InvestmentType, amount: number) => Promise<void>;
}) {
  const mfAssets = investments.filter((i) => i.assetType === "Mutual Fund" || i.assetType === "SIP");

  const defaultMfAssets: Investment[] = [
    { id: "def_1", name: "Nifty 50 Index Direct Plan Growth", assetType: "Mutual Fund", investedAmount: 180000, currentValue: 214500, userId: "demo" },
    { id: "def_2", name: "Parag Parikh Flexi Cap Direct", assetType: "Mutual Fund", investedAmount: 100000, currentValue: 120000, userId: "demo" },
  ];

  const activeMfAssets = mfAssets.length > 0 ? mfAssets : defaultMfAssets;

  const totalPortfolioValue = investments.reduce((sum, item) => sum + item.currentValue, 0);
  const totalMfInvested = activeMfAssets.reduce((sum, item) => sum + item.investedAmount, 0);
  const totalMfValue = activeMfAssets.reduce((sum, item) => sum + item.currentValue, 0);
  const absReturnPct = totalMfInvested > 0 ? ((totalMfValue - totalMfInvested) / totalMfInvested) * 100 : 0;

  const [isRebalanced, setIsRebalanced] = useState(false);
  const [rebalancing, setRebalancing] = useState(false);
  const [selectedFundDetail, setSelectedFundDetail] = useState<{ title: string; cagr: string; risk: string; desc: string } | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);

  // Real rebalance weight analysis: benchmark 70% Equity/MF vs 30% Defensive/Gold
  const rebalancePlan = useMemo(() => {
    const baseTotal = totalPortfolioValue > 0 ? totalPortfolioValue : totalMfValue;
    const goldDebtVal = investments
      .filter((i) => i.assetType === "Gold" || i.name.toLowerCase().includes("debt") || i.name.toLowerCase().includes("bond"))
      .reduce((s, i) => s + i.currentValue, 0);
    const equityVal = Math.max(0, baseTotal - goldDebtVal);
    const actualEquityPct = baseTotal > 0 ? Math.round((equityVal / baseTotal) * 100) : 70;
    const targetEquityPct = 70;
    const driftPct = actualEquityPct - targetEquityPct;
    const rebalanceDelta = Math.max(10000, Math.round(Math.abs(driftPct / 100) * baseTotal));
    return { actualEquityPct, targetEquityPct, driftPct, rebalanceDelta };
  }, [investments, totalPortfolioValue, totalMfValue]);

  const handleRebalance = async () => {
    setRebalancing(true);
    try {
      if (onBuyHolding) {
        await onBuyHolding("Short Duration Corporate Bond Fund", "Mutual Fund", rebalancePlan.rebalanceDelta);
      }
      setIsRebalanced(true);
    } finally {
      setRebalancing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Mutual Fund Portfolio</h2>
          <p className="text-[#8a9790] text-sm mt-1">Direct plan NAV valuation, equity-vs-debt balance, and fund discovery.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-[#101613] border border-white/[0.07] px-4 py-2 rounded-lg">
            <span className="text-[#75827b] text-[11px] block">Mutual Fund Value</span>
            <span className="text-base font-semibold text-white tabular-nums">{currency(totalMfValue)}</span>
          </div>
          <div className="bg-[#101613] border border-emerald-500/25 px-4 py-2 rounded-lg">
            <span className="text-[#75827b] text-[11px] block">Net Return</span>
            <div className="flex items-center gap-1">
              <span className="text-base font-semibold text-emerald-400 tabular-nums">
                {absReturnPct >= 0 ? "+" : ""}
                {absReturnPct.toFixed(1)}%
              </span>
              <AppIcon name="trending_up" className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Diversification Score */}
        <div className="col-span-12 lg:col-span-4 bg-[#101613] border border-white/[0.07] p-6 rounded-xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-white">Allocation Balance</h3>
            <AppIcon name="verified_user" className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                <circle cx="80" cy="80" fill="transparent" r="66" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
                <circle
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r="66"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeDasharray="414.7"
                  strokeDashoffset={isRebalanced ? "24" : String(Math.min(180, Math.abs(rebalancePlan.driftPct) * 3 + 28))}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-semibold text-white tabular-nums">
                  {isRebalanced ? 95 : Math.max(60, 95 - Math.abs(rebalancePlan.driftPct))}
                </span>
                <span className="text-[11px] text-emerald-400 font-medium">Balanced</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#8a9790] text-center mt-2">
            Equity share sits at {isRebalanced ? rebalancePlan.targetEquityPct : rebalancePlan.actualEquityPct}% vs {rebalancePlan.targetEquityPct}% benchmark.
          </p>
        </div>

        {/* Rebalance Desk */}
        <div className="col-span-12 lg:col-span-8 bg-[#101613] border border-white/[0.07] p-6 rounded-xl flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                <AppIcon name="balance" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white">Target Weight Rebalancer</h3>
            </div>
            <p className="text-xs text-[#94a19a] leading-relaxed">
              {isRebalanced ? (
                <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                  <AppIcon name="check_circle" className="w-4 h-4" />
                  Debt shield tranche added. Portfolio mix is aligned with your 70/30 risk model.
                </span>
              ) : (
                <span>
                  Your current equity concentration is{" "}
                  <strong className="text-white tabular-nums">{rebalancePlan.actualEquityPct}%</strong> compared to a target of{" "}
                  <strong className="text-white">70% Equity / 30% Debt &amp; Gold</strong>.
                </span>
              )}
            </p>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#8a9790]">Current Equity Allocation</span>
                  <span className="font-semibold text-white">{isRebalanced ? 70 : rebalancePlan.actualEquityPct}%</span>
                </div>
                <div className="w-full bg-white/[0.06] h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${isRebalanced ? 70 : rebalancePlan.actualEquityPct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#8a9790]">Recommended Equity Benchmark</span>
                  <span className="text-emerald-400 font-semibold">70%</span>
                </div>
                <div className="w-full bg-white/[0.06] h-2 rounded-full overflow-hidden">
                  <div className="bg-white/25 h-full" style={{ width: "70%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-white/[0.06] pt-4 mt-5">
            <div>
              <span className="text-[11px] text-[#75827b]">Suggested Action</span>
              <p className={`text-sm font-semibold tabular-nums ${isRebalanced ? "text-[#75827b] line-through" : "text-white"}`}>
                Allocate {currency(rebalancePlan.rebalanceDelta)} to Debt Shield
              </p>
            </div>
            <button
              onClick={handleRebalance}
              disabled={isRebalanced || rebalancing}
              className={`px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-colors text-xs ${
                isRebalanced
                  ? "bg-white/[0.05] text-[#66736c] cursor-not-allowed"
                  : "bg-emerald-500 hover:bg-emerald-400 text-[#052e1e]"
              }`}
            >
              <span>{rebalancing ? "Executing..." : isRebalanced ? "Aligned" : "Execute Rebalance"}</span>
              {!isRebalanced && !rebalancing && <AppIcon name="arrow_forward" className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mutual Fund Holdings Table */}
      <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-semibold text-white">Active Mutual Fund &amp; SIP Holdings</h3>
          <button onClick={() => setShowAllModal(true)} className="text-emerald-400 text-xs hover:underline font-medium">
            View All ({activeMfAssets.length})
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[#7f8c85] border-b border-white/[0.07] text-[11px] uppercase tracking-wider">
                <th className="pb-3">Fund Name</th>
                <th className="pb-3">Category</th>
                <th className="pb-3 text-right">Invested</th>
                <th className="pb-3 text-right">Current Value</th>
                <th className="pb-3 text-right">Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
              {activeMfAssets.map((item) => {
                const gainPercent = item.investedAmount > 0 ? ((item.currentValue - item.investedAmount) / item.investedAmount) * 100 : 0;
                return (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#0b100e] flex items-center justify-center font-semibold text-emerald-400 border border-white/[0.07]">
                          {item.name[0] ?? "M"}
                        </div>
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-[11px] text-[#75827b]">Direct Plan · Growth</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-[#8a9790]">{item.assetType}</td>
                    <td className="py-3.5 text-right text-[#cfd8d3]">{currency(item.investedAmount)}</td>
                    <td className="py-3.5 text-right font-semibold text-white">{currency(item.currentValue)}</td>
                    <td className={`py-3.5 text-right font-semibold ${gainPercent >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {gainPercent >= 0 ? "+" : ""}
                      {gainPercent.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Discovery Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-white">Direct Mutual Fund Screener</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: "eco",
              title: "UTI Nifty Next 50 Direct",
              cagr: "17.2%",
              risk: "High Risk · Large Cap",
              desc: "Low-cost index exposure tracking companies ranked 51–100 on the National Stock Exchange.",
            },
            {
              icon: "trending_up",
              title: "Parag Parikh Flexi Cap",
              cagr: "19.5%",
              risk: "Moderate-High · Flexi Cap",
              desc: "Value-oriented core equity allocation across Indian leaders and selective global technology equities.",
            },
            {
              icon: "apartment",
              title: "Short Duration Bond Direct",
              cagr: "7.8%",
              risk: "Low Risk · Debt",
              desc: "AAA/sovereign fixed-income maturity bucket designed to stabilize equity volatility.",
            },
          ].map((fund) => (
            <div key={fund.title} className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] p-5 rounded-xl flex flex-col justify-between transition-colors">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-2.5 bg-[#0b100e] border border-white/[0.07] rounded-lg text-emerald-400">
                    <AppIcon name={fund.icon} className="w-4 h-4" />
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#75827b] block">3Y CAGR</span>
                    <span className="text-base font-semibold text-emerald-400 tabular-nums">{fund.cagr}</span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">{fund.title}</h4>
                <p className="text-xs text-[#8a9790] leading-relaxed">{fund.desc}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#75827b]">{fund.risk}</span>
                <button
                  onClick={() => setSelectedFundDetail(fund)}
                  className="px-3.5 py-1.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg font-medium text-white text-xs transition-colors"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedFundDetail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-md p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] text-emerald-400 font-medium">{selectedFundDetail.risk}</span>
                <h4 className="text-base font-semibold text-white mt-0.5">{selectedFundDetail.title}</h4>
              </div>
              <button onClick={() => setSelectedFundDetail(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#94a19a] leading-relaxed">{selectedFundDetail.desc}</p>
            <div className="p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] flex justify-between items-center text-xs">
              <span className="text-[#8a9790]">3-Year Annualized Return</span>
              <span className="text-emerald-400 font-semibold text-sm tabular-nums">{selectedFundDetail.cagr}</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSelectedFundDetail(null)} className="flex-1 py-2 bg-white/[0.05] rounded-lg text-xs font-medium text-white">
                Close
              </button>
              {onBuyHolding && (
                <button
                  onClick={async () => {
                    const title = selectedFundDetail.title;
                    setSelectedFundDetail(null);
                    await onBuyHolding(title, "Mutual Fund", 10000);
                  }}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 rounded-lg text-xs font-semibold text-[#052e1e]"
                >
                  Invest ₹10,000
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showAllModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-lg p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-semibold text-white">All Mutual Fund Positions</h4>
              <button onClick={() => setShowAllModal(false)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {activeMfAssets.map((item) => (
                <div key={item.id} className="p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] flex justify-between items-center text-xs tabular-nums">
                  <div>
                    <p className="font-medium text-white">{item.name}</p>
                    <p className="text-[11px] text-[#75827b]">{item.assetType}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-400">{currency(item.currentValue)}</p>
                    <p className="text-[11px] text-[#75827b]">Cost {currency(item.investedAmount)}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowAllModal(false)} className="w-full py-2 bg-white/[0.06] rounded-lg text-xs font-medium text-white">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
