"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { currency } from "@/lib/utils";
import type { Goal } from "@/shared";
import { AppIcon } from "./AppIcon";

interface GoalsViewProps {
  goals: Goal[];
  onOpenAddModal: () => void;
  onUpdateGoal?: (id: string, data: Omit<Goal, "id" | "userId">) => Promise<void>;
  onDeleteGoal?: (id: string) => Promise<void>;
}

function calculateGoalMetrics(g: Goal) {
  const remaining = Math.max(0, g.targetAmount - g.currentAmount);
  const progressPct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;

  const target = new Date(g.targetDate);
  const now = new Date();
  const monthsRemaining = Number.isNaN(target.getTime())
    ? 12
    : Math.max(1, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()));
  const daysRemaining = Number.isNaN(target.getTime())
    ? 365
    : Math.max(0, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  const requiredMonthlyContribution = Math.ceil(remaining / monthsRemaining);
  return { remaining, progressPct, monthsRemaining, daysRemaining, requiredMonthlyContribution };
}

export default function GoalsView({ goals, onOpenAddModal, onUpdateGoal, onDeleteGoal }: GoalsViewProps) {
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [goalAddAmount, setGoalAddAmount] = useState("5000");
  const [busyGoal, setBusyGoal] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [extraMonthlyBoost, setExtraMonthlyBoost] = useState(2500);

  const summary = useMemo(() => {
    const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const totalRemaining = Math.max(0, totalTarget - totalSaved);
    const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
    const totalMonthlyReq = goals.reduce((acc, g) => acc + calculateGoalMetrics(g).requiredMonthlyContribution, 0);
    return { totalSaved, totalTarget, totalRemaining, overallPct, totalMonthlyReq };
  }, [goals]);

  const primaryGoal = goals[0];
  const primaryStats = primaryGoal ? calculateGoalMetrics(primaryGoal) : null;

  const monthsWithBoost =
    primaryStats && primaryStats.requiredMonthlyContribution + extraMonthlyBoost > 0
      ? Math.ceil(primaryStats.remaining / (primaryStats.requiredMonthlyContribution + extraMonthlyBoost))
      : 0;
  const monthsSaved = primaryStats ? Math.max(0, primaryStats.monthsRemaining - monthsWithBoost) : 0;

  const handleGoalContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal || !onUpdateGoal) return;
    const amt = Number(goalAddAmount);
    if (Number.isNaN(amt) || amt <= 0) return;
    setBusyGoal(true);
    try {
      await onUpdateGoal(selectedGoal.id, {
        title: selectedGoal.title,
        targetAmount: selectedGoal.targetAmount,
        currentAmount: selectedGoal.currentAmount + amt,
        targetDate: selectedGoal.targetDate,
      });
      setToastMsg(`Added ${currency(amt)} toward "${selectedGoal.title}".`);
      setTimeout(() => setToastMsg(""), 3500);
      setSelectedGoal(null);
    } finally {
      setBusyGoal(false);
    }
  };

  const handleGoalDelete = async (goal: Goal) => {
    if (!onDeleteGoal) return;
    setBusyGoal(true);
    try {
      await onDeleteGoal(goal.id);
      setToastMsg(`Deleted goal "${goal.title}".`);
      setTimeout(() => setToastMsg(""), 3500);
      setSelectedGoal(null);
    } finally {
      setBusyGoal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl tracking-tight font-semibold text-white">Savings Goals</h2>
          <p className="text-[#8a9790] text-sm mt-1">
            Track target reserves and calculate exact monthly savings required to hit each deadline.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#101613] border border-white/[0.07] px-4 py-2 rounded-lg">
            <span className="text-[11px] text-[#75827b] block">Total Saved</span>
            <span className="text-sm font-semibold text-emerald-400 tabular-nums">{currency(summary.totalSaved)}</span>
          </div>
          <div className="bg-[#101613] border border-white/[0.07] px-4 py-2 rounded-lg">
            <span className="text-[11px] text-[#75827b] block">Req. Monthly SIP</span>
            <span className="text-sm font-semibold text-white tabular-nums">{currency(summary.totalMonthlyReq)}/mo</span>
          </div>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <AppIcon name="add_circle" className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>
      </header>

      {/* Primary Featured Goal + Boost Calculator */}
      {primaryGoal && primaryStats ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <AppIcon name="target" className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-emerald-400 font-medium">Priority Goal</span>
                  <h3 className="text-lg font-semibold text-white">{primaryGoal.title}</h3>
                </div>
              </div>
              <button
                onClick={() => {
                  setGoalAddAmount("5000");
                  setSelectedGoal(primaryGoal);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-white transition-colors"
              >
                Add Contribution
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-baseline text-xs">
                <span className="text-[#8a9790]">Funding Progress</span>
                <span className="text-emerald-400 font-semibold tabular-nums">{primaryStats.progressPct}% funded</span>
              </div>
              <div className="h-2.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${primaryStats.progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs pt-1 tabular-nums">
                <span className="text-[#cfd8d3] font-medium">{currency(primaryGoal.currentAmount)} saved</span>
                <span className="text-[#8a9790]">Target {currency(primaryGoal.targetAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/[0.06]">
              <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
                <p className="text-[11px] text-[#75827b]">Shortfall</p>
                <p className="text-base font-semibold text-white tabular-nums mt-0.5">{currency(primaryStats.remaining)}</p>
              </div>
              <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
                <p className="text-[11px] text-[#75827b]">Target Date ({primaryStats.monthsRemaining}m)</p>
                <p className="text-base font-semibold text-white tabular-nums mt-0.5">{primaryGoal.targetDate}</p>
              </div>
              <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06]">
                <p className="text-[11px] text-[#75827b]">Monthly Pace Required</p>
                <p className="text-base font-semibold text-emerald-400 tabular-nums mt-0.5">
                  {currency(primaryStats.requiredMonthlyContribution)}/mo
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Goal Accelerator */}
          <div className="lg:col-span-4 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <AppIcon name="bolt" className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-white">Timeline Accelerator</h4>
              </div>
              <p className="text-xs text-[#8a9790]">
                Test how topping up your monthly savings shortens completion for &quot;{primaryGoal.title}&quot;.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#8a9790]">Extra Monthly Top-Up</span>
                <span className="text-white font-semibold tabular-nums">+{currency(extraMonthlyBoost)}/mo</span>
              </div>
              <input
                type="range"
                min={0}
                max={25000}
                step={500}
                value={extraMonthlyBoost}
                onChange={(e) => setExtraMonthlyBoost(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-[#0b100e] border border-white/[0.06] space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Accelerated Completion</span>
                <span className="text-white font-semibold tabular-nums">{monthsWithBoost} months</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a9790]">Time Saved</span>
                <span className="text-emerald-400 font-semibold tabular-nums">
                  {monthsSaved > 0 ? `${monthsSaved} month${monthsSaved > 1 ? "s" : ""} earlier` : "On baseline pace"}
                </span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* All Goals Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {goals.map((g) => {
          const stats = calculateGoalMetrics(g);
          return (
            <div key={g.id} className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="w-9 h-9 bg-emerald-500/10 rounded-lg border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <AppIcon name="savings" className="w-4 h-4" />
                  </div>
                  <button
                    onClick={() => {
                      setGoalAddAmount("5000");
                      setSelectedGoal(g);
                    }}
                    title="Manage Goal"
                    className="p-1.5 hover:bg-white/[0.05] rounded-lg text-[#7f8c85] hover:text-white transition-colors"
                  >
                    <AppIcon name="more_horiz" className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="text-sm font-semibold mb-1 text-white">{g.title}</h4>
                <p className="text-[#75827b] text-xs mb-4">
                  Deadline: {g.targetDate} · Need {currency(stats.requiredMonthlyContribution)}/mo
                </p>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.progressPct}%` }} />
                </div>
                <div className="flex justify-between items-center text-[11px] tabular-nums">
                  <span className="text-white font-medium">{stats.progressPct}% complete</span>
                  <span className="text-[#8a9790]">
                    {currency(g.currentAmount)} / {currency(g.targetAmount)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {goals.length === 0 && (
          <div className="col-span-3 py-12 px-6 text-center bg-[#101613] rounded-xl border border-white/[0.07] space-y-3">
            <AppIcon name="target" className="w-8 h-8 text-emerald-400 mx-auto" />
            <h3 className="text-sm font-semibold text-white">No savings goals configured yet</h3>
            <p className="text-xs text-[#8a9790] max-w-md mx-auto">
              Create an emergency fund, down-payment reserve, or travel goal to track funding progress and required monthly contributions.
            </p>
            <button
              onClick={onOpenAddModal}
              className="px-4 py-2 rounded-lg bg-emerald-500 text-[#052e1e] text-xs font-semibold"
            >
              Create First Goal
            </button>
          </div>
        )}
      </section>

      {/* Manage Individual Goal Modal */}
      {selectedGoal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#101613] w-full max-w-sm rounded-xl p-6 border border-white/[0.1] text-left space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base text-white font-semibold">{selectedGoal.title}</h3>
              <button onClick={() => setSelectedGoal(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#8a9790] tabular-nums">
              Saved {currency(selectedGoal.currentAmount)} of {currency(selectedGoal.targetAmount)} target
            </p>
            <form onSubmit={handleGoalContribute} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#aeb9b3] mb-1.5">Add Savings Contribution (₹)</label>
                <input
                  type="number"
                  value={goalAddAmount}
                  onChange={(e) => setGoalAddAmount(e.target.value)}
                  className="w-full input-glass rounded-lg px-3.5 py-2 text-sm text-white outline-none"
                  min="1"
                  required
                />
              </div>
              <div className="flex gap-3">
                {onDeleteGoal && (
                  <button
                    type="button"
                    disabled={busyGoal}
                    onClick={() => handleGoalDelete(selectedGoal)}
                    className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs font-medium text-red-400 hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busyGoal}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-xs font-semibold text-[#052e1e] rounded-lg"
                >
                  {busyGoal ? "Saving..." : "Add Contribution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 px-4 py-2.5 rounded-xl bg-[#141c18] border border-white/[0.12] text-xs font-medium text-white shadow-2xl flex items-center gap-2 z-[120]"
          >
            <AppIcon name="check_circle" className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
