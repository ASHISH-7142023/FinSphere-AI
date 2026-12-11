"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { AppIcon } from "./AppIcon";

export default function DemoPlayerView() {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(72);
  const [volume, setVolume] = useState(75);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  const duration = 225;

  const subtitle =
    currentTime > 150
      ? '"Credit Score Simulator computes exact 300–900 score movements before applying for credit."'
      : currentTime > 90
      ? '"Mutual Fund Portfolio rebalancer calculates rupee-exact buy/sell deltas across equity and gold."'
      : currentTime > 45
      ? '"Section 80C and Budget Pacing track daily safe spend against real ledger transactions."'
      : '"Aggregated Cash Flow synchronizes savings rate, investments, and utility bills in real time."';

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
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-white/[0.06] pb-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-white tracking-tight">FinSphere Product Walkthrough</h2>
          <p className="text-[#8a9790] text-xs mt-1">Guided overview of budgeting, compounding projections, and credit simulations.</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5 relative">
        <div className="col-span-12 lg:col-span-8">
          <div
            ref={videoContainerRef}
            className="relative aspect-video rounded-xl overflow-hidden bg-[#0d1310] border border-white/[0.08] group"
          >
            <div className="absolute inset-0 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 text-xs text-[#7f8c85]">
                <span>Workspace Walkthrough</span>
                <span className="font-mono">demo@finsphere.ai</span>
              </div>
              <div className="grid grid-cols-3 gap-4 opacity-50 my-auto">
                <div className="p-4 rounded-lg bg-[#101613] border border-white/[0.06]">
                  <p className="text-[11px] text-[#7f8c85]">Monthly Savings Rate</p>
                  <p className="text-lg font-semibold text-white tabular-nums mt-1">33%</p>
                </div>
                <div className="p-4 rounded-lg bg-[#101613] border border-white/[0.06]">
                  <p className="text-[11px] text-[#7f8c85]">SIP Horizon (10Y)</p>
                  <p className="text-lg font-semibold text-emerald-400 tabular-nums mt-1">₹34.85L</p>
                </div>
                <div className="p-4 rounded-lg bg-[#101613] border border-white/[0.06]">
                  <p className="text-[11px] text-[#7f8c85]">Credit Utilization</p>
                  <p className="text-lg font-semibold text-white tabular-nums mt-1">24%</p>
                </div>
              </div>
              <div className="h-14" />
            </div>

            {!isPlaying && (
              <div
                onClick={() => setIsPlaying(true)}
                className="absolute inset-0 flex flex-col items-center justify-center z-20 cursor-pointer bg-black/50 backdrop-blur-[2px]"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center hover:scale-105 transition-transform">
                  <AppIcon name="play_arrow" className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="mt-4 font-heading text-base text-white font-semibold">Interactive Platform Walkthrough</h3>
                <p className="text-[#94a19a] text-xs mt-1">Click to start chapter playback</p>
              </div>
            )}

            {isPlaying && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 text-center w-full max-w-lg px-4">
                <p className="text-xs text-white bg-[#101613]/95 px-4 py-2 rounded-lg border border-white/[0.08] inline-block">
                  {subtitle}
                </p>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#090d0b] to-transparent z-30">
              <div onClick={handleSeek} className="relative h-1.5 w-full bg-white/10 rounded-full mb-3 cursor-pointer">
                <div
                  className="absolute top-0 left-0 h-full bg-emerald-500 rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-4">
                  <button onClick={() => setIsPlaying(!isPlaying)} className="text-white hover:text-emerald-400 transition-colors">
                    <AppIcon name={isPlaying ? "pause" : "play_arrow"} className="w-4 h-4" />
                  </button>
                  <span className="text-[#8a9790] tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setVolume((v) => (v === 0 ? 75 : 0))} className="text-[#94a19a] hover:text-white">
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
                  <span className="px-2 py-0.5 bg-white/[0.06] border border-white/[0.08] rounded text-[10px] text-[#cfd8d3]">1080p</span>
                  <button type="button" onClick={handleToggleFullscreen} title="Toggle Fullscreen" className="text-[#94a19a] hover:text-white">
                    <AppIcon name="fullscreen" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl space-y-4">
            <div className="flex items-center gap-2">
              <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-sm text-white">Playback Progress</h4>
            </div>
            <div className="bg-[#0b100e] p-3.5 rounded-lg border border-white/[0.06] text-xs space-y-2">
              <p className="text-[#8a9790]">Chapter completion</p>
              <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${(currentTime / duration) * 100}%` }} />
              </div>
              <p className="text-[11px] text-emerald-400 font-mono tabular-nums">{Math.round((currentTime / duration) * 100)}% completed</p>
            </div>

            <button
              onClick={() => setShowScheduleModal(true)}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs rounded-lg transition-colors"
            >
              Schedule Guided Demo
            </button>
          </div>

          <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl flex justify-between items-center text-xs">
            <div>
              <p className="text-[#8a9790]">Platform Release</p>
              <p className="text-white font-semibold mt-0.5">v4.2.1 Stable</p>
            </div>
            <div className="text-right">
              <p className="text-[#8a9790]">Workspace</p>
              <p className="text-emerald-400 font-medium mt-0.5">Production Build</p>
            </div>
          </div>
        </div>
      </div>

      {showScheduleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#101613] border border-white/[0.1] w-full max-w-sm p-6 rounded-xl relative space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-white text-sm">Schedule Guided Demo</h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            {scheduleSuccess ? (
              <div className="text-center py-5 space-y-2">
                <AppIcon name="verified" className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs font-semibold text-white">Demo Slot Confirmed</p>
                <p className="text-[11px] text-[#8a9790]">Confirmation details queued for your account email.</p>
              </div>
            ) : (
              <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-[#aeb9b3] font-medium">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full input-glass rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <button type="submit" className="w-full py-2.5 bg-emerald-500 text-[#052e1e] font-semibold rounded-lg">
                  Confirm Schedule
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
