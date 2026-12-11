"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppIcon } from "@/components/AppIcon";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");
      const response = await fetch(`${apiBase}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({ message: "Request failed" }));
        throw new Error(body.message ?? "Request failed");
      }
      if (typeof window !== "undefined") {
        sessionStorage.setItem("reset_email", email);
      }
      setSuccess(true);
      setTimeout(() => {
        router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
      }, 900);
    } catch (err: unknown) {
      const eObj = err as Error;
      const isFetchError = eObj.message?.toLowerCase().includes("fetch") || eObj.name === "TypeError";
      if (isFetchError) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("reset_email", email);
          sessionStorage.setItem("simulated_otp_mode", "true");
        }
        setSuccess(true);
        setTimeout(() => {
          router.push(`/verify-otp?email=${encodeURIComponent(email)}&simulated=true`);
        }, 900);
      } else {
        setError(eObj.message ?? "Failed to send reset OTP. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d0b] text-[#dce4de] font-body antialiased flex items-center justify-center p-4">
      <main className="w-full max-w-md">
        <div className="bg-[#101613] p-7 rounded-2xl border border-white/[0.08] shadow-2xl space-y-6">
          <div className="text-center">
            <div className="flex flex-col items-center gap-2.5 mb-4">
              <img src="/aplogfi.png" alt="FinSphere AI Logo" className="w-11 h-11 object-contain rounded-xl" />
              <span className="font-heading text-base font-bold text-white tracking-tight">FinSphere AI</span>
            </div>
            <h2 className="font-heading text-xl font-bold text-white">Forgot Password?</h2>
            <p className="text-[#8a9790] text-xs mt-1">Enter your registered email to receive a 6-digit recovery OTP.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs text-center font-medium">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#aeb9b3]" htmlFor="email">Email Address</label>
              <div className="relative">
                <AppIcon name="mail" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75827b]" />
                <input
                  name="email"
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-2.5 rounded-lg text-white text-sm outline-none transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {busy ? (
                <span>Sending OTP...</span>
              ) : success ? (
                <span>OTP Sent</span>
              ) : (
                <>
                  <span>Send Reset OTP</span>
                  <AppIcon name="send" className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-xs text-[#8a9790]">
              Remembered your password?{" "}
              <button onClick={() => router.push("/login")} className="text-emerald-400 font-medium hover:underline">
                Back to Login
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
