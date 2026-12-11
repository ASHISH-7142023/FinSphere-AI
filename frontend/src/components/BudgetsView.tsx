"use client";

import React, { useMemo, useState } from "react";
import { currency } from "@/lib/utils";
import type { Budget, Expense } from "@/shared";
import { AppIcon } from "./AppIcon";

interface BudgetsViewProps {
  budgets: Budget[];
  expenses: Expense[];
  alerts: Array<{ category: string; overBy: number }>;
  onOpenAddModal: () => void;
  onApplyOptimization: () => void;
  onDeleteBudget?: (id: string) => Promise<void>;
  onViewAllAlerts?: () => void;
}

export default function BudgetsView({
  budgets,
  expenses,
  alerts,
  onOpenAddModal,
  onApplyOptimization,
  onDeleteBudget,
  onViewAllAlerts,
}: BudgetsViewProps) {
  const [autoAdjust, setAutoAdjust] = useState(true);
  const [dismissedInsight, setDismissedInsight] = useState(false);

  const metrics = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dayOfMonth = Math.max(1, now.getDate());
    const daysLeft = Math.max(1, daysInMonth - dayOfMonth);

    const categorySpent = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    let spendW1 = 0;
    let spendW2 = 0;
    let spendW3 = 0;
    let spendW4 = 0;
    expenses.forEach((e) => {
      const d = new Date(e.date).getDate();
      if (Number.isNaN(d)) return;
      if (d <= 7) spendW1 += e.amount;
      else if (d <= 14) spendW2 += e.amount;
      else if (d <= 21) spendW3 += e.amount;
      else spendW4 += e.amount;
    });

    const totalW1 = spendW1;
    const totalW2 = totalW1 + spendW2;
    const totalW3 = totalW2 + spendW3;
    const totalW4 = totalW3 + spendW4;

    const totalBudgetLimit = budgets.reduce((sum, b) => sum + (b.limitAmount || 0), 0);
    const totalBudgetedSpent = budgets.reduce((sum, b) => sum + (categorySpent[b.category] || 0), 0);
    const overallRemaining = Math.max(0, totalBudgetLimit - totalBudgetedSpent);
    const dailySafeSpend = totalBudgetLimit > 0 ? Math.round(overallRemaining / daysLeft) : 0;
    const projectedMonthEnd = Math.round((totalBudgetedSpent / dayOfMonth) * daysInMonth);
    const utilizationPct = totalBudgetLimit > 0 ? Math.round((totalBudgetedSpent / totalBudgetLimit) * 100) : 0;

    const topBudget = [...budgets]
      .map((b) => ({
        ...b,
        spent: categorySpent[b.category] || 0,
        pct: b.limitAmount > 0 ? Math.round(((categorySpent[b.category] || 0) / b.limitAmount) * 100) : 0,
      }))
      .sort((a, b) => b.pct - a.pct)[0];

    return {
      categorySpent,
      totalW1,
      totalW2,
      totalW3,
      totalW4,
      totalBudgetLimit,
      totalBudgetedSpent,
      overallRemaining,
      dailySafeSpend,
      projectedMonthEnd,
      utilizationPct,
      daysLeft,
      daysInMonth,
      topBudget,
    };
  }, [budgets, expenses]);

  const effectiveCeiling = Math.max(metrics.totalBudgetLimit, metrics.totalW4, 25000);
  const step = Math.max(5000, Math.ceil(effectiveCeiling / 3 / 5000) * 5000);
  const maxVal = step * 3;
  const ticks = [step * 3, step * 2, step, 0];
  const getY = (v: number) => 180 - (Math.min(v, maxVal) / maxVal) * 155;

  const x0 = 56, y0 = getY(0);
  const x1 = 232, y1 = getY(metrics.totalW1);
  const x2 = 408, y2 = getY(metrics.totalW2);
  const x3 = 584, y3 = getY(metrics.totalW3);
  const x4 = 760, y4 = getY(metrics.totalW4);

  const actualPath = `M${x0},${y0} L${x1},${y1} L${x2},${y2} L${x3},${y3} L${x4},${y4}`;
  const actualArea = `${actualPath} V180 H${x0} Z`;
  const limitBase = metrics.totalBudgetLimit || effectiveCeiling;
  const plannedPath = `M${x0},${getY(0)} L${x1},${getY(limitBase * 0.25)} L${x2},${getY(limitBase * 0.5)} L${x3},${getY(limitBase * 0.75)} L${x4},${getY(limitBase)}`;

  const formatCompact = (v: number) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Budget Planner</h2>
          <p className="text-[#8a9790] text-sm mt-1">
            Category limits, daily safe-spend pacing, and month-end variance forecasts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 bg-[#101613] px-3.5 py-2 rounded-lg border border-white/[0.07]">
            <span className="text-xs text-[#94a19a] font-medium">Auto-Pacing</span>
            <button
              aria-pressed={autoAdjust}
              onClick={() => setAutoAdjust(!autoAdjust)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                autoAdjust ? "bg-emerald-500" : "bg-white/15"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#090d0b] transition-transform ${
                  autoAdjust ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold flex items-center gap-1.5 transition-colors text-xs"
          >
            <AppIcon name="add" className="w-4 h-4" />
            <span>New Budget</span>
          </button>
        </div>
      </div>

      {/* Data-Driven Insight Banner */}
      {!dismissedInsight && (alerts.length > 0 || metrics.topBudget) && (
        <div className="bg-[#101613] border border-white/[0.07] border-l-4 border-l-emerald-500 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-400 shrink-0">
            <AppIcon name="smart_toy" className="w-5 h-5" />
          </div>
          <div className="flex-1 text-xs leading-relaxed">
            <h3 className="font-semibold text-white text-sm mb-0.5">
              {alerts.length > 0 ? `${alerts[0]!.category} Limit Alert` : "Pacing Insight"}
            </h3>
            <p className="text-[#94a19a]">
              {alerts.length > 0
                ? `${alerts[0]!.category} spending exceeded its cap by ${currency(alerts[0]!.overBy)}. Daily safe spend across remaining categories is ${currency(metrics.dailySafeSpend)}/day.`
                : metrics.topBudget
                ? `${metrics.topBudget.category} is at ${metrics.topBudget.pct}% utilization (${currency(metrics.topBudget.spent)} of ${currency(metrics.topBudget.limitAmount)}). You have ${currency(metrics.dailySafeSpend)}/day remaining across ${metrics.daysLeft} days left this month.`
                : ""}
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <button
              onClick={() => setDismissedInsight(true)}
              className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] text-[#cfd8d3] text-xs font-medium hover:bg-white/[0.08] transition-colors"
            >
              Dismiss
            </button>
            <button
              onClick={onApplyOptimization}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold text-xs hover:bg-emerald-500/25 transition-colors"
            >
              Auto-Rebalance Limits
            </button>
          </div>
        </div>
      )}

      {/* 3-Column KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <p className="text-xs text-[#8a9790]">Total Allocated Cap</p>
          <p className="text-2xl font-semibold text-white tabular-nums mt-2">{currency(metrics.totalBudgetLimit)}</p>
          <p className="text-xs text-[#75827b] mt-2 tabular-nums">
            {currency(metrics.totalBudgetedSpent)} utilized ({metrics.utilizationPct}%)
          </p>
        </div>
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <p className="text-xs text-[#8a9790]">Daily Safe Spend</p>
          <p className="text-2xl font-semibold text-emerald-400 tabular-nums mt-2">{currency(metrics.dailySafeSpend)}/day</p>
          <p className="text-xs text-[#75827b] mt-2 tabular-nums">
            {currency(metrics.overallRemaining)} remaining over {metrics.daysLeft} days
          </p>
        </div>
        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <p className="text-xs text-[#8a9790]">Projected Month-End</p>
          <p className={`text-2xl font-semibold tabular-nums mt-2 ${metrics.projectedMonthEnd > metrics.totalBudgetLimit && metrics.totalBudgetLimit > 0 ? "text-amber-400" : "text-white"}`}>
            {currency(metrics.projectedMonthEnd)}
          </p>
          <p className="text-xs text-[#75827b] mt-2">
            Based on {metrics.daysInMonth - metrics.daysLeft}-day run rate
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {/* Cumulative Spend Trajectory Chart */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-base font-semibold text-white">Cumulative Spend Velocity</h4>
                <p className="text-xs text-[#8a9790]">Actual recorded spend vs linear monthly budget pace</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#94a19a]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>Actual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>Target Pace
                </span>
              </div>
            </div>

            <div className="h-56 relative w-full">
              <svg className="w-full h-48" viewBox="0 0 800 195" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="budgetAreaGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {ticks.map((tick) => {
                  const ty = getY(tick);
                  return (
                    <g key={tick}>
                      <line x1={x0} y1={ty} x2={x4} y2={ty} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                      <text x={x0 - 8} y={ty + 4} textAnchor="end" fill="#75827b" fontSize="11">
                        {formatCompact(tick)}
                      </text>
                    </g>
                  );
                })}
                <path d={plannedPath} fill="none" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" strokeWidth="1.8" />
                <path d={actualArea} fill="url(#budgetAreaGrad)" />
                <path d={actualPath} fill="none" stroke="#10b981" strokeLinecap="round" strokeWidth="2.5" />
                <circle cx={x4} cy={y4} fill="#10b981" r="4" />
              </svg>
              <div className="flex justify-between text-[11px] text-[#7f8c85] pl-12 pr-2">
                <span>Day 1</span>
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Month End</span>
              </div>
            </div>
          </div>

          {/* Active Category Budgets */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
            <h3 className="text-base font-semibold mb-4 text-white">Active Category Limits</h3>

            {alerts.length > 0 && (
              <div className="mb-4 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-400 font-medium">
                {alerts.map((item) => `${item.category} limit exceeded by ${currency(item.overBy)}`).join(" · ")}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {budgets.map((b) => {
                const spent = metrics.categorySpent[b.category] || 0;
                const pct = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
                const barWidth = Math.min(100, pct);
                const isOver = spent > b.limitAmount;
                const catDailyLeft = Math.max(0, Math.round((b.limitAmount - spent) / metrics.daysLeft));
                const iconName =
                  b.category === "Food"
                    ? "restaurant"
                    : b.category === "Travel"
                    ? "flight"
                    : b.category === "Shopping"
                    ? "shopping_bag"
                    : "receipt_long";

                return (
                  <div key={b.id} className="bg-[#0b100e] rounded-xl p-4 border border-white/[0.06] hover:border-white/[0.14] transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-emerald-400">
                          <AppIcon name={iconName} className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="text-sm font-semibold text-white">{b.category}</h5>
                          <p className="text-[11px] text-[#75827b]">{b.month}</p>
                        </div>
                      </div>
                      {onDeleteBudget && (
                        <button
                          onClick={() => onDeleteBudget(b.id)}
                          title="Delete Budget"
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#7f8c85] hover:text-red-400 transition-colors"
                        >
                          <AppIcon name="delete" className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex justify-between items-baseline mb-2 text-xs tabular-nums">
                      <span className="text-[#8a9790]">
                        Spent <strong className="text-white">{currency(spent)}</strong>
                      </span>
                      <span className="text-[#8a9790]">Cap {currency(b.limitAmount)}</span>
                    </div>

                    <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full transition-all ${isOver ? "bg-red-400" : pct > 80 ? "bg-amber-400" : "bg-emerald-500"}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span className={isOver ? "text-red-400 font-medium" : "text-[#7f8c85]"}>
                        {isOver ? `Over by ${currency(spent - b.limitAmount)}` : `${pct}% used`}
                      </span>
                      <span className="text-[#7f8c85]">
                        {isOver ? "Cap reached" : `${currency(catDailyLeft)}/day safe`}
                      </span>
                    </div>
                  </div>
                );
              })}

              {budgets.length === 0 && (
                <div className="col-span-2 py-8 text-center text-[#8a9790] text-xs bg-[#0b100e] rounded-xl border border-white/[0.06]">
                  No category budgets set. Click &quot;New Budget&quot; to create your first spending limit.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Breakdown & Alerts */}
        <div className="space-y-5">
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <AppIcon name="account_balance" className="w-4 h-4 text-emerald-400" />
              <h4 className="text-base font-semibold text-white">Category Share</h4>
            </div>

            <div className="space-y-3.5 text-xs">
              {Object.entries(metrics.categorySpent)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([cat, amt]) => {
                  const total = Object.values(metrics.categorySpent).reduce((s, v) => s + v, 0) || 1;
                  const share = Math.round((amt / total) * 100);
                  return (
                    <div key={cat}>
                      <div className="flex justify-between mb-1.5 tabular-nums">
                        <span className="text-[#cfd8d3] font-medium">{cat}</span>
                        <span className="text-[#8a9790]">
                          {currency(amt)} · {share}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${share}%` }} />
                      </div>
                    </div>
                  );
                })}
              {Object.keys(metrics.categorySpent).length === 0 && (
                <p className="text-[#7f8c85]">Log expenses to inspect category proportions.</p>
              )}
            </div>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-semibold text-white">Active Thresholds</h4>
              {onViewAllAlerts && (
                <button onClick={onViewAllAlerts} className="text-xs text-emerald-400 hover:underline font-medium">
                  Ledger →
                </button>
              )}
            </div>
            <div className="space-y-2.5 text-xs">
              {alerts.length > 0 ? (
                alerts.map((a) => (
                  <div key={a.category} className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="font-semibold text-red-400">{a.category} Exceeded</p>
                    <p className="text-[#cfd8d3] mt-0.5 tabular-nums">Overspent by {currency(a.overBy)}</p>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] text-[#8a9790]">
                  All configured category limits are currently within target pacing.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
