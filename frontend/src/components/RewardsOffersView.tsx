"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { currency } from "@/lib/utils";
import { AppIcon } from "./AppIcon";

interface RewardItem {
  id: string;
  title: string;
  desc: string;
  category: "Travel" | "Utilities" | "Dining";
  costCoins: number;
  value: string;
  claimed: boolean;
}

const COIN_INR_RATE = 0.25; // 1 FinSphere Coin = ₹0.25 cash redemption value

export default function RewardsOffersView() {
  const [fscCoins, setFscCoins] = useState(24800);
  const [claimedCashback, setClaimedCashback] = useState(14250);
  const [referrals] = useState(3);
  const [copied, setCopied] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState<RewardItem | null>(null);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const [rewards, setRewards] = useState<RewardItem[]>([
    {
      id: "1",
      title: "MakeMyTrip Flight Statement Credit",
      desc: "Instant ₹2,000 off domestic & international flight bookings above ₹8,000.",
      category: "Travel",
      costCoins: 5000,
      value: "₹2,000 Off",
      claimed: false,
    },
    {
      id: "2",
      title: "BBPS Utility Zero-Fee Voucher",
      desc: "5% extra cashback (capped at ₹1,000) on electricity, broadband, and gas bill settlements.",
      category: "Utilities",
      costCoins: 2500,
      value: "5% Cashback",
      claimed: false,
    },
    {
      id: "3",
      title: "Domestic Airport Lounge Pass",
      desc: "Two complimentary lounge visits across Bengaluru, Mumbai, and Delhi terminals.",
      category: "Travel",
      costCoins: 3000,
      value: "2 Passes",
      claimed: false,
    },
  ]);

  const [activities, setActivities] = useState([
    { title: "BESCOM Utility Cashback", type: "Credited", val: "+₹210", time: "2 days ago", icon: "bolt" },
    { title: "Dining Cashback Credit", type: "Credited", val: "+₹450", time: "Nov 28, 2026", icon: "restaurant" },
    { title: "Flight Booking Reward", type: "Points Earned", val: "+1,200 FSC", time: "Nov 14, 2026", icon: "flight" },
  ]);

  const copyReferralLink = () => {
    void navigator.clipboard?.writeText("https://finsphere.ai/r/member_7281");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confirmRedeem = (item: RewardItem) => {
    if (fscCoins < item.costCoins) {
      showToast(`Requires ${item.costCoins.toLocaleString("en-IN")} FSC.`);
      setShowRedeemModal(null);
      return;
    }
    setRewards((prev) => prev.map((r) => (r.id === item.id ? { ...r, claimed: true } : r)));
    setFscCoins((prev) => prev - item.costCoins);
    setActivities((prev) => [
      {
        title: item.title,
        type: "Voucher Claimed",
        val: `-${item.costCoins.toLocaleString("en-IN")} FSC`,
        time: "Just now",
        icon: item.category === "Utilities" ? "bolt" : "flight",
      },
      ...prev,
    ]);
    setShowRedeemModal(null);
    showToast(`Redeemed "${item.title}" for ${item.costCoins.toLocaleString("en-IN")} FSC.`);
  };

  const handleConvertAllToCash = () => {
    const block = 10000;
    if (fscCoins < block) {
      showToast("Requires at least 10,000 FSC to convert to statement credit.");
      return;
    }
    const creditInr = Math.round(block * COIN_INR_RATE);
    setFscCoins((prev) => prev - block);
    setClaimedCashback((prev) => prev + creditInr);
    setActivities((prev) => [
      { title: "Direct FSC-to-Cash Conversion", type: "Statement Credit", val: `+${currency(creditInr)}`, time: "Just now", icon: "payments" },
      ...prev,
    ]);
    showToast(`Converted 10,000 FSC into ${currency(creditInr)} cashback balance.`);
  };

  const coinCashValue = Math.round(fscCoins * COIN_INR_RATE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Rewards &amp; Offers Hub</h2>
          <p className="text-[#8a9790] text-sm mt-1">Earn FinSphere Coins on verified utility bills and redeem for statement credit or travel perks.</p>
        </div>
        <div className="bg-[#101613] border border-white/[0.07] px-4 py-2 rounded-lg text-left md:text-right tabular-nums">
          <span className="text-[11px] text-[#75827b] block">Cashback Balance</span>
          <span className="text-lg font-semibold text-emerald-400">{currency(claimedCashback)}</span>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#101613] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-base text-white font-semibold">FinSphere Coins (FSC)</h3>
                <p className="text-[#8a9790] text-xs mt-0.5">Standard redemption value: 1 FSC = ₹{COIN_INR_RATE.toFixed(2)}</p>
              </div>
              <span className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full font-medium">
                Cash Value: {currency(coinCashValue)}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-5 tabular-nums">
              <span className="text-3xl font-semibold text-white">{fscCoins.toLocaleString("en-IN")}</span>
              <span className="text-xs text-[#75827b] font-semibold">FSC</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleConvertAllToCash}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5"
            >
              <AppIcon name="redeem" className="w-4 h-4" />
              Convert 10,000 FSC ({currency(10000 * COIN_INR_RATE)})
            </button>
          </div>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm text-white font-semibold mb-1">Referral Milestone</h3>
            <p className="text-[#8a9790] text-xs mb-3">Invite 1 more colleague to unlock 2,500 bonus FSC.</p>
            <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden mb-1.5">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(referrals / 4) * 100}%` }} />
            </div>
            <div className="flex justify-between text-[11px] text-[#75827b] tabular-nums">
              <span>{referrals} completed</span>
              <span className="text-emerald-400">Goal: 4 invites</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#0b100e] p-3 rounded-lg border border-white/[0.06]">
            <AppIcon name="person_add" className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs text-[#cfd8d3] truncate font-mono flex-1">finsphere.ai/r/member_7281</span>
            <button onClick={copyReferralLink} className="p-1 text-emerald-400 hover:bg-white/[0.05] rounded">
              <AppIcon name={copied ? "done" : "content_copy"} className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Offers Grid */}
      <section className="space-y-3.5">
        <h3 className="text-base font-semibold text-white">Redeemable Partner Offers</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rewards.map((item) => (
            <div key={item.id} className="bg-[#101613] rounded-xl p-5 border border-white/[0.07] hover:border-white/[0.14] flex flex-col justify-between transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white/[0.05] text-[#cfd8d3]">{item.category}</span>
                  <span className="text-xs text-[#75827b] tabular-nums">{item.costCoins.toLocaleString("en-IN")} FSC</span>
                </div>
                <h4 className="font-semibold text-sm text-white mb-1.5">{item.title}</h4>
                <p className="text-[#8a9790] text-xs leading-relaxed">{item.desc}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.06] flex justify-between items-center">
                <span className="text-sm font-semibold text-emerald-400">{item.value}</span>
                <button
                  disabled={item.claimed}
                  onClick={() => setShowRedeemModal(item)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    item.claimed
                      ? "bg-white/[0.05] text-[#66736c] cursor-not-allowed"
                      : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500 hover:text-[#052e1e]"
                  }`}
                >
                  {item.claimed ? "Claimed" : "Redeem"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Rewards History */}
      <section className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-3">
        <h4 className="font-semibold text-sm text-white">Rewards Activity Ledger</h4>
        <div className="space-y-2">
          {activities.map((act, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-[#0b100e] border border-white/[0.06] text-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                <AppIcon name={act.icon} className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h5 className="font-medium text-white">{act.title}</h5>
                <p className="text-[11px] text-[#75827b]">{act.time}</p>
              </div>
              <div className="text-right tabular-nums">
                <span className="font-semibold text-emerald-400 block">{act.val}</span>
                <span className="text-[10px] text-[#75827b]">{act.type}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {showRedeemModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#101613] border border-white/[0.1] w-full max-w-sm p-6 rounded-xl relative text-center space-y-4"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <AppIcon name="redeem" className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-base">Confirm Voucher Redemption</h3>
              <p className="text-xs text-[#8a9790] mt-1 tabular-nums">
                Deducts {showRedeemModal.costCoins.toLocaleString("en-IN")} FSC from your coin balance.
              </p>
            </div>
            <div className="p-3.5 bg-[#0b100e] rounded-lg border border-white/[0.06] text-xs text-left">
              <p className="font-semibold text-white">{showRedeemModal.title}</p>
              <p className="text-[#8a9790] mt-1">{showRedeemModal.desc}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowRedeemModal(null)} className="flex-1 py-2 bg-white/[0.05] rounded-lg text-xs font-medium text-white">
                Cancel
              </button>
              <button onClick={() => confirmRedeem(showRedeemModal)} className="flex-1 py-2 bg-emerald-500 text-[#052e1e] rounded-lg font-semibold text-xs">
                Confirm
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[120] bg-[#141c18] border border-white/[0.12] px-4 py-2.5 rounded-xl text-xs font-medium text-white shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
