"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { Session } from "@/lib/api";
import { apiRequest } from "@/lib/api";
import ThreeJsHeroVisual from "./ThreeJsHeroVisual";
import FeaturesExplorer from "./FeaturesExplorer";
import PricingView from "./PricingView";
import AIEngine from "./AIEngine";
import { AppIcon } from "./AppIcon";

export default function LandingPageView({ onSession }: { onSession: (session: Session) => void }) {
  const router = useRouter();
  const [authModal, setAuthModal] = useState<"login" | "forgot" | "verify" | "reset" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("home");
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "features", "ai-engine", "pricing"];
      const scrollPos = window.scrollY + 200;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el && scrollPos >= el.offsetTop && scrollPos < el.offsetTop + el.offsetHeight) {
          setActiveSection(section);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(45);

  useEffect(() => {
    if (authModal === "verify") {
      setTimer(45);
      const interval = setInterval(() => {
        setTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [authModal]);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const session = await apiRequest<Session>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthModal("verify");
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthModal("reset");
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthModal("login");
  };

  return (
    <div className="min-h-screen bg-[#090d0b] text-[#dce4de] selection:bg-emerald-500 selection:text-[#052e1e] overflow-x-hidden relative">
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#090d0b]/90 backdrop-blur-md border-b border-white/[0.06] px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity text-left focus:outline-none"
        >
          <img src="/aplogfi.png" alt="FinSphere AI Logo" className="w-9 h-9 object-contain rounded-lg" />
          <span className="font-heading text-base font-bold text-white tracking-tight">FinSphere AI</span>
        </button>
        <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
          <a className={activeSection === "home" ? "text-emerald-400" : "text-[#8a9790] hover:text-white transition-colors"} href="#home">Home</a>
          <a className={activeSection === "features" ? "text-emerald-400" : "text-[#8a9790] hover:text-white transition-colors"} href="#features">Features</a>
          <a className={activeSection === "ai-engine" ? "text-emerald-400" : "text-[#8a9790] hover:text-white transition-colors"} href="#ai-engine">Projection Engine</a>
          <a className={activeSection === "pricing" ? "text-emerald-400" : "text-[#8a9790] hover:text-white transition-colors"} href="#pricing">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/login")}
            className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] text-xs font-semibold transition-colors"
          >
            Log In
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative pt-28 pb-16 px-6 max-w-7xl mx-auto min-h-[88vh] flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-6 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101613] border border-white/[0.08]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-[11px] text-[#aeb9b3] font-medium">Personal Finance, SIPs &amp; Credit Intelligence</span>
            </div>
            <h1 className="font-heading text-4xl md:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.08] text-white">
              Structured clarity for every rupee you earn and invest.
            </h1>
            <p className="text-sm md:text-base text-[#8a9790] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Manage budgets, track UPI and utility bills, model credit utilization impact, and project SIP compounding inside one disciplined financial workspace.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start pt-2">
              <button
                onClick={() => router.push("/login?signup=true")}
                className="bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] px-6 py-3 rounded-lg font-semibold text-xs flex items-center gap-2 transition-colors w-full sm:w-auto justify-center"
              >
                Get Started
                <AppIcon name="arrow_forward" className="w-4 h-4" />
              </button>
              <button
                onClick={() => router.push("/watch-demo")}
                className="bg-[#101613] hover:bg-white/[0.06] border border-white/[0.09] text-white px-6 py-3 rounded-lg font-medium text-xs flex items-center gap-2 transition-colors w-full sm:w-auto justify-center"
              >
                <AppIcon name="play_circle" className="w-4 h-4 text-emerald-400" />
                Watch Demo
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/[0.07] max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">12–14%</p>
                <p className="text-[11px] text-[#75827b]">SIP CAGR modeling</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">300–900</p>
                <p className="text-[11px] text-[#75827b]">Credit score factors</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">UPI &amp; BBPS</p>
                <p className="text-[11px] text-[#75827b]">Utility &amp; card settlement</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-[340px] lg:h-[460px] flex items-center justify-center border border-white/[0.07] bg-[#0e1411] rounded-2xl overflow-hidden">
            <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 bg-[#101613]/90 px-3 py-1 rounded-full border border-white/[0.08]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-[11px] text-[#cfd8d3] font-medium">Interactive Portfolio Allocation</span>
            </div>
            <ThreeJsHeroVisual />
          </div>
        </div>
      </section>

      {/* Supported Standards Strip */}
      <div className="py-6 bg-[#0b100e] border-y border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-6 text-xs text-[#75827b]">
          <span className="font-medium text-[#94a19a]">Built around Indian personal finance workflows:</span>
          <div className="flex flex-wrap items-center gap-8 font-medium">
            <span>UPI Intent &amp; QR</span>
            <span>BBPS Utility Settlement</span>
            <span>FICO-Aligned Utilization</span>
            <span>Section 80C / LTCG Tax</span>
            <span>Merchant Khata Ledger</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto">
        <FeaturesExplorer />
      </section>

      {/* Financial Projection Engine Section */}
      <section id="ai-engine" className="py-20 px-6 max-w-7xl mx-auto space-y-10 border-t border-white/[0.06]">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Interactive Calculator</span>
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-white">Compounding &amp; Tax Optimization Engine</h2>
          <p className="text-[#8a9790] text-sm">
            Adjust monthly SIP contributions, expected annual returns, and horizon to evaluate real monthly-compounded corpus growth and Section 80C deductions.
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] p-6 md:p-8 bg-[#101613]">
          <AIEngine />
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto border-t border-white/[0.06]">
        <PricingView />
      </section>

      {/* Footer */}
      <footer className="py-14 px-6 border-t border-white/[0.06] bg-[#0b100e] text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="max-w-md space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img src="/aplogfi.png" alt="FinSphere AI Logo" className="w-6 h-6 object-contain rounded-md" />
              <span className="font-heading text-base font-bold text-white">FinSphere AI</span>
            </div>
            <p className="text-[#7f8c85] leading-relaxed">
              Transparent cash-flow analytics, credit score factor modeling, SIP projection calculators, and merchant bookkeeping.
            </p>
          </div>
          <div className="flex gap-3">
            <a
              className="p-2.5 rounded-lg bg-[#101613] border border-white/[0.07] hover:border-white/[0.15] text-[#94a19a] hover:text-white transition-colors"
              href="https://github.com/ASHISH-7142023/FinSphere-AI"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Repository"
            >
              <AppIcon name="public" className="w-4 h-4" />
            </a>
            <a
              className="p-2.5 rounded-lg bg-[#101613] border border-white/[0.07] hover:border-white/[0.15] text-[#94a19a] hover:text-white transition-colors"
              href="mailto:support@finsphere.ai"
              title="Email Support"
            >
              <AppIcon name="alternate_email" className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/[0.06] flex flex-col md:flex-row justify-between items-center gap-4 text-[#75827b]">
          <p>© 2026 FinSphere AI. All rights reserved.</p>
          <div className="flex gap-6">
            <button onClick={() => setPolicyModal("privacy")} className="hover:text-white transition-colors">Privacy Policy</button>
            <button onClick={() => setPolicyModal("terms")} className="hover:text-white transition-colors">Terms of Service</button>
          </div>
        </div>
      </footer>

      {policyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#101613] border border-white/[0.1] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                {policyModal === "privacy" ? "Privacy Policy" : "Terms of Service"}
              </h3>
              <button onClick={() => setPolicyModal(null)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#94a19a] leading-relaxed">
              {policyModal === "privacy"
                ? "All FinSphere AI financial calculations, demo accounts, and ledger records run within your configured local or API workspace. No payment credentials are transmitted to external gateways."
                : "FinSphere AI provides financial modeling, budget analytics, credit factor simulations, and utility workflows for personal planning and demonstration."}
            </p>
            <button
              onClick={() => setPolicyModal(null)}
              className="w-full py-2.5 rounded-lg bg-emerald-500 text-[#052e1e] text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {authModal !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthModal(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm z-0"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-md overflow-hidden rounded-2xl p-7 z-10 relative bg-[#101613] border border-white/[0.1] shadow-2xl"
            >
              <button
                onClick={() => setAuthModal(null)}
                className="absolute top-4 right-4 text-[#7f8c85] hover:text-white transition-colors"
              >
                <AppIcon name="close" className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 bg-white/[0.04] px-3 py-1 rounded-full border border-white/[0.07] w-fit mx-auto mb-5">
                <AppIcon name="lock" className="w-3 h-3 text-emerald-400" />
                <span className="text-[10px] font-medium text-[#cfd8d3]">TLS 1.3 Encrypted Session</span>
              </div>

              {authModal === "login" && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="font-heading text-xl font-semibold text-white">Welcome Back</h2>
                    <p className="text-[#8a9790] text-xs mt-1">Sign in to access your workspace.</p>
                  </div>
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#aeb9b3]" htmlFor="email">Email Address</label>
                      <div className="relative">
                        <AppIcon name="mail" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b]" />
                        <input
                          name="email"
                          id="email"
                          type="email"
                          className="input-glass w-full pl-10 pr-4 py-2.5 rounded-lg text-white text-sm"
                          placeholder="name@company.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-[#aeb9b3]" htmlFor="password">Password</label>
                        <button type="button" onClick={() => setAuthModal("forgot")} className="text-[11px] text-emerald-400 hover:underline">
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <AppIcon name="lock" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b]" />
                        <input
                          name="password"
                          id="password"
                          type="password"
                          className="input-glass w-full pl-10 pr-4 py-2.5 rounded-lg text-white text-sm"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                    </div>
                    {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      {busy ? "Signing in..." : <>Log In <AppIcon name="login" className="w-4 h-4" /></>}
                    </button>
                  </form>
                  <p className="text-xs text-[#8a9790] text-center">
                    Don&apos;t have an account?{" "}
                    <button onClick={() => router.push("/login?signup=true")} className="text-emerald-400 font-medium hover:underline">Sign Up</button>
                  </p>
                </div>
              )}

              {authModal === "forgot" && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="font-heading text-xl font-semibold text-white">Reset Password</h2>
                    <p className="text-[#8a9790] text-xs mt-1">Enter your email to receive a 6-digit verification code.</p>
                  </div>
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#aeb9b3]" htmlFor="recovery-email">Email Address</label>
                      <div className="relative">
                        <AppIcon name="mail" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b]" />
                        <input name="email" id="recovery-email" type="email" className="input-glass w-full pl-10 pr-4 py-2.5 rounded-lg text-white text-sm" placeholder="name@company.com" required />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-lg bg-emerald-500 text-[#052e1e] font-semibold text-sm flex items-center justify-center gap-2">
                      Send Verification Code <AppIcon name="send" className="w-4 h-4" />
                    </button>
                  </form>
                  <button onClick={() => setAuthModal("login")} className="text-xs text-emerald-400 font-medium hover:underline block mx-auto">
                    Back to Log In
                  </button>
                </div>
              )}

              {authModal === "verify" && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="font-heading text-xl font-semibold text-white">Verify Identity</h2>
                    <p className="text-[#8a9790] text-xs mt-1">Enter the 6-digit code sent to your email.</p>
                  </div>
                  <form onSubmit={handleVerifySubmit} className="space-y-5">
                    <div className="flex justify-between gap-2">
                      {otp.map((digit, idx) => (
                        <input
                          key={idx}
                          id={`otp-${idx}`}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (/^\d?$/.test(val)) {
                              const nextOtp = [...otp];
                              nextOtp[idx] = val;
                              setOtp(nextOtp);
                              if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Backspace" && !otp[idx] && idx > 0) document.getElementById(`otp-${idx - 1}`)?.focus();
                          }}
                          className="w-11 h-13 bg-[#090d0b] border border-white/[0.12] rounded-lg text-center text-white font-semibold text-lg focus:border-emerald-500 outline-none"
                        />
                      ))}
                    </div>
                    <div className="text-center text-xs space-y-1.5">
                      <p className="text-[#8a9790]">
                        Resend OTP in <span className="text-white font-mono">{`00:${timer < 10 ? `0${timer}` : timer}`}</span>
                      </p>
                      <button
                        type="button"
                        disabled={timer > 0}
                        onClick={() => {
                          setTimer(45);
                          setOtp(["", "", "", "", "", ""]);
                        }}
                        className={`text-emerald-400 font-medium hover:underline ${timer > 0 ? "opacity-40 cursor-not-allowed" : ""}`}
                      >
                        Resend Code
                      </button>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-lg bg-emerald-500 text-[#052e1e] font-semibold text-sm flex items-center justify-center gap-2">
                      Verify &amp; Proceed <AppIcon name="check_circle" className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {authModal === "reset" && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="font-heading text-xl font-semibold text-white">Choose New Password</h2>
                    <p className="text-[#8a9790] text-xs mt-1">Enter a strong password of at least 8 characters.</p>
                  </div>
                  <form onSubmit={handleResetSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#aeb9b3]" htmlFor="new-pw">New Password</label>
                      <div className="relative">
                        <AppIcon name="lock" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b]" />
                        <input name="password" id="new-pw" type="password" className="input-glass w-full pl-10 pr-4 py-2.5 rounded-lg text-white text-sm" placeholder="••••••••" required />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-lg bg-emerald-500 text-[#052e1e] font-semibold text-sm flex items-center justify-center gap-2">
                      Reset Password <AppIcon name="lock_reset" className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
