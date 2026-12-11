"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { currency } from "@/lib/utils";
import type { DashboardSummary } from "@/shared";
import { AppIcon } from "./AppIcon";

interface ReportsViewProps {
  report: {
    totalIncome: number;
    totalExpenses: number;
    categoryAnalysis: Array<{ category: string; amount: number; count: number }>;
  } | null;
  summary: DashboardSummary | null;
}

const SLICE_COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#a78bfa", "#f87171"];

export default function ReportsView({ report, summary }: ReportsViewProps) {
  const [toastMsg, setToastMsg] = useState("");

  const metrics = useMemo(() => {
    const income = report?.totalIncome ?? summary?.totalIncome ?? 0;
    const outflow = report?.totalExpenses ?? summary?.totalExpenses ?? 0;
    const netSavings = Math.max(0, income - outflow);
    const savingsRate = income > 0 ? Math.max(0, Math.round((netSavings / income) * 100)) : 0;

    const cats = [...(report?.categoryAnalysis ?? [])].sort((a, b) => b.amount - a.amount);
    const totalCatSpend = cats.reduce((s, c) => s + c.amount, 0);

    // Build SVG donut segments dynamically from top spending categories
    const circumference = 251.327; // 2 * PI * 40
    let cumulativeOffset = 0;
    const segments = cats.slice(0, 5).map((item, idx) => {
      const ratio = totalCatSpend > 0 ? item.amount / totalCatSpend : 0;
      const arcLength = ratio * circumference;
      const offset = -cumulativeOffset;
      cumulativeOffset += arcLength;
      return {
        category: item.category,
        amount: item.amount,
        sharePct: Math.round(ratio * 100),
        color: SLICE_COLORS[idx % SLICE_COLORS.length]!,
        dashArray: `${arcLength} ${circumference}`,
        dashOffset: offset,
      };
    });

    // Real capital gains & Indian FY tax estimation
    const portfolioVal = summary?.portfolioValue ?? 0;
    const unrealizedGain = summary?.portfolioProfitLoss ?? 0;
    // FY24-25 / FY26 Indian equity LTCG rule: 12.5% above ₹1,25,000 exemption
    const taxableLtcgBase = Math.max(0, unrealizedGain - 125000);
    const estimatedLtcgTax = Math.round(taxableLtcgBase * 0.125);
    // Remaining annual tax-free LTCG harvest room
    const ltcgExemptionUsed = Math.min(125000, Math.max(0, unrealizedGain));
    const ltcgExemptionLeft = Math.max(0, 125000 - ltcgExemptionUsed);

    return {
      income,
      outflow,
      netSavings,
      savingsRate,
      cats,
      totalCatSpend,
      segments,
      portfolioVal,
      unrealizedGain,
      estimatedLtcgTax,
      ltcgExemptionLeft,
    };
  }, [report, summary]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      void navigator.clipboard?.writeText(window.location.href);
      setToastMsg("Report link copied to clipboard.");
      setTimeout(() => setToastMsg(""), 3000);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Monthly Income", String(metrics.income)],
      ["Total Expenses", String(metrics.outflow)],
      ["Net Monthly Surplus", String(metrics.netSavings)],
      ["Savings Rate (%)", String(metrics.savingsRate)],
      ["Portfolio Value", String(metrics.portfolioVal)],
      ["Unrealized Gain", String(metrics.unrealizedGain)],
      [],
      ["Category", "Amount", "Transactions", "Share (%)"],
      ...metrics.cats.map((c) => [
        c.category,
        String(c.amount),
        String(c.count),
        metrics.totalCatSpend > 0 ? String(Math.round((c.amount / metrics.totalCatSpend) * 100)) : "0",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finsphere-financial-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    setToastMsg("Financial report CSV downloaded.");
    setTimeout(() => setToastMsg(""), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Investment Report</h2>
          <p className="text-[#8a9790] text-sm mt-1">
            Cash-flow statement, spending attribution, and Indian capital gains tax summary.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white font-medium text-xs transition-colors"
          >
            <AppIcon name="download" className="w-4 h-4 text-emerald-400" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white font-medium text-xs transition-colors"
          >
            <AppIcon name="receipt_long" className="w-4 h-4" />
            Print PDF
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs transition-colors"
          >
            <AppIcon name="share" className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>

      {/* 3-Column Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#8a9790]">Monthly Inflow</span>
            <AppIcon name="account_balance" className="w-4 h-4 text-[#75827b]" />
          </div>
          <p className="text-2xl font-semibold text-white tabular-nums">{currency(metrics.income)}</p>
          <p className="text-xs text-emerald-400 mt-2 tabular-nums">
            Net surplus {currency(metrics.netSavings)} ({metrics.savingsRate}% savings rate)
          </p>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#8a9790]">Recorded Outflow</span>
            <AppIcon name="show_chart" className="w-4 h-4 text-[#75827b]" />
          </div>
          <p className="text-2xl font-semibold text-white tabular-nums">{currency(metrics.outflow)}</p>
          <p className="text-xs text-[#75827b] mt-2 tabular-nums">
            Across {metrics.cats.reduce((s, c) => s + c.count, 0)} transactions in {metrics.cats.length} categories
          </p>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#8a9790]">Financial Health Grade</span>
            <AppIcon name="verified_user" className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-semibold text-white">
            {summary?.financialHealthGrade ?? "Good"} ({summary?.financialHealthScore ?? 0}/100)
          </p>
          <p className="text-xs text-[#75827b] mt-2 tabular-nums">
            Budget utilization {summary?.budgetUsage ?? 0}%
          </p>
        </div>
      </div>

      {/* Category Donut & Tax Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <section className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="text-base font-semibold text-white">Spending Distribution</h4>
                <p className="text-xs text-[#8a9790]">Live weight per expense category</p>
              </div>
              <span className="text-xs text-[#8a9790] tabular-nums">Total {currency(metrics.totalCatSpend)}</span>
            </div>

            {metrics.segments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="flex justify-center">
                  <div className="w-44 h-44 relative flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" fill="none" r="40" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                      {metrics.segments.map((seg) => (
                        <circle
                          key={seg.category}
                          cx="50"
                          cy="50"
                          fill="none"
                          r="40"
                          stroke={seg.color}
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          strokeWidth="10"
                        />
                      ))}
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-[10px] text-[#75827b] uppercase">Categories</span>
                      <div className="text-lg font-semibold text-white tabular-nums">{metrics.segments.length}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  {metrics.segments.map((seg) => (
                    <div key={seg.category} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0b100e] border border-white/[0.05]">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                        <span className="text-[#cfd8d3] font-medium">{seg.category}</span>
                      </div>
                      <span className="font-semibold text-white tabular-nums">
                        {currency(seg.amount)} ({seg.sharePct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#8a9790] py-6 text-center">No categorized transactions recorded yet.</p>
            )}
          </section>

          <section className="bg-[#101613] border border-white/[0.07] rounded-xl overflow-hidden">
            <div className="p-5 border-b border-white/[0.06]">
              <h4 className="text-base font-semibold text-white">Category Spending Attribution</h4>
            </div>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="border-b border-white/[0.06] text-[11px] text-[#7f8c85] uppercase">
                  <tr>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Share</th>
                    <th className="px-5 py-3 text-right">Entries</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] tabular-nums">
                  {metrics.cats.map((item) => {
                    const share = metrics.totalCatSpend > 0 ? Math.round((item.amount / metrics.totalCatSpend) * 100) : 0;
                    return (
                      <tr key={item.category} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5 font-medium text-white">{item.category}</td>
                        <td className="px-5 py-3.5 text-right text-emerald-400 font-semibold">{currency(item.amount)}</td>
                        <td className="px-5 py-3.5 text-right text-[#cfd8d3]">{share}%</td>
                        <td className="px-5 py-3.5 text-right text-[#8a9790]">{item.count}</td>
                      </tr>
                    );
                  })}
                  {metrics.cats.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-[#7f8c85]">
                        No spending entries recorded for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Live LTCG & Tax Summary */}
        <div className="xl:col-span-4 space-y-5">
          <section className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <AppIcon name="receipt_long" className="w-4 h-4 text-emerald-400" />
              <h4 className="text-base font-semibold text-white">Capital Gains Tax Estimate</h4>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06]">
                <p className="text-[#8a9790]">Portfolio Current Value</p>
                <p className="text-lg font-semibold text-white tabular-nums mt-0.5">{currency(metrics.portfolioVal)}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06]">
                  <p className="text-[#8a9790] text-[11px]">Unrealized P&amp;L</p>
                  <p className={`text-sm font-semibold tabular-nums mt-0.5 ${metrics.unrealizedGain >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {metrics.unrealizedGain >= 0 ? "+" : ""}{currency(metrics.unrealizedGain)}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06]">
                  <p className="text-[#8a9790] text-[11px]">Est. LTCG Tax</p>
                  <p className="text-sm font-semibold text-white tabular-nums mt-0.5">{currency(metrics.estimatedLtcgTax)}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] leading-relaxed text-[#cfd8d3]">
                <strong className="text-emerald-400">Section 112A Exemption:</strong>{" "}
                LTCG up to ₹1,25,000/FY is tax-exempt (12.5% above threshold). Remaining annual exemption room:{" "}
                <span className="text-white font-semibold tabular-nums">{currency(metrics.ltcgExemptionLeft)}</span>.
              </div>
            </div>
          </section>
        </div>
      </div>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 px-4 py-2.5 rounded-xl bg-[#141c18] border border-white/[0.12] text-xs font-medium text-white shadow-2xl flex items-center gap-2 z-[120]"
          >
            <AppIcon name="info" className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
