"use client";

import React, { useState } from "react";
import { currency } from "@/lib/utils";
import type { Expense } from "@/shared";
import { EXPENSE_CATEGORIES } from "@/shared";
import { AppIcon } from "../AppIcon";

interface PersonalExpenseLedgerProps {
  expenses: Expense[];
  onOpenAddModal: () => void;
  onDeleteExpense: (id: string) => Promise<void>;
  onViewReports?: () => void;
  monthlySalary: number;
}

const getCategoryConfig = (category: string) => {
  switch (category) {
    case "Food":
      return { icon: "restaurant", color: "text-emerald-400", bg: "bg-emerald-500/10", channel: "UPI / Dining" };
    case "Travel":
      return { icon: "flight", color: "text-sky-400", bg: "bg-sky-500/10", channel: "Card / Booking" };
    case "Shopping":
      return { icon: "shopping_bag", color: "text-purple-400", bg: "bg-purple-500/10", channel: "Card / Retail" };
    case "Bills":
      return { icon: "bolt", color: "text-amber-400", bg: "bg-amber-500/10", channel: "BBPS Auto-Pay" };
    case "Entertainment":
      return { icon: "tv", color: "text-pink-400", bg: "bg-pink-500/10", channel: "UPI AutoPay" };
    case "Education":
      return { icon: "receipt_long", color: "text-orange-400", bg: "bg-orange-500/10", channel: "NetBanking" };
    case "Health":
      return { icon: "medical_services", color: "text-red-400", bg: "bg-red-500/10", channel: "UPI / Pharmacy" };
    default:
      return { icon: "payments", color: "text-emerald-400", bg: "bg-emerald-500/10", channel: "UPI QR" };
  }
};

export default function PersonalExpenseLedger({
  expenses,
  onOpenAddModal,
  onDeleteExpense,
  onViewReports,
  monthlySalary,
}: PersonalExpenseLedgerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [deletingIds, setDeletingIds] = useState<Record<string, boolean>>({});

  const filteredExpenses = expenses
    .filter((e) => {
      const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "All" || e.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.id.localeCompare(a.id);
    });

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netRemaining = monthlySalary - totalSpent;
  const highestCategory = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1])[0];

  const handleDelete = async (id: string) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await onDeleteExpense(id);
    } finally {
      setDeletingIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleExportCsv = () => {
    const csv = [
      "Date,Description,Category,Amount",
      ...filteredExpenses.map((e) => `${e.date},"${e.description.replace(/"/g, '""')}",${e.category},${e.amount}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finsphere-expense-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div className="flex flex-col justify-center">
          <span className="text-emerald-400 font-medium text-xs">Personal Ledger</span>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-white mt-0.5">Track your wealth flow.</h2>
          <p className="text-[#8a9790] text-xs mt-1">Searchable audit trail across household bills, travel, and retail spend.</p>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[#8a9790] text-xs">Recorded Outflow</span>
            <AppIcon name="arrow_downward" className="w-4 h-4 text-red-400" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-semibold text-white tabular-nums">{currency(totalSpent)}</span>
            <p className="text-[11px] text-[#75827b] mt-1">{expenses.length} posted ledger entries</p>
          </div>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[#8a9790] text-xs">Net Salary Balance</span>
            <AppIcon name="payments" className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <span className={`text-2xl font-semibold tabular-nums ${netRemaining >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {currency(netRemaining)}
            </span>
            <p className="text-[11px] text-[#75827b] mt-1 tabular-nums">Monthly Income: {currency(monthlySalary)}</p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <AppIcon name="search" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#75827b]" />
            <input
              type="text"
              placeholder="Search entries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#101613] border border-white/[0.08] rounded-lg py-2 pl-9 pr-4 text-xs text-white placeholder:text-[#66736c] focus:outline-none focus:border-emerald-500/50 w-full sm:w-60"
            />
          </div>

          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#101613] border border-white/[0.08] rounded-lg py-2 pl-3 pr-8 text-xs text-white focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <AppIcon name="expand_more" className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-[#75827b] pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <AppIcon name="download" className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs"
          >
            <AppIcon name="add_circle" className="w-4 h-4" />
            <span>Add New Entry</span>
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-[#101613] border border-white/[0.07] rounded-xl overflow-hidden" id="ledger-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.07] text-[#7f8c85] text-[11px] uppercase tracking-wider">
                <th className="px-5 py-3.5 w-16 text-center">Type</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5 hidden md:table-cell">Date</th>
                <th className="px-5 py-3.5 hidden md:table-cell">Category</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center w-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]" id="expense-list">
              {filteredExpenses.map((item) => {
                const config = getCategoryConfig(item.category);
                const isDeleting = !!deletingIds[item.id];
                return (
                  <tr key={item.id} className={`hover:bg-white/[0.02] transition-colors group ${isDeleting ? "opacity-30 pointer-events-none" : ""}`}>
                    <td className="px-5 py-3.5 text-center">
                      <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center ${config.color} mx-auto`}>
                        <AppIcon name={config.icon} className="w-4 h-4" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-white">{item.description}</div>
                      <div className="text-[11px] text-[#75827b] md:hidden">{item.date} · {config.channel}</div>
                    </td>
                    <td className="px-5 py-3.5 text-[#8a9790] hidden md:table-cell tabular-nums">{item.date}</td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="text-white font-medium block">{item.category}</span>
                      <span className="text-[11px] text-[#75827b]">{config.channel}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white tabular-nums whitespace-nowrap">
                      -{currency(item.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#7f8c85] hover:text-red-400 transition-colors"
                        title="Remove Entry"
                        disabled={isDeleting}
                      >
                        <AppIcon name="delete" className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-14 px-6 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white/[0.04] flex items-center justify-center border border-white/[0.07]">
                        <AppIcon name="receipt_long" className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="max-w-xs space-y-1 mx-auto">
                        <h3 className="text-sm font-semibold text-white">No ledger entries found</h3>
                        <p className="text-[#8a9790] text-xs">
                          No matching records found for the current filter. Add an expense entry to start tracking.
                        </p>
                      </div>
                      <button
                        onClick={onOpenAddModal}
                        className="px-4 py-2 bg-emerald-500 text-[#052e1e] text-xs font-semibold rounded-lg"
                      >
                        Add First Expense
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ledger Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3 bg-[#101613] border border-white/[0.07] border-l-4 border-l-emerald-500 p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <h4 className="text-sm font-semibold text-white">Ledger Summary</h4>
            <p className="text-[#8a9790] leading-relaxed">
              {highestCategory
                ? `Your largest expense bucket is ${highestCategory[0]} at ${currency(highestCategory[1])} (${Math.round((highestCategory[1] / Math.max(1, totalSpent)) * 100)}% of total outflow).`
                : "Add transactions across categories to inspect outflow attribution."}
            </p>
          </div>
          {onViewReports && (
            <button
              onClick={onViewReports}
              className="px-4 py-2 border border-white/[0.1] text-white hover:bg-white/[0.05] rounded-lg transition-colors text-xs font-medium shrink-0"
            >
              Open Full Report
            </button>
          )}
        </div>

        <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl flex flex-col justify-between">
          <span className="text-xs text-[#8a9790]">Average Ticket</span>
          <p className="text-xl font-semibold text-white tabular-nums mt-2">
            {expenses.length > 0 ? currency(Math.round(totalSpent / expenses.length)) : "₹0"}
          </p>
        </div>
      </div>
    </div>
  );
}
