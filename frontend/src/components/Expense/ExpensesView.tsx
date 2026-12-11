"use client";

import React, { useMemo, useState } from "react";
import { currency } from "@/lib/utils";
import type { Expense, DashboardSummary } from "@/shared";
import PersonalExpenseLedger from "./PersonalExpenseLedger";
import { AppIcon } from "../AppIcon";

interface ExpensesViewProps {
  expenses: Expense[];
  summary: DashboardSummary | null;
  onOpenAddModal: () => void;
  onDeleteExpense: (id: string) => Promise<void>;
  onAddExpense?: (amount: number, category: string, description: string) => Promise<void>;
  onViewReports?: () => void;
  monthlySalary: number;
}

export default function ExpensesView({
  expenses,
  summary,
  onOpenAddModal,
  onDeleteExpense,
  onAddExpense,
  onViewReports,
  monthlySalary,
}: ExpensesViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"analysis" | "ledger">("analysis");
  const [search, setSearch] = useState("");
  const [cycleTab, setCycleTab] = useState<"month" | "quarter" | "year">("month");
  const [subToast, setSubToast] = useState("");

  const now = new Date();
  const cycleExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    if (Number.isNaN(d.getTime())) return true;
    if (cycleTab === "month") {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }
    if (cycleTab === "quarter") {
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 90;
    }
    return d.getFullYear() === now.getFullYear();
  });

  const activeExpenses = cycleExpenses.length > 0 ? cycleExpenses : expenses;

  const stats = useMemo(() => {
    const categorySum = activeExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    const totalOutflow = activeExpenses.reduce((s, e) => s + e.amount, 0);
    const avgTxn = activeExpenses.length > 0 ? Math.round(totalOutflow / activeExpenses.length) : 0;
    const topCategory = Object.entries(categorySum).sort((a, b) => b[1] - a[1])[0];
    const incomeRatioPct = monthlySalary > 0 ? Math.round((totalOutflow / monthlySalary) * 100) : 0;

    return {
      categorySum,
      totalOutflow,
      avgTxn,
      topCategory,
      incomeRatioPct,
      foodSum: categorySum["Food"] || 0,
      travelSum: categorySum["Travel"] || 0,
      shoppingSum: categorySum["Shopping"] || 0,
      billsSum: categorySum["Bills"] || 0,
    };
  }, [activeExpenses, monthlySalary]);

  const filtered = activeExpenses
    .filter((e) => e.description.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.id.localeCompare(a.id);
    });

  return (
    <div className="space-y-6">
      {/* Sub Tab Switcher */}
      <div className="flex border-b border-white/[0.06] pb-3 justify-between items-center flex-wrap gap-4">
        <div className="flex gap-1 bg-[#101613] p-1 rounded-lg border border-white/[0.07]">
          <button
            onClick={() => setActiveSubTab("analysis")}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              activeSubTab === "analysis" ? "bg-emerald-500 text-[#052e1e] font-semibold" : "text-[#8a9790] hover:text-white"
            }`}
          >
            <AppIcon name="analytics" className="w-3.5 h-3.5" />
            <span>Expense Analysis</span>
          </button>
          <button
            onClick={() => setActiveSubTab("ledger")}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              activeSubTab === "ledger" ? "bg-emerald-500 text-[#052e1e] font-semibold" : "text-[#8a9790] hover:text-white"
            }`}
          >
            <AppIcon name="receipt_long" className="w-3.5 h-3.5" />
            <span>Personal Expense Ledger</span>
          </button>
        </div>
      </div>

      {activeSubTab === "ledger" ? (
        <PersonalExpenseLedger
          expenses={expenses}
          onOpenAddModal={onOpenAddModal}
          onDeleteExpense={onDeleteExpense}
          onViewReports={onViewReports ?? (() => setActiveSubTab("analysis"))}
          monthlySalary={monthlySalary}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="font-heading text-2xl md:text-3xl font-semibold text-white tracking-tight">Expense Analysis</h2>
              <p className="text-[#8a9790] text-sm mt-1">Cash inflow allocation, category weights, and transaction history.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="bg-[#101613] p-1 rounded-lg flex items-center border border-white/[0.07]">
                {(["month", "quarter", "year"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setCycleTab(tab)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                      cycleTab === tab ? "bg-white/[0.1] text-white" : "text-[#8a9790] hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                onClick={onOpenAddModal}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold flex items-center gap-1.5 transition-colors text-xs"
              >
                <AppIcon name="add" className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-5">
            {/* Cash Flow Allocation */}
            <div className="col-span-12 lg:col-span-8 bg-[#101613] border border-white/[0.07] rounded-xl p-5">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <AppIcon name="trending_up" className="w-4 h-4 text-emerald-400" />
                  Cash Flow Distribution
                </h3>
                <span className="text-xs text-[#8a9790] tabular-nums">
                  {stats.incomeRatioPct}% of monthly income spent
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5 space-y-3">
                  <div className="bg-[#0b100e] border border-white/[0.06] border-l-4 border-l-emerald-500 p-4 rounded-lg">
                    <p className="text-[11px] text-[#8a9790]">Monthly Income</p>
                    <p className="text-lg font-semibold text-white tabular-nums mt-0.5">
                      {currency(summary?.totalIncome ?? monthlySalary)}
                    </p>
                  </div>
                  <div className="bg-[#0b100e] border border-white/[0.06] border-l-4 border-l-sky-400 p-4 rounded-lg">
                    <p className="text-[11px] text-[#8a9790]">Portfolio Assets</p>
                    <p className="text-lg font-semibold text-white tabular-nums mt-0.5">
                      {currency(summary?.portfolioValue ?? 0)}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2 hidden md:flex items-center justify-center">
                  <AppIcon name="arrow_forward" className="w-5 h-5 text-[#75827b]" />
                </div>

                <div className="md:col-span-5 space-y-2.5">
                  {[
                    { label: "Bills & Utility", amount: stats.billsSum, color: "border-r-emerald-500" },
                    { label: "Food & Dining", amount: stats.foodSum, color: "border-r-amber-400" },
                    { label: "Travel", amount: stats.travelSum, color: "border-r-sky-400" },
                    { label: "Shopping", amount: stats.shoppingSum, color: "border-r-purple-400" },
                  ].map((node) => (
                    <div key={node.label} className={`bg-[#0b100e] border border-white/[0.06] border-r-4 ${node.color} px-3.5 py-2.5 rounded-lg flex items-center justify-between`}>
                      <span className="text-xs text-[#94a19a]">{node.label}</span>
                      <span className="text-xs font-semibold text-white tabular-nums">{currency(node.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Spend Telemetry */}
            <div className="col-span-12 lg:col-span-4 bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center gap-2">
                <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
                <h3 className="text-base font-semibold text-white">Cycle Telemetry</h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
                  <p className="text-[#8a9790]">Highest Spend Driver</p>
                  <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                    {stats.topCategory ? `${stats.topCategory[0]} (${currency(stats.topCategory[1])})` : "No entries yet"}
                  </p>
                </div>
                <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
                  <p className="text-[#8a9790]">Average Ticket Size</p>
                  <p className="text-sm font-semibold text-emerald-400 mt-0.5 tabular-nums">
                    {currency(stats.avgTxn)} across {activeExpenses.length} entries
                  </p>
                </div>
              </div>
            </div>

            {/* Recurring Quick Log */}
            <div className="col-span-12 bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-semibold text-white">Quick Recurring Expense Templates</h3>
                  <p className="text-xs text-[#8a9790]">One-click logging for fixed monthly bills and subscriptions</p>
                </div>
                <button
                  onClick={() => setActiveSubTab("ledger")}
                  className="bg-white/[0.05] px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/[0.09] transition-colors text-white"
                >
                  Open Ledger
                </button>
              </div>

              {subToast && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
                  {subToast}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  { tag: "S", name: "OTT / Streaming Bundle", cat: "Entertainment", amt: 649 },
                  { tag: "F", name: "Fiber Broadband", cat: "Bills", amt: 1199 },
                  { tag: "C", name: "Cloud Storage Plan", cat: "Bills", amt: 210 },
                ].map((tpl) => (
                  <button
                    key={tpl.name}
                    onClick={async () => {
                      if (onAddExpense) {
                        await onAddExpense(tpl.amt, tpl.cat, tpl.name);
                        setSubToast(`Logged ${tpl.name} (${currency(tpl.amt)}).`);
                        setTimeout(() => setSubToast(""), 3000);
                      }
                    }}
                    className="flex items-center gap-3 p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06] hover:border-white/[0.14] transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center font-semibold text-xs text-emerald-400">
                      {tpl.tag}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between font-semibold text-white">
                        <span>{tpl.name}</span>
                        <span className="tabular-nums">{currency(tpl.amt)}</span>
                      </div>
                      <p className="text-[#75827b] text-[11px] mt-0.5">Click to record renewal</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Transaction History Table */}
            <div className="col-span-12 bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h3 className="text-base font-semibold text-white">Transaction History</h3>
                <div className="relative w-full md:max-w-xs">
                  <AppIcon name="search" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#75827b]" />
                  <input
                    type="text"
                    placeholder="Filter by description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg py-1.5 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead className="border-b border-white/[0.07] text-[#7f8c85] uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="pb-3">Description</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 font-medium text-white">{item.description}</td>
                        <td className="py-3 text-[#94a19a]">{item.category}</td>
                        <td className="py-3 text-[#8a9790] tabular-nums">{item.date}</td>
                        <td className="py-3 text-right font-semibold text-white tabular-nums">{currency(item.amount)}</td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[#7f8c85]">
                          No matching transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
