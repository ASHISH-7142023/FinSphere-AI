"use client";

import React, { useMemo, useState } from "react";
import { AppIcon } from "./AppIcon";

export default function AIEngine() {
  const [monthlySip, setMonthlySip] = useState(25000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [horizonYears, setHorizonYears] = useState<5 | 10>(5);
  const [section80cUsed, setSection80cUsed] = useState(150000);
  const [showSchedule, setShowSchedule] = useState(false);

  const calculation = useMemo(() => {
    const monthlyRate = annualReturn / 12 / 100;
    const baseYear = 2026;
    const rows = Array.from({ length: horizonYears }, (_, idx) => {
      const yearNum = idx + 1;
      const months = yearNum * 12;
      const invested = monthlySip * months;
      const futureValue =
        monthlyRate > 0
          ? Math.round(monthlySip * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate))
          : invested;
      const gain = Math.max(0, futureValue - invested);
      return {
        year: baseYear + idx,
        yearNum,
        invested,
        futureValue,
        gain,
      };
    });

    const final = rows[rows.length - 1]!;
    const estimatedAnnualTaxSaved = Math.round(Math.min(150000, section80cUsed) * 0.312); // 30% slab + 4% cess
    return { rows, final, estimatedAnnualTaxSaved };
  }, [monthlySip, annualReturn, horizonYears, section80cUsed]);

  const maxFutureVal = calculation.final.futureValue || 1;
  const formatLakhCr = (v: number) => {
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
    if (v >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
    return `₹${v.toLocaleString("en-IN")}`;
  };

  return (
    <div className="space-y-8">
      {/* Interactive Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#0b100e] border border-white/[0.07] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Simulation Inputs</h3>
            <span className="text-[11px] text-emerald-400 font-medium">Monthly Compounding</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#8a9790]">Monthly SIP Contribution</span>
              <span className="text-white font-semibold tabular-nums">₹{monthlySip.toLocaleString("en-IN")}/mo</span>
            </div>
            <input
              type="range"
              min={5000}
              max={100000}
              step={2500}
              value={monthlySip}
              onChange={(e) => setMonthlySip(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#8a9790]">Expected Annual Return (CAGR)</span>
              <span className="text-white font-semibold tabular-nums">{annualReturn.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={6}
              max={18}
              step={0.5}
              value={annualReturn}
              onChange={(e) => setAnnualReturn(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#8a9790]">Section 80C Allocation (Max ₹1.5L)</span>
              <span className="text-white font-semibold tabular-nums">₹{section80cUsed.toLocaleString("en-IN")}</span>
            </div>
            <input
              type="range"
              min={0}
              max={150000}
              step={10000}
              value={section80cUsed}
              onChange={(e) => setSection80cUsed(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-[#8a9790]">Projection Horizon</span>
            <div className="flex gap-1.5">
              {([5, 10] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHorizonYears(yr)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    horizonYears === yr
                      ? "bg-emerald-500 text-[#052e1e]"
                      : "bg-white/[0.04] text-[#94a19a] hover:text-white"
                  }`}
                >
                  {yr} Years
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Outputs & Bar Breakdown */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl p-4">
              <p className="text-[11px] text-[#8a9790]">Projected Corpus ({horizonYears}Y)</p>
              <p className="text-xl font-semibold text-white tabular-nums mt-1">{formatLakhCr(calculation.final.futureValue)}</p>
              <p className="text-[11px] text-[#75827b] mt-1 tabular-nums">
                Invested {formatLakhCr(calculation.final.invested)}
              </p>
            </div>
            <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl p-4">
              <p className="text-[11px] text-[#8a9790]">Compounded Wealth Gain</p>
              <p className="text-xl font-semibold text-emerald-400 tabular-nums mt-1">+{formatLakhCr(calculation.final.gain)}</p>
              <p className="text-[11px] text-[#75827b] mt-1 tabular-nums">
                {Math.round((calculation.final.gain / Math.max(1, calculation.final.invested)) * 100)}% total return on cost
              </p>
            </div>
            <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl p-4">
              <p className="text-[11px] text-[#8a9790]">Est. 80C Tax Savings/yr</p>
              <p className="text-xl font-semibold text-white tabular-nums mt-1">₹{calculation.estimatedAnnualTaxSaved.toLocaleString("en-IN")}</p>
              <p className="text-[11px] text-[#75827b] mt-1">At 30% bracket + 4% cess</p>
            </div>
          </div>

          <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-[11px] text-[#8a9790]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm bg-white/25"></span>Principal Invested
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm bg-emerald-500"></span>Total Future Value
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSchedule((s) => !s)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
              >
                {showSchedule ? "Hide Year Table" : "View Year Table"}
              </button>
            </div>

            <div className="h-48 flex items-end justify-between gap-2 pt-4">
              {calculation.rows.map((row) => {
                const totalPct = Math.max(8, Math.round((row.futureValue / maxFutureVal) * 100));
                const principalPct = Math.round((row.invested / Math.max(1, row.futureValue)) * 100);
                return (
                  <div key={row.year} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[10px] text-[#94a19a] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                      {formatLakhCr(row.futureValue)}
                    </span>
                    <div
                      style={{ height: `${totalPct}%` }}
                      className="w-full bg-emerald-500/80 rounded-t-md relative overflow-hidden transition-all duration-300"
                    >
                      <div
                        style={{ height: `${principalPct}%` }}
                        className="absolute bottom-0 inset-x-0 bg-white/25"
                      />
                    </div>
                    <span className="text-[10px] text-[#7f8c85] tabular-nums">{row.year}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showSchedule && (
        <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] text-[#7f8c85] uppercase text-[10px]">
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4 text-right">Cumulative Invested</th>
                  <th className="py-3 px-4 text-right">Compounded Gain</th>
                  <th className="py-3 px-4 text-right">Corpus Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[#cfd8d3] tabular-nums">
                {calculation.rows.map((r) => (
                  <tr key={r.year}>
                    <td className="py-2.5 px-4 font-medium text-white">{r.year} (Yr {r.yearNum})</td>
                    <td className="py-2.5 px-4 text-right">₹{r.invested.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-4 text-right text-emerald-400">+₹{r.gain.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-white">₹{r.futureValue.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06] text-xs text-[#8a9790]">
        <div className="flex items-center gap-2">
          <AppIcon name="info" className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Formula: FV = P × [((1 + r)^n − 1) / r] × (1 + r) where r = monthly rate and n = months.</span>
        </div>
      </div>
    </div>
  );
}
