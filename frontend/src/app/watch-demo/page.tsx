"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import ThreeJsHeroVisual from "@/components/ThreeJsHeroVisual";
import { AppIcon } from "@/components/AppIcon";

export default function WatchDemoPage() {
  const router = useRouter();
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(72);
  const [volume, setVolume] = useState(75);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  const duration = 225;

  const activeChapter =
    currentTime <= 45
      ? { title: "1. Unified Balance & Expense Ledger", note: "Cash flow vs monthly budget pacing updated automatically." }
      : currentTime <= 90
      ? { title: "2. Section 80C & Tax-Harvesting Audit", note: "Quantifying ₹46,800/yr potential tax savings across ELSS & SGBs." }
      : currentTime <= 150
      ? { title: "3. Mutual Fund Rebalancing & SIP Compounding", note: "Computing target allocation drifts and monthly compounding schedules." }
      : { title: "4. Credit Score Utilization Simulator", note: "Forecasting 300–900 score shifts from credit card statement payoffs." };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= duration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(Math.round(ratio * duration));
  };

  const handleToggleFullscreen = () => {
    const el = videoContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleSuccess(true);
    setTimeout(() => {
      setScheduleSuccess(false);
      setShowScheduleModal(false);
      setScheduleDate("");
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#090d0b] text-[#dce4de] font-body overflow-x-hidden relative flex flex-col">
      <div className="absolute inset-0 w-full h-full z-0 opacity-20 pointer-events-none">
        <ThreeJsHeroVisual />
      </div>

      {/* Top Header Navigation */}
      <header className="w-full sticky top-0 z-50 bg-[#090d0b]/90 backdrop-blur-md border-b border-white/[0.06] flex justify-between items-center px-6 md:px-10 h-14">
        <button
          onClick={() => router.push("/")}
          className="cursor-pointer transition-colors flex items-center gap-2 text-[#94a19a] hover:text-white"
        >
          <AppIcon name="arrow_back" className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium">Back to Home</span>
        </button>
        <span className="font-heading text-sm font-bold text-white tracking-tight">FinSphere AI</span>
        <button
          onClick={() => router.push("/login")}
          className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-[#052e1e] text-xs font-semibold hover:bg-emerald-400 transition-colors"
        >
          Open Workspace
        </button>
      </header>

      {/* Main Content Area */}
      <main className="relative flex-1 flex flex-col lg:flex-row items-stretch justify-center gap-6 p-6 md:p-10 z-10 max-w-7xl mx-auto w-full">
        {/* Interactive Walkthrough Canvas */}
        <div
          ref={videoContainerRef}
          className="w-full lg:flex-1 aspect-video rounded-2xl overflow-hidden shadow-2xl group relative border border-white/[0.08] bg-[#0d1310]"
        >
          {/* Crisp Terminal Preview Backdrop */}
          <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between bg-[#0d1310]">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div className="flex items-center gap-2 text-xs text-[#8a9790]">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Interactive Product Walkthrough · {activeChapter.title}</span>
              </div>
              <span className="text-[11px] font-mono text-[#75827b]">demo@finsphere.ai</span>
            </div>

            <div className="grid grid-cols-3 gap-4 opacity-50 my-auto">
              <div className="p-4 rounded-xl bg-[#121916] border border-white/[0.06]">
                <p className="text-[11px] text-[#7f8c85]">Net Balance</p>
                <p className="text-lg font-semibold text-white tabular-nums mt-1">₹5,22,391</p>
              </div>
              <div className="p-4 rounded-xl bg-[#121916] border border-white/[0.06]">
                <p className="text-[11px] text-[#7f8c85]">Portfolio Gain</p>
                <p className="text-lg font-semibold text-emerald-400 tabular-nums mt-1">+21.1%</p>
              </div>
              <div className="p-4 rounded-xl bg-[#121916] border border-white/[0.06]">
                <p className="text-[11px] text-[#7f8c85]">Credit Score</p>
                <p className="text-lg font-semibold text-white tabular-nums mt-1">816 / 900</p>
              </div>
            </div>
            <div className="h-16" />
          </div>

          {!isPlaying && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center z-20 cursor-pointer bg-black/50 backdrop-blur-[2px]"
              onClick={() => setIsPlaying(true)}
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center hover:scale-105 transition-transform">
                <AppIcon name="play_arrow" className="w-7 h-7 text-emerald-400" />
              </div>
              <h1 className="mt-4 font-heading text-lg font-semibold text-white">FinSphere AI: The Demo</h1>
              <p className="text-[#94a19a] text-xs mt-1">Click to play interactive product walkthrough</p>
            </div>
          )}

          {isPlaying && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 text-center w-full max-w-xl px-4 pointer-events-none">
              <p className="text-xs md:text-sm text-white bg-[#101613]/95 px-4 py-2 rounded-lg inline-block border border-white/[0.08] shadow-lg">
                {activeChapter.note}
              </p>
            </div>
          )}

          {/* Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#090d0b] via-[#090d0b]/85 to-transparent z-30">
            <div onClick={handleSeek} className="relative h-1.5 w-full bg-white/10 rounded-full mb-3.5 cursor-pointer">
              <div
                className="absolute top-0 left-0 h-full bg-emerald-500 rounded-full"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-4 text-white">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="hover:text-emerald-400 transition-colors flex items-center"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  <AppIcon name={isPlaying ? "pause" : "play_arrow"} className="w-5 h-5" />
                </button>
                <span className="text-xs text-[#94a19a] tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
                <div className="flex items-center gap-2 ml-2">
                  <button
                    type="button"
                    onClick={() => setVolume((v) => (v === 0 ? 75 : 0))}
                    className="text-[#94a19a] hover:text-white transition-colors"
                  >
                    <AppIcon name={volume === 0 ? "volume_off" : "volume_up"} className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-16 h-1 accent-emerald-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 bg-white/[0.06] border border-white/[0.08] rounded text-[10px] font-medium text-[#cfd8d3]">
                  1080p HD
                </span>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title="Toggle Fullscreen"
                  className="text-[#94a19a] hover:text-white transition-colors"
                >
                  <AppIcon name="fullscreen" className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Chapter & Booking Card */}
        <div className="w-full lg:w-80 rounded-2xl p-5 border border-white/[0.07] bg-[#101613] flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              <h3 className="font-heading text-sm font-semibold text-white">Walkthrough Chapters</h3>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { sec: 10, label: "0:00 · Dashboard & Ledger" },
                { sec: 60, label: "0:45 · Tax Audit & 80C" },
                { sec: 110, label: "1:30 · SIP & MF Rebalance" },
                { sec: 170, label: "2:30 · Credit Score Factors" },
              ].map((ch) => (
                <button
                  key={ch.sec}
                  onClick={() => {
                    setCurrentTime(ch.sec);
                    setIsPlaying(true);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg bg-[#0b100e] border border-white/[0.06] hover:border-white/[0.15] text-[#cfd8d3] transition-colors flex items-center justify-between"
                >
                  <span>{ch.label}</span>
                  <AppIcon name="play_arrow" className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-white/[0.06]">
            <button
              onClick={() => setShowScheduleModal(true)}
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs transition-colors"
            >
              Schedule Live Walkthrough
            </button>
            <div className="flex justify-between items-center text-[11px] text-[#8a9790]">
              <span>Demo Account</span>
              <span className="text-white font-mono">demo@finsphere.ai</span>
            </div>
          </div>
        </div>
      </main>

      {showScheduleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm p-6 rounded-2xl border border-white/[0.1] bg-[#101613] relative shadow-2xl">
            <button
              onClick={() => setShowScheduleModal(false)}
              className="absolute right-4 top-4 text-[#7f8c85] hover:text-white"
            >
              <AppIcon name="close" className="w-4 h-4" />
            </button>
            <h4 className="font-heading text-base font-semibold text-white mb-1.5">Schedule Walkthrough</h4>
            <p className="text-xs text-[#8a9790] mb-4">
              Choose a date and time for a guided tour of your portfolio and tax tools.
            </p>
            {scheduleSuccess ? (
              <div className="py-6 text-center space-y-2.5">
                <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                  <AppIcon name="check" className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-white">Walkthrough Scheduled</p>
              </div>
            ) : (
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#aeb9b3]">Select Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    required
                    className="w-full input-glass px-3 py-2 rounded-lg text-white text-xs outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs"
                >
                  Confirm Time Slot
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
