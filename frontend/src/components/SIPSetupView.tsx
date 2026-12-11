"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { currency } from "@/lib/utils";
import type { InvestmentType } from "@/shared";
import { AppIcon } from "./AppIcon";

interface Fund {
  id: string;
  name: string;
  category: string;
  risk: string;
  returns: string;
  defaultRate: number;
  selected: boolean;
}

function calculateStepUpSip(monthlyBase: number, annualReturnPct: number, years: number, stepUpPct: number) {
  const monthlyRate = annualReturnPct / 12 / 100;
  let balance = 0;
  let totalInvested = 0;
  for (let yr = 0; yr < years; yr++) {
    const sipThisYear = monthlyBase * Math.pow(1 + stepUpPct / 100, yr);
    for (let m = 0; m < 12; m++) {
      totalInvested += sipThisYear;
      balance = (balance + sipThisYear) * (1 + monthlyRate);
    }
  }
  return {
    invested: Math.round(totalInvested),
    finalValue: Math.round(balance),
  };
}

export default function SIPSetupView({
  onAddInvestment,
}: {
  onAddInvestment?: (name: string, assetType: InvestmentType, amount: number) => Promise<void>;
}) {
  const [funds, setFunds] = useState<Fund[]>([
    {
      id: "1",
      name: "Nifty 50 Index Direct Growth",
      category: "Large Cap Index",
      risk: "Moderate Risk",
      returns: "14.8% p.a.",
      defaultRate: 14.8,
      selected: true,
    },
    {
      id: "2",
      name: "Parag Parikh Flexi Cap Direct",
      category: "Flexi Cap",
      risk: "High Risk",
      returns: "18.5% p.a.",
      defaultRate: 18.5,
      selected: false,
    },
    {
      id: "3",
      name: "UTI Nifty Next 50 Direct",
      category: "Large & Mid Cap",
      risk: "Very High Risk",
      returns: "17.2% p.a.",
      defaultRate: 17.2,
      selected: false,
    },
    {
      id: "4",
      name: "Short Duration Sovereign Bond Fund",
      category: "Debt",
      risk: "Low Risk",
      returns: "7.8% p.a.",
      defaultRate: 7.8,
      selected: false,
    },
  ]);

  const [monthlyAmount, setMonthlyAmount] = useState(10000);
  const [sipDate, setSipDate] = useState("05");
  const [years, setYears] = useState(10);
  const [expectedReturn, setExpectedReturn] = useState(14.5);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [isSetupSuccess, setIsSetupSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const activeFund = funds.find((f) => f.selected) || funds[0]!;
  const safeMonthly = Math.max(0, monthlyAmount);

  const projection = useMemo(() => {
    const flat = calculateStepUpSip(safeMonthly, expectedReturn, years, 0);
    const stepped = calculateStepUpSip(safeMonthly, expectedReturn, years, stepUpPct);
    const estimatedReturns = Math.max(0, stepped.finalValue - stepped.invested);
    const investedPct = stepped.finalValue > 0 ? Math.round((stepped.invested / stepped.finalValue) * 100) : 100;
    const gainPct = Math.max(0, 100 - investedPct);
    const stepUpBoostDelta = Math.max(0, stepped.finalValue - flat.finalValue);
    return { ...stepped, estimatedReturns, investedPct, gainPct, stepUpBoostDelta };
  }, [safeMonthly, expectedReturn, years, stepUpPct]);

  const handleSelectFund = (id: string) => {
    setFunds((prev) =>
      prev.map((f) => ({
        ...f,
        selected: f.id === id,
      }))
    );
    const chosen = funds.find((f) => f.id === id);
    if (chosen) setExpectedReturn(chosen.defaultRate);
  };

  const handleCreateSIP = async () => {
    if (safeMonthly <= 0) {
      setFormError("Enter a monthly SIP amount above ₹0.");
      return;
    }
    setFormError("");
    if (onAddInvestment) {
      setSaving(true);
      try {
        await onAddInvestment(activeFund.name, "SIP", safeMonthly);
        setIsSetupSuccess(true);
      } catch (err) {
        setFormError(err instanceof Error ? err.message : "Failed to setup SIP");
      } finally {
        setSaving(false);
      }
    } else {
      setIsSetupSuccess(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.06] pb-5">
        <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">AI wealth portfolio Builder</h2>
        <p className="text-[#8a9790] text-sm mt-1">
          Configure recurring monthly SIP mandates with exact annual step-up compounding projections.
        </p>
      </div>

      {isSetupSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#101613] p-8 rounded-xl border border-emerald-500/30 max-w-xl mx-auto text-center space-y-5"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <AppIcon name="verified" className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">SIP Mandate Active</h3>
            <p className="text-[#8a9790] text-xs mt-1">Monthly auto-debit schedule registered in your investment portfolio.</p>
          </div>

          <div className="p-4 bg-[#0b100e] rounded-xl border border-white/[0.06] space-y-2.5 text-left text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#8a9790]">Fund</span>
              <span className="text-white font-semibold">{activeFund.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8a9790]">Monthly SIP</span>
              <span className="text-emerald-400 font-semibold">{currency(monthlyAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8a9790]">Annual Step-Up</span>
              <span className="text-white font-semibold">{stepUpPct}% / yr</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8a9790]">Debit Day</span>
              <span className="text-white font-semibold">{sipDate}th of every month</span>
            </div>
          </div>

          <button
            onClick={() => {
              setIsSetupSuccess(false);
              setMonthlyAmount(10000);
            }}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] rounded-lg font-semibold text-xs"
          >
            Setup Another SIP
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 lg:col-span-8 space-y-5">
            {/* Step 1: Select Mutual Fund */}
            <div className="bg-[#101613] p-5 rounded-xl space-y-4 border border-white/[0.07]">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold text-white">1. Select Fund Scheme</h3>
                <span className="text-[11px] text-[#8a9790]">Direct Plan · Zero Commission</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {funds.map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    onClick={() => handleSelectFund(f.id)}
                    className={`text-left p-4 rounded-xl transition-colors border flex flex-col justify-between ${
                      f.selected
                        ? "bg-emerald-500/10 border-emerald-500/50"
                        : "bg-[#0b100e] border-white/[0.06] hover:border-white/[0.15]"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full mb-2">
                      <span className="text-[11px] font-medium text-[#8a9790]">{f.category}</span>
                      <span className="text-xs font-semibold text-emerald-400 tabular-nums">{f.returns}</span>
                    </div>
                    <h4 className="font-semibold text-sm text-white">{f.name}</h4>
                    <p className="text-[11px] text-[#75827b] mt-0.5">{f.risk}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Contribution & Debit Date */}
            <div className="bg-[#101613] p-5 rounded-xl space-y-4 border border-white/[0.07]">
              <h3 className="text-base font-semibold text-white">2. Installment &amp; Debit Date</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <label className="text-xs text-[#aeb9b3] font-medium block">Monthly Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b] font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      value={monthlyAmount}
                      onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                      className="w-full input-glass rounded-lg pl-8 pr-4 py-2.5 text-sm font-semibold text-white outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[1000, 5000, 10000].map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() => setMonthlyAmount((prev) => prev + inc)}
                        className="px-3 py-1 rounded-md bg-white/[0.05] text-[11px] font-medium text-[#cfd8d3] hover:bg-white/[0.1] transition-colors"
                      >
                        +₹{inc.toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs text-[#aeb9b3] font-medium block">Monthly Debit Schedule</label>
                  <select
                    value={sipDate}
                    onChange={(e) => setSipDate(e.target.value)}
                    className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-xs text-white focus:border-emerald-500/50 outline-none"
                  >
                    <option value="01">01st of every month</option>
                    <option value="05">05th of every month</option>
                    <option value="10">10th of every month</option>
                    <option value="15">15th of every month</option>
                  </select>
                  <p className="text-[11px] text-[#75827b]">Auto-debit executes on day {sipDate} via UPI Autopay / e-Mandate.</p>
                </div>
              </div>
            </div>

            {/* Step 3: Compounding Sliders */}
            <div className="bg-[#101613] p-5 rounded-xl space-y-5 border border-white/[0.07]">
              <h3 className="text-base font-semibold text-white">3. Tenure, Return &amp; Step-Up Assumptions</h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#8a9790]">Investment Horizon</span>
                    <span className="text-white font-semibold tabular-nums">{years} Years</span>
                  </div>
                  <input type="range" min={1} max={30} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#8a9790]">Expected Annual Return (CAGR)</span>
                    <span className="text-white font-semibold tabular-nums">{expectedReturn.toFixed(1)}% p.a.</span>
                  </div>
                  <input type="range" min={5} max={25} step={0.5} value={expectedReturn} onChange={(e) => setExpectedReturn(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#8a9790]">Annual SIP Step-Up</span>
                    <span className="text-emerald-400 font-semibold tabular-nums">{stepUpPct}% / yr</span>
                  </div>
                  <input type="range" min={0} max={20} step={2} value={stepUpPct} onChange={(e) => setStepUpPct(Number(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Live Projection */}
          <div className="col-span-12 lg:col-span-4 space-y-5">
            <div className="bg-[#101613] p-5 rounded-xl border border-white/[0.07] space-y-5">
              <h4 className="font-semibold text-sm text-white">Projected Maturity Breakdown</h4>

              <div className="p-4 bg-[#0b100e] rounded-xl border border-white/[0.06] text-xs space-y-3 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Total Principal Invested</span>
                  <span className="text-white font-semibold">{currency(projection.invested)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Wealth Gained</span>
                  <span className="text-emerald-400 font-semibold">+{currency(projection.estimatedReturns)}</span>
                </div>
                <div className="h-px bg-white/[0.07]" />
                <div className="flex justify-between items-baseline">
                  <span className="text-white font-semibold">Estimated Corpus</span>
                  <span className="text-emerald-400 font-semibold text-base">{currency(projection.finalValue)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] text-[#8a9790]">Principal vs Compounded Gain</p>
                <div className="w-full h-3.5 bg-white/[0.06] rounded-full overflow-hidden flex">
                  <div className="bg-white/25 h-full" style={{ width: `${projection.investedPct}%` }} />
                  <div className="bg-emerald-500 h-full" style={{ width: `${projection.gainPct}%` }} />
                </div>
                <div className="flex justify-between text-[11px] text-[#75827b] tabular-nums">
                  <span>Principal ({projection.investedPct}%)</span>
                  <span>Returns ({projection.gainPct}%)</span>
                </div>
              </div>

              {formError && <p className="text-xs text-red-400">{formError}</p>}

              <button
                onClick={handleCreateSIP}
                disabled={saving}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] rounded-lg font-semibold text-xs transition-colors disabled:opacity-50"
              >
                {saving ? "Activating SIP..." : "Activate Automated SIP"}
              </button>
            </div>

            <div className="bg-[#101613] p-5 rounded-xl border border-white/[0.07] border-l-4 border-l-emerald-500 flex items-start gap-3">
              <AppIcon name="auto_awesome" className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-white">Step-Up Compounding Delta</p>
                <p className="text-[#8a9790] mt-1 leading-relaxed tabular-nums">
                  {stepUpPct > 0
                    ? `A ${stepUpPct}% annual step-up adds ${currency(projection.stepUpBoostDelta)} above a flat ${currency(safeMonthly)}/mo SIP over ${years} years.`
                    : `Enable an annual step-up (e.g. 10%) to scale contributions alongside salary growth.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
