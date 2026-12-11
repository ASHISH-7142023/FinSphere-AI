"use client";

import React, { useMemo, useState } from "react";
import { currency } from "@/lib/utils";
import type { Investment, InvestmentType } from "@/shared";
import { AppIcon } from "./AppIcon";

interface InvestmentsViewProps {
  investments: Investment[];
  onOpenAddModal: () => void;
  onBuyHolding?: (name: string, assetType: InvestmentType, amount: number) => Promise<void>;
  onDeleteInvestment?: (id: string) => Promise<void>;
  onDiversify?: () => void;
}

const MARKET_WATCHLIST = [
  {
    symbol: "NIFTYBEES",
    name: "Nippon India Nifty 50 BeES",
    assetType: "Stock" as const,
    category: "Index ETF · Large Cap",
    lastPrice: "₹268.40",
    dayChange: "+₹2.85 (+1.07%)",
    benchmark1Y: "+16.4% 1Y",
    avatar: "NB",
  },
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd",
    assetType: "Stock" as const,
    category: "Energy & Digital · Nifty 50",
    lastPrice: "₹1,284.50",
    dayChange: "+₹14.20 (+1.12%)",
    benchmark1Y: "+14.8% 1Y",
    avatar: "RL",
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd",
    assetType: "Stock" as const,
    category: "Private Banking · Nifty 50",
    lastPrice: "₹1,742.15",
    dayChange: "+₹9.40 (+0.54%)",
    benchmark1Y: "+11.2% 1Y",
    avatar: "HD",
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    assetType: "Stock" as const,
    category: "IT Services · Large Cap",
    lastPrice: "₹4,118.00",
    dayChange: "-₹18.50 (-0.45%)",
    benchmark1Y: "+13.5% 1Y",
    avatar: "TC",
  },
  {
    symbol: "GOLDBEES",
    name: "Nippon India Gold BeES ETF",
    assetType: "Gold" as const,
    category: "Bullion ETF · Inflation Hedge",
    lastPrice: "₹61.90",
    dayChange: "+₹0.48 (+0.78%)",
    benchmark1Y: "+22.6% 1Y",
    avatar: "GB",
  },
];

const ALLOCATION_COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#a78bfa", "#f87171"];

export default function InvestmentsView({
  investments,
  onOpenAddModal,
  onBuyHolding,
  onDeleteInvestment,
  onDiversify,
}: InvestmentsViewProps) {
  const investedVal = investments.reduce((acc, i) => acc + i.investedAmount, 0);
  const currentVal = investments.reduce((acc, i) => acc + i.currentValue, 0);
  const profitVal = currentVal - investedVal;
  const growthPct = investedVal > 0 ? (profitVal / investedVal) * 100 : 0;

  const [buyModal, setBuyModal] = useState<{ name: string; assetType: InvestmentType } | null>(null);
  const [buyAmount, setBuyAmount] = useState("10000");
  const [buying, setBuying] = useState(false);

  const allocationSegments = useMemo(() => {
    const byType = investments.reduce<Record<string, number>>((acc, item) => {
      acc[item.assetType] = (acc[item.assetType] || 0) + item.currentValue;
      return acc;
    }, {});
    const total = Object.values(byType).reduce((s, v) => s + v, 0);
    let offset = 0;
    return Object.entries(byType)
      .sort((a, b) => b[1] - a[1])
      .map(([type, value], idx) => {
        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
        const dashOffset = -offset;
        offset += pct;
        return {
          type,
          value,
          pct,
          dashOffset,
          color: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length]!,
        };
      });
  }, [investments]);

  const topHolding = [...investments].sort((a, b) => b.currentValue - a.currentValue)[0];
  const topWeightPct =
    topHolding && currentVal > 0 ? Math.round((topHolding.currentValue / currentVal) * 100) : 0;

  const handleConfirmBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyModal || !onBuyHolding) return;
    const amount = Number(buyAmount);
    if (Number.isNaN(amount) || amount <= 0) return;
    setBuying(true);
    try {
      await onBuyHolding(buyModal.name, buyModal.assetType, amount);
      setBuyModal(null);
    } finally {
      setBuying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Investments</h2>
          <p className="text-[#8a9790] text-sm mt-1">
            Live holdings valuation, asset-class allocation, and equity ETF order execution.
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold flex items-center gap-1.5 transition-colors text-xs self-start md:self-auto"
        >
          <AppIcon name="add" className="w-4 h-4" />
          <span>New SIP / Asset</span>
        </button>
      </div>

      {/* Top Portfolio Overview + Real Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-[#8a9790] text-xs font-medium mb-1">Total Portfolio Valuation</p>
              <div className="flex items-baseline gap-3">
                <h3 className="font-heading text-3xl font-semibold text-white tabular-nums">{currency(currentVal)}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 tabular-nums ${
                    profitVal >= 0 ? "text-emerald-400 bg-emerald-500/10" : "text-red-400 bg-red-500/10"
                  }`}
                >
                  <AppIcon name={profitVal >= 0 ? "arrow_upward" : "arrow_downward"} className="w-3.5 h-3.5" />
                  {profitVal >= 0 ? "+" : ""}
                  {growthPct.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="p-2.5 bg-white/[0.04] border border-white/[0.06] rounded-lg text-emerald-400">
              <AppIcon name="account_balance" className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/[0.06] text-xs tabular-nums">
            <div>
              <p className="text-[#7f8c85] text-[11px] mb-1">Cost Basis</p>
              <p className="font-semibold text-sm text-white">{currency(investedVal)}</p>
            </div>
            <div>
              <p className="text-[#7f8c85] text-[11px] mb-1">Current Value</p>
              <p className="font-semibold text-sm text-emerald-400">{currency(currentVal)}</p>
            </div>
            <div>
              <p className="text-[#7f8c85] text-[11px] mb-1">Net P&amp;L</p>
              <p className={`font-semibold text-sm ${profitVal >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {profitVal >= 0 ? "+" : ""}
                {currency(profitVal)}
              </p>
            </div>
          </div>

          {/* Trend Sparkline */}
          <div className="mt-6 h-24 w-full">
            <svg className="w-full h-full" viewBox="0 0 1000 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="invSparkGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,78 C150,82 260,55 400,62 C550,70 700,32 850,38 C920,40 970,22 1000,18 L1000,100 L0,100 Z"
                fill="url(#invSparkGrad)"
              />
              <path
                d="M0,78 C150,82 260,55 400,62 C550,70 700,32 850,38 C920,40 970,22 1000,18"
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>

        {/* Dynamic Allocation Card */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-semibold text-white">Asset Allocation</h4>
            <span className="text-[11px] text-[#75827b]">{investments.length} holdings</span>
          </div>

          {allocationSegments.length > 0 ? (
            <>
              <div className="relative w-36 h-36 mx-auto my-2">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" fill="none" r="15.915" stroke="rgba(255,255,255,0.06)" strokeWidth="3.2" />
                  {allocationSegments.map((seg) => (
                    <circle
                      key={seg.type}
                      cx="18"
                      cy="18"
                      fill="none"
                      r="15.915"
                      stroke={seg.color}
                      strokeDasharray={`${seg.pct}, 100`}
                      strokeDashoffset={seg.dashOffset}
                      strokeWidth="3.2"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-[#75827b] uppercase">Assets</span>
                  <span className="text-white font-semibold text-sm tabular-nums">{allocationSegments.length} Classes</span>
                </div>
              </div>

              <div className="space-y-2 mt-4 text-xs">
                {allocationSegments.map((seg) => (
                  <div key={seg.type} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#cfd8d3]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} />
                      {seg.type}
                    </span>
                    <span className="font-semibold text-white tabular-nums">{seg.pct}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-[#8a9790] my-auto text-center">Add an investment holding to visualize your allocation split.</p>
          )}
        </div>
      </div>

      {/* Active Investment Holdings + Real Concentration Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-base font-semibold text-white">Your Holdings</h4>
            <span className="text-xs text-[#75827b]">{investments.length} active positions</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[#7f8c85] border-b border-white/[0.07] text-[11px] uppercase tracking-wider">
                  <th className="pb-3">Asset</th>
                  <th className="pb-3 text-right">Invested</th>
                  <th className="pb-3 text-right">Current Value</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3 text-right">Return</th>
                  {onDeleteInvestment && <th className="pb-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
                {investments.map((item) => {
                  const gain = item.currentValue - item.investedAmount;
                  const ratio = item.investedAmount > 0 ? (gain / item.investedAmount) * 100 : 0;
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                            <AppIcon name="analytics" className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-white">{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 text-right text-[#94a19a]">{currency(item.investedAmount)}</td>
                      <td className="py-3.5 text-right font-semibold text-white">{currency(item.currentValue)}</td>
                      <td className="py-3.5">
                        <span className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-[#cfd8d3]">
                          {item.assetType}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <span className={`font-semibold ${gain >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {gain >= 0 ? "+" : ""}
                          {ratio.toFixed(1)}%
                        </span>
                      </td>
                      {onDeleteInvestment && (
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => onDeleteInvestment(item.id)}
                            title="Delete Asset"
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#7f8c85] hover:text-red-400 transition-colors"
                          >
                            <AppIcon name="delete" className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {investments.length === 0 && (
                  <tr>
                    <td colSpan={onDeleteInvestment ? 6 : 5} className="py-8 text-center text-[#8a9790]">
                      No holdings added yet. Click &quot;New SIP / Asset&quot; to begin tracking.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Portfolio Concentration & Guidance */}
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-white text-sm">Portfolio Check</h4>
            </div>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06]">
                <p className="font-medium text-white mb-1">Largest Position</p>
                <p className="text-[#8a9790] tabular-nums">
                  {topHolding
                    ? `${topHolding.name} accounts for ${topWeightPct}% of invested capital (${currency(topHolding.currentValue)}).`
                    : "Add positions to monitor single-asset concentration."}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06]">
                <p className="font-medium text-white mb-1">Return Efficiency</p>
                <p className="text-[#8a9790] tabular-nums">
                  Overall unrealized gain is {profitVal >= 0 ? "+" : ""}
                  {growthPct.toFixed(1)}% ({currency(profitVal)}).
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onDiversify ?? onOpenAddModal}
            className="w-full py-2.5 rounded-lg border border-white/[0.1] text-white font-medium text-xs hover:bg-white/[0.05] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Rebalance &amp; Diversify</span>
            <AppIcon name="arrow_forward" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* NSE Watchlist Quick Buy */}
      <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
        <h4 className="text-base font-semibold mb-4 text-white">Market Watchlist (NSE)</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#7f8c85] border-b border-white/[0.07] text-[11px] uppercase tracking-wider">
                <th className="pb-3">Instrument</th>
                <th className="pb-3 text-right">Last Price</th>
                <th className="pb-3 text-right">1D Change</th>
                <th className="pb-3 text-right">1Y Benchmark</th>
                <th className="pb-3 text-right">Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
              {MARKET_WATCHLIST.map((item) => (
                <tr key={item.symbol} className="hover:bg-white/[0.02]">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0b100e] border border-white/[0.08] flex items-center justify-center font-semibold text-white text-[11px]">
                        {item.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-white">{item.name}</p>
                        <p className="text-[11px] text-[#75827b]">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 text-right font-semibold text-white">{item.lastPrice}</td>
                  <td className={`py-3.5 text-right font-medium ${item.dayChange.startsWith("-") ? "text-red-400" : "text-emerald-400"}`}>
                    {item.dayChange}
                  </td>
                  <td className="py-3.5 text-right text-[#cfd8d3]">{item.benchmark1Y}</td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => {
                        setBuyAmount("10000");
                        setBuyModal({ name: item.name, assetType: item.assetType });
                      }}
                      className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-emerald-500 hover:text-[#052e1e] transition-colors"
                    >
                      Buy More
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {buyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#101613] border border-white/[0.1] w-full max-w-sm p-6 rounded-xl relative space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-base text-white">Invest in {buyModal.name}</h4>
              <button onClick={() => setBuyModal(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmBuy} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#aeb9b3] font-medium">Investment Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={buyAmount}
                  onChange={(e) => setBuyAmount(e.target.value)}
                  className="w-full input-glass rounded-lg px-3.5 py-2.5 text-white text-sm outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setBuyModal(null)} className="flex-1 py-2.5 bg-white/[0.05] rounded-lg font-medium text-white">
                  Cancel
                </button>
                <button type="submit" disabled={buying} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 rounded-lg font-semibold text-[#052e1e] disabled:opacity-50">
                  {buying ? "Placing Order..." : "Confirm Buy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
