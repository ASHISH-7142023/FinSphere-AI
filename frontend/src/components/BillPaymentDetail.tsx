"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

interface BillPaymentDetailProps {
  isOpen: boolean;
  onClose: () => void;
  billType: "electricity" | "water" | "gas" | "dth" | "fastag";
  providerName: string;
  consumerId: string;
  dueAmount: number;
  dueDate: string;
  onPaymentSuccess: (amount: number) => void;
}

export default function BillPaymentDetail({
  isOpen,
  onClose,
  billType,
  providerName,
  consumerId,
  dueAmount,
  dueDate,
  onPaymentSuccess,
}: BillPaymentDetailProps) {
  const [selectedMethod, setSelectedMethod] = useState<"upi" | "netbanking">("upi");
  const [isPaying, setIsPaying] = useState(false);

  if (!isOpen) return null;

  const safeDue = Math.max(0, dueAmount);
  const platformFee = selectedMethod === "upi" ? 0 : 10;
  const instantCashback = safeDue > 0 ? Math.min(100, Math.round(safeDue * 0.02)) : 0;
  const totalPayable = Math.max(0, safeDue + platformFee - instantCashback);

  const handlePay = () => {
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      onPaymentSuccess(totalPayable);
      onClose();
    }, 900);
  };

  const getIcon = () => {
    switch (billType) {
      case "electricity":
        return "bolt";
      case "water":
        return "water_drop";
      case "gas":
        return "local_gas_station";
      case "dth":
        return "tv";
      case "fastag":
        return "directions_car";
      default:
        return "receipt_long";
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative z-10 bg-[#101613] max-w-3xl w-full rounded-xl overflow-hidden shadow-2xl border border-white/[0.1] grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-[#7f8c85] hover:text-white transition-colors p-1 hover:bg-white/[0.06] rounded-lg z-20"
          >
            <AppIcon name="close" className="w-4 h-4" />
          </button>

          {/* Left Column */}
          <div className="md:col-span-7 p-6 space-y-5 border-b md:border-b-0 md:border-r border-white/[0.06]">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <AppIcon name={getIcon()} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white capitalize">{billType} Bill Settlement</h3>
                <p className="text-xs text-[#8a9790]">{providerName}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-medium text-[#8a9790] block mb-1">Consumer / Account ID</label>
                <div className="relative">
                  <input
                    readOnly
                    value={consumerId || "DEMO-CONSUMER-01"}
                    className="w-full bg-[#0b100e] border border-white/[0.08] rounded-lg py-2.5 px-3.5 text-white font-mono outline-none"
                  />
                  <AppIcon name="verified" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-[#8a9790] block mb-1">Settlement Rail</label>
                  <div className="bg-[#0b100e] border border-white/[0.06] rounded-lg py-2.5 px-3 text-white">BBPS Instant Sync</div>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#8a9790] block mb-1">Due Date</label>
                  <div className="bg-[#0b100e] border border-white/[0.06] rounded-lg py-2.5 px-3 text-white">{dueDate}</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-white/[0.06] bg-[#0b100e] text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <AppIcon name="verified_user" className="w-4 h-4" />
                <span>BBPS Biller Verification</span>
              </div>
              <p className="text-[#8a9790] leading-relaxed">
                Bill amount verified against {providerName}. Settlement posts automatically to your Expenses ledger under Bills.
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-5 p-6 bg-[#0b100e] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-white">Payment Summary</h3>

              <div className="space-y-2.5 border-b border-white/[0.06] pb-4 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Fetched Bill Amount</span>
                  <span className="text-white font-medium">{currency(safeDue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8a9790]">Convenience Fee</span>
                  <span className="text-white font-medium">{platformFee === 0 ? "Free (UPI)" : currency(platformFee)}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span className="flex items-center gap-1">
                    <AppIcon name="percent" className="w-3.5 h-3.5" />
                    2% UPI Cashback
                  </span>
                  <span className="font-semibold">-{currency(instantCashback)}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline tabular-nums">
                <span className="text-xs text-[#8a9790]">Net Payable</span>
                <span className="text-xl font-semibold text-white">{currency(totalPayable)}</span>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-medium text-[#8a9790] block">Payment Mode</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("upi")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg border font-medium transition-colors ${
                      selectedMethod === "upi"
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                        : "border-white/[0.08] bg-[#101613] text-[#8a9790]"
                    }`}
                  >
                    <AppIcon name="qr_code_2" className="w-4 h-4" />
                    <span>UPI (Zero Fee)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("netbanking")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg border font-medium transition-colors ${
                      selectedMethod === "netbanking"
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                        : "border-white/[0.08] bg-[#101613] text-[#8a9790]"
                    }`}
                  >
                    <AppIcon name="account_balance" className="w-4 h-4" />
                    <span>NetBanking</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={isPaying}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold py-3 rounded-lg flex items-center justify-center gap-1.5 text-xs transition-colors disabled:opacity-50"
            >
              <AppIcon name="bolt" className="w-4 h-4" />
              <span>{isPaying ? "Settling..." : `Pay ${currency(totalPayable)}`}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
