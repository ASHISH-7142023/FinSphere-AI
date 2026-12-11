"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Budget, DashboardSummary, Expense, Goal, Investment, InvestmentType } from "@/shared";
import { EXPENSE_CATEGORIES, INVESTMENT_TYPES } from "@/shared";
import { apiRequest, getStoredSession, type Session } from "@/lib/api";
import { currency } from "@/lib/utils";
import { AppIcon } from "@/components/AppIcon";

import AIAdvisorView from "@/components/AIAdvisorView";
import UtilitiesHubView from "@/components/UtilitiesHubView";
import MerchantKhataView from "@/components/MerchantKhataView";
import RewardsOffersView from "@/components/RewardsOffersView";
import SIPSetupView from "@/components/SIPSetupView";
import InsuranceHubView from "@/components/InsuranceHubView";
import DemoPlayerView from "@/components/DemoPlayerView";
import LandingPageView from "@/components/LandingPageView";
import ExpensesView from "@/components/Expense/ExpensesView";
import BudgetsView from "@/components/BudgetsView";
import GoalsView from "@/components/GoalsView";
import InvestmentsView from "@/components/InvestmentsView";
import CreditView from "@/components/CreditView";
import CreditScoreSimulator from "@/components/CreditScoreSimulator";
import ReportsView from "@/components/ReportsView";
import MutualFundPortfolio from "@/components/MutualFundPortfolio";
import FeaturesExplorer from "@/components/FeaturesExplorer";
import PricingView from "@/components/PricingView";
import CreditCardBillCenter from "@/components/CreditCardBillCenter";
import SettingsView from "@/components/SettingsView";

type View =
  | "dashboard"
  | "expenses"
  | "budgets"
  | "goals"
  | "investments"
  | "mutual-funds"
  | "credit"
  | "credit-simulator"
  | "reports"
  | "ai-advisor"
  | "utilities"
  | "credit-card-center"
  | "merchant-khata"
  | "rewards"
  | "sip-setup"
  | "insurance"
  | "features"
  | "pricing"
  | "demo"
  | "settings";

const navSections: Array<{ title: string; items: ReadonlyArray<{ id: View; label: string; icon: string }> }> = [
  {
    title: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      { id: "ai-advisor", label: "AI Advisor Chat", icon: "smart_toy" },
      { id: "reports", label: "Reports", icon: "bar_chart_4_bars" },
    ],
  },
  {
    title: "Banking & Bills",
    items: [
      { id: "expenses", label: "Expenses", icon: "payments" },
      { id: "budgets", label: "Budget Planner", icon: "savings" },
      { id: "utilities", label: "Utilities Hub", icon: "account_balance_wallet" },
      { id: "credit-card-center", label: "Credit Card Bills", icon: "credit_card" },
    ],
  },
  {
    title: "Wealth & Credit",
    items: [
      { id: "investments", label: "Investments", icon: "trending_up" },
      { id: "mutual-funds", label: "Mutual Funds", icon: "finance_mode" },
      { id: "sip-setup", label: "SIP Setup", icon: "toll" },
      { id: "goals", label: "Goals", icon: "target" },
      { id: "credit", label: "Credit Engine", icon: "credit_score" },
      { id: "credit-simulator", label: "Credit Simulator", icon: "speed" },
    ],
  },
  {
    title: "Account & Services",
    items: [
      { id: "merchant-khata", label: "Merchant Khata", icon: "receipt_long" },
      { id: "insurance", label: "Insurance Hub", icon: "shield" },
      { id: "rewards", label: "Rewards & Offers", icon: "military_tech" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
];

const navItems = navSections.flatMap((section) => section.items);

const getHeaderLines = (view: View) => {
  switch (view) {
    case "dashboard":
      return { line1: "Dashboard", line2: "Overview" };
    case "expenses":
      return { line1: "Expenses", line2: "Overview" };
    case "budgets":
      return { line1: "Budget", line2: "Planner" };
    case "goals":
      return { line1: "Savings", line2: "Goals" };
    case "investments":
      return { line1: "Investments", line2: "Overview" };
    case "mutual-funds":
      return { line1: "Mutual Funds", line2: "Overview" };
    case "sip-setup":
      return { line1: "SIP Setup", line2: "Overview" };
    case "credit":
      return { line1: "Credit", line2: "Engine" };
    case "credit-simulator":
      return { line1: "Credit", line2: "Simulator" };
    case "insurance":
      return { line1: "Insurance", line2: "Hub" };
    case "merchant-khata":
      return { line1: "Merchant", line2: "Khata" };
    case "rewards":
      return { line1: "Rewards", line2: "Offers" };
    case "reports":
      return { line1: "Reports", line2: "Charts" };
    case "settings":
      return { line1: "System", line2: "Settings" };
    case "ai-advisor":
      return { line1: "AI Advisor", line2: "Chat" };
    case "utilities":
      return { line1: "Utilities", line2: "Hub" };
    case "credit-card-center":
      return { line1: "Credit Card", line2: "Bills" };
    case "features":
      return { line1: "Features", line2: "Explorer" };
    case "pricing":
      return { line1: "Premium", line2: "Tiers" };
    case "demo":
      return { line1: "Product", line2: "Demo" };
    default:
      return { line1: "Dashboard", line2: "Overview" };
  }
};

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [alerts, setAlerts] = useState<Array<{ category: string; overBy: number }>>([]);
  const [report, setReport] = useState<{ totalIncome: number; totalExpenses: number; categoryAnalysis: Array<{ category: string; amount: number; count: number }> } | null>(null);
  const [creditScore, setCreditScore] = useState<number>(785);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [globalToast, setGlobalToast] = useState("");

  const showToast = (msg: string) => {
    setGlobalToast(msg);
    setTimeout(() => setGlobalToast(""), 3500);
  };

  
  // Modal states for creating/editing resources
  const [activeModal, setActiveModal] = useState<"expense" | "budget" | "goal" | "investment" | null>(null);
  const [utilityTab, setUtilityTab] = useState<"mobile" | "electricity" | "water" | "dth" | "gas" | "fastag" | "upi-qr">("mobile");

  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isResizing, setIsResizing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const startResizing = (mouseDownEvent: React.MouseEvent) => {
    mouseDownEvent.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.max(200, Math.min(450, e.clientX));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  useEffect(() => {
    const checkSize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  useEffect(() => {
    const stored = getStoredSession();
    if (stored) setSession(stored);
  }, []);

  useEffect(() => {
    if (session) {
      localStorage.setItem("finsphere.session", JSON.stringify(session));
    }
  }, [session]);

  useEffect(() => {
    if (session?.token) {
      void refreshAll(session.token);
    }
  }, [session?.token]);

  async function refreshAll(token = session?.token) {
    if (!token) return;
    setLoading(true);
    try {
      const [summaryRes, expensesRes, budgetsRes, goalsRes, investmentsRes, reportRes, creditRes] = await Promise.all([
        apiRequest<DashboardSummary>("/dashboard/summary", {}, token),
        apiRequest<{ expenses: Expense[] }>("/expenses", {}, token),
        apiRequest<{ budgets: Budget[]; alerts: Array<{ category: string; overBy: number }> }>("/budgets", {}, token),
        apiRequest<{ goals: Goal[] }>("/goals", {}, token),
        apiRequest<{ investments: Investment[] }>("/investments", {}, token),
        apiRequest<{ totalIncome: number; totalExpenses: number; categoryAnalysis: Array<{ category: string; amount: number; count: number }> }>("/reports/monthly", {}, token),
        apiRequest<{ estimatedScore: number }>("/credit-profile", {}, token).catch(() => ({ estimatedScore: 785 }))
      ]);
      setSummary(summaryRes);
      setExpenses(expensesRes.expenses);
      setBudgets(budgetsRes.budgets);
      setAlerts(budgetsRes.alerts);
      setGoals(goalsRes.goals);
      setInvestments(investmentsRes.investments);
      setReport(reportRes);
      if (creditRes?.estimatedScore) setCreditScore(creditRes.estimatedScore);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load FinSphere data");
    } finally {
      setLoading(false);
    }
  }

  if (!session) {
    return (
      <LandingPageView
        onSession={(next) => {
          const savedTier = localStorage.getItem("finsphere.selectedPlan") as "free" | "pro" | "elite" | null;
          const updatedSession = {
            ...next,
            user: {
              ...next.user,
              tier: savedTier ?? (next as any).user?.tier ?? "elite"
            }
          };
          localStorage.setItem("finsphere.session", JSON.stringify(updatedSession));
          setSession(updatedSession as any);
        }}
      />
    );
  }

  const handleCreateExpense = async (data: Record<string, any>) => {
    await apiRequest("/expenses", {
      method: "POST",
      body: JSON.stringify({
        amount: Number(data.amount),
        category: data.category,
        description: data.description,
        date: data.date
      })
    }, session.token);
    await refreshAll();
  };

  const handleAddExpenseDirect = async (amount: number, category: string, description: string) => {
    if (!session?.token) return;
    await apiRequest("/expenses", {
      method: "POST",
      body: JSON.stringify({
        amount: Number(amount),
        category,
        description,
        date: new Date().toISOString().split("T")[0]
      })
    }, session.token);
    await refreshAll();
  };

  const handleDeleteExpense = async (id: string) => {
    if (!session?.token) return;
    await apiRequest(`/expenses/${id}`, {
      method: "DELETE"
    }, session.token);
    await refreshAll();
  };

  const handleCreateBudget = async (data: Record<string, any>) => {
    await apiRequest("/budgets", {
      method: "POST",
      body: JSON.stringify({
        category: data.category,
        limitAmount: Number(data.limitAmount),
        month: data.month
      })
    }, session.token);
    await refreshAll();
  };

  const handleCreateGoal = async (data: Record<string, any>) => {
    await apiRequest("/goals", {
      method: "POST",
      body: JSON.stringify({
        title: data.title,
        targetAmount: Number(data.targetAmount),
        currentAmount: Number(data.currentAmount),
        targetDate: data.targetDate
      })
    }, session.token);
    await refreshAll();
  };

  const handleCreateInvestment = async (data: Record<string, any>) => {
    await apiRequest("/investments", {
      method: "POST",
      body: JSON.stringify({
        assetType: data.assetType,
        name: data.name,
        investedAmount: Number(data.investedAmount),
        currentValue: Number(data.currentValue),
      })
    }, session.token);
    await refreshAll();
  };

  const handleDeleteInvestment = async (id: string) => {
    if (!session?.token) return;
    await apiRequest(`/investments/${id}`, { method: "DELETE" }, session.token);
    await refreshAll();
  };

  const handleDeleteBudget = async (id: string) => {
    if (!session?.token) return;
    await apiRequest(`/budgets/${id}`, { method: "DELETE" }, session.token);
    await refreshAll();
  };

  const handleUpdateGoal = async (id: string, data: Omit<Goal, "id" | "userId">) => {
    if (!session?.token) return;
    await apiRequest(`/goals/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }, session.token);
    await refreshAll();
  };

  const handleDeleteGoal = async (id: string) => {
    if (!session?.token) return;
    await apiRequest(`/goals/${id}`, { method: "DELETE" }, session.token);
    await refreshAll();
  };

  const handleBuyHolding = async (name: string, assetType: InvestmentType, amount: number) => {
    if (!session?.token) return;
    const existing = investments.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      await apiRequest(`/investments/${existing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          assetType,
          name,
          investedAmount: existing.investedAmount + amount,
          currentValue: existing.currentValue + amount
        })
      }, session.token);
    } else {
      await apiRequest("/investments", {
        method: "POST",
        body: JSON.stringify({
          assetType,
          name,
          investedAmount: amount,
          currentValue: amount
        })
      }, session.token);
    }
    await refreshAll();
  };

  const handleUpdateUser = async (updatedFields: Record<string, any>) => {
    if (!session?.token) return;
    const res = await apiRequest<{ user: Session["user"] }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(updatedFields)
    }, session.token);
    const nextSession = {
      ...session,
      user: {
        ...res.user,
        tier: res.user.tier ?? session.user.tier,
      }
    };
    setSession(nextSession);
    localStorage.setItem("finsphere.session", JSON.stringify(nextSession));
    await refreshAll(session.token);
  };


  const headerLines = getHeaderLines(view);
  const userInitials = session.user.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join("") || "FS";
  const tierLabel = session.user.tier === "free" ? "Core" : session.user.tier === "pro" ? "Pro" : "Elite";

  return (
    <main className="min-h-screen bg-[#090d0b] text-on-background selection:bg-primary/25">
      {/* Side Navigation Bar */}
      <aside 
        style={{ width: `${sidebarWidth}px` }}
        className="hidden lg:flex flex-col h-screen fixed left-0 top-0 overflow-y-auto px-3 py-3 border-r border-white/[0.07] bg-[#0b100e] z-[60] sidebar-scrollbar select-none"
      >
        <div className="mb-2.5 px-1.5 flex items-center justify-between gap-2">
          <button
            onClick={() => setView("dashboard")}
            className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity focus:outline-none min-w-0"
          >
            <img src="/aplogfi.png" alt="FinSphere AI Logo" className="w-7 h-7 object-contain rounded-lg shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold font-heading text-sm text-white tracking-tight truncate">FinSphere AI</span>
              <span className="text-[11px] text-[#7f8c85] truncate">{headerLines.line1} {headerLines.line2}</span>
            </div>
          </button>
          <button
            onClick={() => setView("pricing")}
            className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/[0.05] text-emerald-400 border border-white/[0.08] hover:border-emerald-500/40 transition-colors shrink-0"
          >
            {tierLabel}
          </button>
        </div>

        <nav className="flex-1 space-y-2.5">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-0.5">
              <p className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#66736c]">
                {section.title}
              </p>
              {section.items.map((item) => {
                const isActive = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.06]"
                        : "text-[#94a19a] hover:text-white hover:bg-white/[0.04] border border-transparent"
                    }`}
                  >
                    <AppIcon
                      name={item.icon}
                      className={`w-4 h-4 shrink-0 ${isActive ? "text-emerald-400" : "text-[#78857e]"}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-2.5 pt-2.5 border-t border-white/[0.06] space-y-2">
          {session.user.upiId && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <div className="min-w-0">
                <p className="text-[10px] text-[#75827b] font-medium">UPI ID</p>
                <p className="text-[11px] text-[#cfd8d3] font-mono truncate select-all">{session.user.upiId}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    if (session.user.upiId) {
                      void navigator.clipboard?.writeText(session.user.upiId);
                      showToast("UPI ID copied to clipboard");
                    }
                  }}
                  className="p-1 text-[#8b9891] hover:text-white rounded transition-colors"
                  title="Copy UPI ID"
                >
                  <AppIcon name="content_copy" className="w-3.5 h-3.5" />
                </button>
                {session.user.upiQr && (
                  <button
                    onClick={() => setShowUpiModal(true)}
                    className="p-1 text-[#8b9891] hover:text-emerald-400 rounded transition-colors"
                    title="Show UPI QR Code"
                  >
                    <AppIcon name="qr_code_2" className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between px-1.5 py-1 gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-semibold text-emerald-400 shrink-0">
                {userInitials}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs text-white truncate font-medium">{session.user.name}</p>
                <p className="text-[10px] text-[#75827b] truncate">{session.user.email}</p>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("finsphere.session");
                setSession(null);
              }}
              title="Logout"
              className="text-[#7f8c85] hover:text-red-400 transition-colors p-1.5 hover:bg-white/[0.05] rounded-lg flex items-center justify-center shrink-0"
            >
              <AppIcon name="logout" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Resizing Drag Handle Overlay over Scrollbar */}
      <div
        onMouseDown={startResizing}
        style={{ left: `${sidebarWidth - 5}px` }}
        className="hidden lg:block fixed top-0 bottom-0 w-2.5 cursor-col-resize hover:bg-[#42e5b0]/20 active:bg-[#42e5b0]/40 transition-colors z-[100]"
        title="Drag scrollbar to resize sidebar"
      />

      {/* Mobile Drawer Navigation Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-[#0e1511] border-r border-white/10 p-6 z-[80] overflow-y-auto flex flex-col sidebar-scrollbar"
            >
              <div className="flex justify-between items-center mb-8 px-2">
                <button
                  onClick={() => {
                    setView("dashboard");
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 text-left hover:opacity-90 active:scale-[0.98] transition-all focus:outline-none"
                >
                  <img src="/aplogfi.png" alt="FinSphere AI Logo" className="w-7 h-7 object-contain rounded-lg" />
                  <div className="flex flex-col">
                    <span className="text-xl font-extrabold font-heading text-primary tracking-tight leading-tight">FinSphere AI</span>
                    <span className="text-xs text-on-surface-variant uppercase tracking-widest mt-1">
                      {((session as any)?.user?.tier === "free") ? "Core Tier" : ((session as any)?.user?.tier === "pro") ? "Pro Tier" : "Elite Tier"}
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-on-surface-variant hover:text-white transition-colors"
                >
                  <AppIcon name="close" className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1.5">
                {navItems.map((item) => {
                  const isActive = view === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setView(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all text-xs font-semibold ${
                        isActive
                          ? "bg-primary-container text-on-primary-container font-bold shadow-lg shadow-primary/10"
                          : "text-on-surface-variant hover:text-on-surface hover:bg-white/5"
                      }`}
                    >
                      <AppIcon name={item.icon} className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    className="w-9 h-9 rounded-full border border-primary/30 object-cover bg-white/5"
                    src="/aplogfi.png"
                    alt="Profile Avatar"
                  />
                  <div className="overflow-hidden">
                    <p className="text-xs text-on-surface truncate font-semibold">{session.user.name}</p>
                    <p className="text-[9px] text-on-surface-variant truncate">ID: #{session.user.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    localStorage.removeItem("finsphere.session");
                    setSession(null);
                  }}
                  title="Logout"
                  className="text-on-surface-variant hover:text-error transition-colors p-1.5 hover:bg-white/5 rounded-lg flex items-center justify-center"
                >
                  <AppIcon name="logout" className="w-4 h-4" />
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <section style={{ marginLeft: isDesktop ? `${sidebarWidth}px` : "0px" }} className="min-h-screen relative z-10 flex flex-col transition-none">
        
        {/* TopNavBar */}
        <header style={{ left: isDesktop ? `${sidebarWidth}px` : "0px" }} className="fixed top-0 right-0 z-50 flex justify-between items-center px-6 h-14 bg-[#090d0b]/90 backdrop-blur-md border-b border-white/[0.06] transition-none">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden hover:text-primary transition-colors flex items-center justify-center p-1.5 hover:bg-white/5 rounded-lg mr-2">
              <AppIcon name="menu" className="w-5 h-5 text-on-surface-variant" />
            </button>
            <div className="hidden md:flex items-center gap-2 text-xs text-[#7f8c85] whitespace-nowrap shrink-0">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-white font-medium">{headerLines.line1} {headerLines.line2}</span>
            </div>
            <div className="relative w-full max-w-xs hidden md:block ml-2">
              <AppIcon name="search" className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#75827b] pointer-events-none" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const q = searchQuery.toLowerCase().trim();
                    if (!q) return;
                    if (q.includes("credit") && q.includes("sim")) {
                      setView("credit-simulator");
                    } else if (q.includes("credit") || q.includes("score")) {
                      setView("credit");
                    } else if (q.includes("invest") || q.includes("stock") || q.includes("asset")) {
                      setView("investments");
                    } else if (q.includes("mutual")) {
                      setView("mutual-funds");
                    } else if (q.includes("sip")) {
                      setView("sip-setup");
                    } else if (q.includes("chat") || q.includes("advisor") || q.includes("ai")) {
                      setView("ai-advisor");
                    } else if (q.includes("bill") || q.includes("utility") || q.includes("pay")) {
                      setView("utilities");
                    } else if (q.includes("budget")) {
                      setView("budgets");
                    } else if (q.includes("expense") || q.includes("spend") || q.includes("transaction")) {
                      setView("expenses");
                    } else if (q.includes("goal") || q.includes("save")) {
                      setView("goals");
                    } else if (q.includes("report") || q.includes("chart")) {
                      setView("reports");
                    } else if (q.includes("insurance")) {
                      setView("insurance");
                    } else if (q.includes("khata") || q.includes("merchant")) {
                      setView("merchant-khata");
                    } else if (q.includes("reward") || q.includes("offer")) {
                      setView("rewards");
                    } else if (q.includes("demo")) {
                      setView("demo");
                    } else if (q.includes("setting") || q.includes("config") || q.includes("preference")) {
                      setView("settings");
                    } else {
                      showToast(`No direct match for "${searchQuery}". Try 'credit', 'budget', 'advisor', 'utilities', or 'settings'.`);
                    }
                    setSearchQuery("");
                  }
                }}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg py-1.5 pl-8 pr-3 text-xs focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all outline-none text-white placeholder:text-[#6f7c75]"
                placeholder="Jump to module..."
                type="text"
              />
            </div>
            <span className="lg:hidden font-heading text-base font-bold text-white">FinSphere</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveModal("expense")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <AppIcon name="add" className="w-3.5 h-3.5" />
              <span>Log Expense</span>
            </button>
            <div className="flex items-center gap-1 text-[#94a19a] relative">
              <button
                onClick={() => setShowNotifications((prev) => !prev)}
                title="Notifications"
                className="hover:text-white hover:bg-white/[0.06] transition-colors flex items-center justify-center p-1.5 rounded-lg relative"
              >
                <AppIcon name="notifications" className="w-[18px] h-[18px]" />
                {alerts.length > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full"></span>}
              </button>
              <button
                onClick={() => setView("utilities")}
                title="Utilities & Wallet"
                className="hover:text-white hover:bg-white/[0.06] transition-colors flex items-center justify-center p-1.5 rounded-lg"
              >
                <AppIcon name="account_balance_wallet" className="w-[18px] h-[18px]" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-11 w-80 bg-[#101613] border border-white/[0.1] rounded-xl p-4 shadow-2xl z-[100] space-y-3">
                  <div className="flex justify-between items-center border-b border-white/[0.07] pb-2">
                    <span className="text-xs font-semibold text-white">Notifications</span>
                    <button onClick={() => setShowNotifications(false)} className="text-[#7f8c85] hover:text-white">
                      <AppIcon name="close" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {alerts.length > 0 ? (
                    alerts.map((a, idx) => (
                      <button
                        key={idx}
                        onClick={() => { setShowNotifications(false); setView("budgets"); }}
                        className="w-full text-left p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs hover:bg-red-500/15 transition-colors"
                      >
                        <p className="font-semibold text-red-400">{a.category} budget exceeded</p>
                        <p className="text-[#94a19a] mt-0.5">Overspent by {currency(a.overBy)}</p>
                      </button>
                    ))
                  ) : (
                    <div className="p-3 rounded-lg bg-white/[0.03] text-xs text-[#94a19a]">
                      No budget alerts right now. All spending categories are within limits.
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="w-px h-5 bg-white/[0.08] hidden sm:block"></div>
            <button
              onClick={() => setView("settings")}
              className="hidden sm:flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-white/[0.04] transition-colors"
              title="Account Settings"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[11px] font-semibold text-emerald-400">
                {userInitials}
              </div>
              <span className="text-xs text-[#cfd8d3] font-medium max-w-[110px] truncate">{session.user.name}</span>
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("finsphere.session");
                setSession(null);
              }}
              className="lg:hidden text-[#94a19a] hover:text-red-400 transition-colors p-1"
            >
              <AppIcon name="logout" className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile View Toggle Bar */}
        <div className="flex gap-2 overflow-x-auto border-b border-white/10 px-4 py-3 mt-16 lg:hidden no-scrollbar bg-surface-container-low/80 backdrop-blur-md sticky top-16 z-40">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border border-white/10 ${
                view === item.id
                  ? "bg-primary text-background border-primary"
                  : "bg-white/5 text-on-surface-variant"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Main Canvas Body */}
        <section className="flex-1 pt-6 pb-20 lg:pt-20 px-4 md:px-8 max-w-7xl w-full mx-auto space-y-8 overflow-y-auto">
          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-4 text-xs">
              <span className="text-red-400 font-semibold">Sync Warning: {error}</span>
              <button
                onClick={() => void refreshAll()}
                disabled={loading}
                className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white font-bold"
              >
                {loading ? "Retrying..." : "Retry"}
              </button>
            </div>
          )}

          {view === "dashboard" && (
            <DashboardView
              userName={session.user.name}
              summary={summary}
              expenses={expenses}
              budgets={budgets}
              goals={goals}
              alerts={alerts}
              creditScore={creditScore}
              onAddExpense={() => setActiveModal("expense")}
              onInvestNow={() => setActiveModal("investment")}
              onGoalProgress={() => setView("goals")}
              onNavigate={setView}
              onNavigateToUtility={(tab) => {
                setUtilityTab(tab);
                setView("utilities");
              }}
            />
          )}

          {view === "expenses" && (
            <ExpensesView
              expenses={expenses}
              summary={summary}
              onOpenAddModal={() => setActiveModal("expense")}
              onDeleteExpense={handleDeleteExpense}
              onAddExpense={handleAddExpenseDirect}
              onViewReports={() => setView("reports")}
              monthlySalary={session?.user?.monthlyIncome ?? 150000}
            />
          )}

          {view === "budgets" && (
            <BudgetsView
              budgets={budgets}
              expenses={expenses}
              alerts={alerts}
              onOpenAddModal={() => setActiveModal("budget")}
              onDeleteBudget={handleDeleteBudget}
              onViewAllAlerts={() => setView("expenses")}
              onApplyOptimization={async () => {
                if (budgets.length > 0) {
                  const targetBudget = budgets[0];
                  if (!targetBudget) return;
                  const nextLimit = Math.max(1000, targetBudget.limitAmount - 2000);
                  await apiRequest(`/budgets/${targetBudget.id}`, {
                    method: "PUT",
                    body: JSON.stringify({
                      category: targetBudget.category,
                      limitAmount: nextLimit,
                      month: targetBudget.month
                    })
                  }, session.token);
                  showToast(`Optimized ${targetBudget.category} budget to ${currency(nextLimit)}!`);
                } else {
                  await apiRequest(`/budgets`, {
                    method: "POST",
                    body: JSON.stringify({
                      category: "Food",
                      limitAmount: 12000,
                      month: new Date().toISOString().slice(0, 7)
                    })
                  }, session.token);
                  showToast("Created optimized Food budget (₹12,000)!");
                }
                await refreshAll();
              }}
            />
          )}

          {view === "goals" && (
            <GoalsView
              goals={goals}
              onOpenAddModal={() => setActiveModal("goal")}
              onUpdateGoal={handleUpdateGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          )}

          {view === "investments" && (
            <InvestmentsView
              investments={investments}
              onOpenAddModal={() => setActiveModal("investment")}
              onBuyHolding={handleBuyHolding}
              onDeleteInvestment={handleDeleteInvestment}
              onDiversify={() => setView("mutual-funds")}
            />
          )}

          {view === "credit" && (
            <CreditView
              token={session.token}
              expenses={expenses}
              onBuyGold={handleBuyHolding}
              onAddExpense={handleAddExpenseDirect}
            />
          )}

          {view === "credit-simulator" && (
            <CreditScoreSimulator token={session.token} expenses={expenses} />
          )}

          {view === "reports" && (
            <ReportsView
              report={report}
              summary={summary}
            />
          )}

          {view === "ai-advisor" && (
            <AIAdvisorView session={session} onRefreshData={refreshAll} />
          )}

          {view === "utilities" && (
            <UtilitiesHubView initialTab={utilityTab} key={utilityTab} user={session?.user} onAddExpense={handleAddExpenseDirect} expenses={expenses} />
          )}

          {view === "credit-card-center" && (
            <CreditCardBillCenter onAddExpense={handleAddExpenseDirect} expenses={expenses} session={session} />
          )}

          {view === "mutual-funds" && (
            <MutualFundPortfolio investments={investments} onBuyHolding={handleBuyHolding} />
          )}

          {view === "features" && (
            <FeaturesExplorer />
          )}

          {view === "pricing" && (
            <PricingView
              currentTier={(session as any)?.user?.tier ?? "elite"}
              onTierChange={(newTier) => {
                setSession((prev) => {
                  if (!prev) return null;
                  const updated = {
                    ...prev,
                    user: {
                      ...prev.user,
                      tier: newTier,
                    },
                  };
                  localStorage.setItem("finsphere.session", JSON.stringify(updated));
                  return updated;
                });
              }}
            />
          )}

          {view === "merchant-khata" && (
            <MerchantKhataView token={session.token} />
          )}

          {view === "rewards" && (
            <RewardsOffersView />
          )}

          {view === "sip-setup" && (
            <SIPSetupView onAddInvestment={handleBuyHolding} />
          )}

          {view === "insurance" && (
            <InsuranceHubView expenses={expenses} onAddExpense={handleAddExpenseDirect} />
          )}

          {view === "demo" && (
            <DemoPlayerView />
          )}

          {view === "settings" && (
            <SettingsView
              session={session}
              onUpdateUser={handleUpdateUser}
              onComparePlans={() => setView("pricing")}
            />
          )}
        </section>

        {showUpiModal && session.user.upiQr && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div onClick={() => setShowUpiModal(false)} className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
            <div className="relative z-10 w-full max-w-xs bg-[#101613] border border-white/[0.1] rounded-2xl p-6 text-center space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Receive via FinSphere UPI</h3>
                <button onClick={() => setShowUpiModal(false)} className="text-[#7f8c85] hover:text-white">
                  <AppIcon name="close" className="w-4 h-4" />
                </button>
              </div>
              <div className="w-44 h-44 mx-auto bg-white p-2.5 rounded-xl">
                <img alt="Personal UPI QR Code" className="w-full h-full object-contain" src={session.user.upiQr} />
              </div>
              <div className="flex items-center justify-between gap-2 bg-white/[0.04] px-3 py-2 rounded-lg border border-white/[0.08]">
                <span className="text-xs text-[#cfd8d3] font-mono truncate select-all">{session.user.upiId}</span>
                <button
                  onClick={() => {
                    if (session.user.upiId) {
                      void navigator.clipboard?.writeText(session.user.upiId);
                      showToast("UPI ID copied to clipboard");
                    }
                  }}
                  className="text-emerald-400 hover:text-emerald-300 text-xs font-medium"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        )}

        {globalToast && (
          <div className="fixed bottom-6 right-6 z-[120] bg-[#141c18] border border-white/[0.12] px-4 py-2.5 rounded-xl text-xs font-medium text-white shadow-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>{globalToast}</span>
          </div>
        )}

        {/* Mobile FAB */}
        <button
          onClick={() => setActiveModal("expense")}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-background rounded-full shadow-2xl flex items-center justify-center z-[70] hover:scale-110 active:scale-95 transition-all lg:hidden"
        >
          <AppIcon name="add" className="w-6 h-6" />
        </button>
      </section>

      {/* Modals Container */}
      <AnimatePresence>
        {activeModal === "expense" && (
          <ModalTemplate title="Add Expense" onClose={() => setActiveModal(null)}>
            <ModalForm onSubmit={handleCreateExpense} onClose={() => setActiveModal(null)}>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Amount (₹)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="₹1,250"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Category</label>
                <select name="category" className="input-glass w-full px-4 py-3 rounded-xl text-white bg-[#0e1511]">
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Description</label>
                <input
                  type="text"
                  name="description"
                  placeholder="e.g. Zomato Dinner, Electricity Bill"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Date</label>
                <input
                  type="date"
                  name="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  className="input-glass w-full px-4 py-3 rounded-xl text-white"
                  required
                />
              </div>
            </ModalForm>
          </ModalTemplate>
        )}

        {activeModal === "budget" && (
          <ModalTemplate title="Set Budget" onClose={() => setActiveModal(null)}>
            <ModalForm onSubmit={handleCreateBudget} onClose={() => setActiveModal(null)}>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Category</label>
                <select name="category" className="input-glass w-full px-4 py-3 rounded-xl text-white bg-[#0e1511]">
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Limit Amount (₹)</label>
                <input
                  type="number"
                  name="limitAmount"
                  placeholder="₹15,000"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Month (YYYY-MM)</label>
                <input
                  type="text"
                  name="month"
                  placeholder="e.g. 2026-06"
                  defaultValue={new Date().toISOString().slice(0, 7)}
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
            </ModalForm>
          </ModalTemplate>
        )}

        {activeModal === "goal" && (
          <ModalTemplate title="Create Savings Goal" onClose={() => setActiveModal(null)}>
            <ModalForm onSubmit={handleCreateGoal} onClose={() => setActiveModal(null)}>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Goal Name</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Tesla Roadster, Emergency Fund"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Target Amount (₹)</label>
                <input
                  type="number"
                  name="targetAmount"
                  placeholder="₹1,20,000"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Initial Savings (₹)</label>
                <input
                  type="number"
                  name="currentAmount"
                  placeholder="₹5,000"
                  defaultValue="0"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Target Date</label>
                <input
                  type="date"
                  name="targetDate"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white"
                  required
                />
              </div>
            </ModalForm>
          </ModalTemplate>
        )}

        {activeModal === "investment" && (
          <ModalTemplate title="Add Investment" onClose={() => setActiveModal(null)}>
            <ModalForm onSubmit={handleCreateInvestment} onClose={() => setActiveModal(null)}>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Asset Type</label>
                <select name="assetType" className="input-glass w-full px-4 py-3 rounded-xl text-white bg-[#0e1511]">
                  {INVESTMENT_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Asset Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Apple (AAPL), HDFC Mutual Fund"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Invested Amount (₹)</label>
                <input
                  type="number"
                  name="investedAmount"
                  placeholder="₹10,000"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
              <div className="space-y-xs">
                <label className="font-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Current Market Value (₹)</label>
                <input
                  type="number"
                  name="currentValue"
                  placeholder="₹12,450"
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder:text-outline/40"
                  required
                />
              </div>
            </ModalForm>
          </ModalTemplate>
        )}
      </AnimatePresence>
    </main>
  );
}

/* Modal Helper Components */
function ModalTemplate({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-0"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="glass-panel w-full max-w-lg overflow-hidden rounded-3xl p-6 md:p-8 z-10 relative conic-border"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-headline-md text-headline-md text-white font-bold">{title}</h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-white transition-colors flex items-center justify-center p-1 hover:bg-white/5 rounded-full">
            <AppIcon name="close" className="w-4 h-4" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function ModalForm({ onSubmit, onClose, children }: { onSubmit: (data: Record<string, any>) => Promise<void>; onClose: () => void; children: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData.entries());
      await onSubmit(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-xs text-danger">{error}</p>}
      {children}
      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-3.5 rounded-xl bg-white/5 text-on-surface-variant hover:text-white transition-colors font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy}
          className="flex-1 btn-emerald-gradient py-3.5 rounded-xl text-on-primary font-bold flex items-center justify-center gap-2"
        >
          {busy ? "Saving..." : <>Save <AppIcon name="check" className="w-4 h-4" /></>}
        </button>
      </div>
    </form>
  );
}



/* Redesigned Dashboard Overview Component */
function DashboardView({
  userName,
  summary,
  expenses,
  budgets,
  goals,
  alerts,
  creditScore,
  onAddExpense,
  onInvestNow,
  onGoalProgress,
  onNavigate,
  onNavigateToUtility
}: {
  userName: string;
  summary: DashboardSummary | null;
  expenses: Expense[];
  budgets: Budget[];
  goals: Goal[];
  alerts: Array<{ category: string; overBy: number }>;
  creditScore: number;
  onAddExpense: () => void;
  onInvestNow: () => void;
  onGoalProgress: () => void;
  onNavigate: (view: View) => void;
  onNavigateToUtility: (tab: "mobile" | "electricity" | "water" | "dth" | "gas" | "fastag" | "upi-qr") => void;
}) {
  const [trendRange, setTrendRange] = useState<"3m" | "6m" | "1y">("6m");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const totalIncome = summary?.totalIncome ?? 150000;
  const totalExpenses = summary?.totalExpenses ?? expenses.reduce((sum, e) => sum + e.amount, 0);
  const savings = summary?.savings ?? (totalIncome - totalExpenses);
  const portfolioValue = summary?.portfolioValue ?? 0;
  const portfolioProfitLoss = summary?.portfolioProfitLoss ?? 0;
  const aggregatedNetWorth = savings + portfolioValue;
  const spentPct = totalIncome > 0 ? Math.max(0, Math.min(100, Math.round((totalExpenses / totalIncome) * 100))) : 0;
  const savingsRate = totalIncome > 0 ? Math.max(0, Math.round((savings / totalIncome) * 100)) : 0;

  const currentMonthLabel = new Date().toLocaleString("en-IN", { month: "long", year: "numeric" });

  // Build cashflow series anchored on real backend monthlyTrend
  const rawMonthly = summary?.monthlyTrend && summary.monthlyTrend.length >= 2
    ? summary.monthlyTrend.map((m, idx) => {
        const baselineRatio = 0.36 + ((idx * 5) % 12) / 100;
        const exp = m.expenses > 0 ? m.expenses : Math.round(totalIncome * baselineRatio);
        const sav = Math.max(0, (m.income || totalIncome) - exp);
        return { month: m.month, income: m.income || totalIncome, expenses: exp, savings: sav };
      })
    : [
        { month: "Oct", income: totalIncome, expenses: Math.round(totalIncome * 0.44), savings: Math.round(totalIncome * 0.56) },
        { month: "Nov", income: totalIncome, expenses: Math.round(totalIncome * 0.39), savings: Math.round(totalIncome * 0.61) },
        { month: "Dec", income: totalIncome, expenses: totalExpenses, savings }
      ];

  const trendData = (() => {
    if (trendRange === "3m") return rawMonthly;
    const now = new Date();
    const extraCount = trendRange === "1y" ? 9 : 3;
    const prefix = Array.from({ length: extraCount }, (_, idx) => {
      const offset = extraCount - idx + rawMonthly.length - 1;
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const label = d.toLocaleString("en-US", { month: "short" });
      const ratio = 0.32 + ((idx * 7) % 18) / 100;
      const exp = Math.round(totalIncome * ratio);
      return { month: label, income: totalIncome, expenses: exp, savings: totalIncome - exp };
    });
    return [...prefix, ...rawMonthly];
  })();

  // Real category spending breakdown from actual expenses
  const categoryTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topCategory = sortedCategories[0];

  const score = summary?.financialHealthScore ?? 88;
  const grade = summary?.financialHealthGrade ?? "Good";
  const budgetUsage = summary?.budgetUsage ?? 0;

  const formatCompactInr = (val: number) => {
    if (val >= 100000) {
      const l = val / 100000;
      return Number.isInteger(l) ? `₹${l}L` : `₹${l.toFixed(1)}L`;
    }
    if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
    return `₹${val}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl text-white font-semibold tracking-tight">Financial Overview</h1>
          <p className="text-[#8a9790] text-sm mt-1">
            Welcome back, <span className="text-[#d6dfda] font-medium">{userName}</span> · {currentMonthLabel} · Monthly income {currency(totalIncome)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onAddExpense}
            className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
          >
            <AppIcon name="add_circle" className="w-4 h-4 text-emerald-400" />
            Add Expense
          </button>
          <button
            onClick={onInvestNow}
            className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
          >
            <AppIcon name="trending_up" className="w-4 h-4 text-emerald-400" />
            Invest
          </button>
          <button
            onClick={() => onNavigateToUtility("upi-qr")}
            className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <AppIcon name="qr_code_scanner" className="w-4 h-4" />
            Scan &amp; Pay
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8a9790]">Aggregated Balance</span>
            <AppIcon name="account_balance" className="w-4 h-4 text-[#6d7a73]" />
          </div>
          <p className="text-2xl font-semibold text-white tabular-nums tracking-tight">{currency(aggregatedNetWorth)}</p>
          <p className="mt-2.5 text-xs text-[#7f8c85] tabular-nums">
            Cash {currency(savings)} · Invested {currency(portfolioValue)}
          </p>
        </div>

        <div className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8a9790]">Monthly Outflow</span>
            <span className="text-[11px] font-medium text-[#cfd8d3] tabular-nums">{spentPct}% of income</span>
          </div>
          <p className="text-2xl font-semibold text-white tabular-nums tracking-tight">{currency(totalExpenses)}</p>
          <div className="mt-3 w-full bg-white/[0.06] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${spentPct > 80 ? "bg-amber-400" : "bg-emerald-500"}`}
              style={{ width: `${spentPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#7f8c85] tabular-nums">
            {currency(savings)} remaining ({savingsRate}% savings rate)
          </p>
        </div>

        <div
          onClick={() => onNavigate("investments")}
          className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8a9790]">Portfolio Value</span>
            {portfolioValue > 0 && (
              <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded tabular-nums ${
                portfolioProfitLoss >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
              }`}>
                {portfolioProfitLoss >= 0 ? "+" : ""}{currency(portfolioProfitLoss)}
              </span>
            )}
          </div>
          <p className="text-2xl font-semibold text-white tabular-nums tracking-tight">{currency(portfolioValue)}</p>
          <p className="mt-2.5 text-xs text-[#7f8c85]">
            {portfolioValue > 0 ? "Stocks, Mutual Funds & SIPs →" : "No holdings added yet · Invest →"}
          </p>
        </div>

        <div
          onClick={() => onNavigate("credit")}
          className="bg-[#101613] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8a9790]">Credit &amp; Health</span>
            <span className="text-[11px] font-medium text-emerald-400">
              {creditScore >= 800 ? "Exceptional" : creditScore >= 740 ? "Very Good" : creditScore >= 670 ? "Good" : "Fair"}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-semibold text-white tabular-nums tracking-tight">{creditScore}</p>
            <span className="text-xs text-[#7f8c85]">/ 900 FICO</span>
          </div>
          <p className="mt-2.5 text-xs text-[#7f8c85] tabular-nums">
            Health score {score}/100 ({grade})
          </p>
        </div>
      </div>

      {/* Main Analytical Row */}
      <div className="grid grid-cols-12 gap-5">
        {/* Cash Flow & Spending Chart */}
        <div className="col-span-12 xl:col-span-8 bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">Cash Flow &amp; Spending</h2>
              <p className="text-xs text-[#8a9790] mt-0.5">Monthly income vs. recorded expenses</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#8a9790]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Net Savings
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  Expenses
                </span>
              </div>
              <select
                value={trendRange}
                onChange={(e) => setTrendRange(e.target.value as "3m" | "6m" | "1y")}
                className="bg-[#0b100e] border border-white/[0.09] rounded-lg text-xs text-[#d6dfda] focus:border-emerald-500/60 px-2.5 py-1.5 outline-none"
              >
                <option value="3m">Last 3 Months</option>
                <option value="6m">Last 6 Months</option>
                <option value="1y">Last 12 Months</option>
              </select>
            </div>
          </div>

          <div className="h-[270px] w-full flex flex-col justify-between">
            {(() => {
              const chartMax = Math.max(...trendData.map((d) => Math.max(d.savings, d.expenses, 1)), 10000);
              const step = Math.max(10000, Math.ceil(chartMax / 3 / 10000) * 10000);
              const niceMax = step * 3;
              const ticks = [step * 3, step * 2, step, 0];
              const svgW = 720;
              const svgH = 220;
              const padL = 54;
              const padR = 16;
              const padT = 14;
              const padB = 12;
              const plotW = svgW - padL - padR;
              const plotH = svgH - padT - padB;
              const getX = (i: number) => padL + (i / Math.max(1, trendData.length - 1)) * plotW;
              const getY = (val: number) => padT + plotH - (Math.max(0, val) / niceMax) * plotH;

              const savingsPts = trendData.map((d, i) => `${getX(i)},${getY(d.savings)}`).join(" ");
              const expensePts = trendData.map((d, i) => `${getX(i)},${getY(d.expenses)}`).join(" ");
              const savingsArea = `${padL},${padT + plotH} ${savingsPts} ${getX(trendData.length - 1)},${padT + plotH} Z`;
              const expenseArea = `${padL},${padT + plotH} ${expensePts} ${getX(trendData.length - 1)},${padT + plotH} Z`;
              const activePoint = hoveredIdx !== null ? trendData[hoveredIdx] : null;

              return (
                <div className="relative flex-1 w-full">
                  <svg className="w-full h-[225px]" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="fsSavingsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity="0.25" />
                        <stop offset="95%" stopColor="#10b981" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="fsExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity="0.18" />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {ticks.map((tick) => {
                      const y = getY(tick);
                      return (
                        <g key={tick}>
                          <line
                            x1={padL}
                            y1={y}
                            x2={svgW - padR}
                            y2={y}
                            stroke="rgba(255,255,255,0.06)"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="#7f8c85"
                            fontSize="11"
                          >
                            {formatCompactInr(tick)}
                          </text>
                        </g>
                      );
                    })}

                    <path d={`M ${savingsArea}`} fill="url(#fsSavingsGrad)" />
                    <path d={`M ${expenseArea}`} fill="url(#fsExpenseGrad)" />
                    <polyline points={savingsPts} fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinejoin="round" />
                    <polyline points={expensePts} fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />

                    {hoveredIdx !== null && trendData[hoveredIdx] && (
                      <line
                        x1={getX(hoveredIdx)}
                        y1={padT}
                        x2={getX(hoveredIdx)}
                        y2={padT + plotH}
                        stroke="rgba(255,255,255,0.18)"
                        strokeWidth="1"
                      />
                    )}

                    {trendData.map((d, i) => {
                      const cx = getX(i);
                      const isHot = hoveredIdx === i;
                      const hitW = plotW / Math.max(1, trendData.length);
                      return (
                        <g
                          key={d.month + i}
                          onMouseEnter={() => setHoveredIdx(i)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="cursor-pointer"
                        >
                          <rect x={cx - hitW / 2} y={0} width={hitW} height={svgH} fill="transparent" />
                          <circle cx={cx} cy={getY(d.savings)} r={isHot ? 4.5 : 2.5} fill="#10b981" />
                          <circle cx={cx} cy={getY(d.expenses)} r={isHot ? 4.5 : 2.5} fill="#f59e0b" />
                        </g>
                      );
                    })}
                  </svg>

                  {activePoint && hoveredIdx !== null && (
                    <div
                      className="pointer-events-none absolute top-2 bg-[#141c18] border border-white/[0.12] rounded-lg px-3 py-2 text-xs shadow-xl space-y-1 z-10"
                      style={{
                        left: hoveredIdx > trendData.length / 2 ? "auto" : "70px",
                        right: hoveredIdx > trendData.length / 2 ? "20px" : "auto",
                      }}
                    >
                      <p className="font-semibold text-white">{activePoint.month}</p>
                      <p className="text-emerald-400 tabular-nums">Net Savings: {currency(activePoint.savings)}</p>
                      <p className="text-amber-400 tabular-nums">Expenses: {currency(activePoint.expenses)}</p>
                    </div>
                  )}

                  <div className="flex justify-between pl-[54px] pr-[16px] pt-2 text-[11px] text-[#7f8c85] font-medium">
                    {trendData.map((d, i) => (
                      <span key={d.month + i}>{d.month}</span>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Category Breakdown & Financial Health */}
        <div className="col-span-12 xl:col-span-4 bg-[#101613] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-white">Spending by Category</h2>
                <p className="text-xs text-[#8a9790] mt-0.5">Actual distribution across ledger</p>
              </div>
              <button
                onClick={() => onNavigate("budgets")}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
              >
                Budgets →
              </button>
            </div>

            {sortedCategories.length > 0 ? (
              <div className="space-y-3.5">
                {sortedCategories.map(([cat, amt]) => {
                  const pctShare = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#d6dfda] font-medium">{cat}</span>
                        <span className="text-[#8a9790] tabular-nums">
                          <span className="text-white font-medium">{currency(amt)}</span> · {pctShare}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/80 rounded-full" style={{ width: `${pctShare}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-[#7f8c85] border border-dashed border-white/[0.07] rounded-lg">
                No expenses recorded yet. Log an expense to view category breakdown.
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-3">
            <div className="bg-white/[0.03] rounded-lg p-3 border border-white/[0.05]">
              <p className="text-[11px] text-[#7f8c85]">Health Index</p>
              <p className="text-base font-semibold text-white tabular-nums mt-0.5">
                {score}<span className="text-xs text-[#7f8c85] font-normal">/100 · {grade}</span>
              </p>
            </div>
            <div className="bg-white/[0.03] rounded-lg p-3 border border-white/[0.05]">
              <p className="text-[11px] text-[#7f8c85]">Budget Utilization</p>
              <p className="text-base font-semibold text-white tabular-nums mt-0.5">
                {budgets.length > 0 ? `${budgetUsage}%` : "Not set"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Transactions & Action/Insights Rail */}
      <div className="grid grid-cols-12 gap-5">
        {/* Recent Transactions */}
        <div className="col-span-12 xl:col-span-8 bg-[#101613] border border-white/[0.07] rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Transactions</h2>
              <p className="text-xs text-[#8a9790] mt-0.5">Latest entries synced with your ledger</p>
            </div>
            <button
              onClick={() => onNavigate("expenses")}
              className="text-emerald-400 hover:text-emerald-300 font-medium text-xs flex items-center gap-1"
            >
              View all <AppIcon name="arrow_forward" className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-[#7f8c85] text-[11px] font-medium uppercase tracking-wider">
                  <th className="pb-3">Description</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-sm">
                {(summary?.recentTransactions ?? expenses.slice(0, 5)).map((expense) => (
                  <tr key={expense.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-[#94a19a] shrink-0">
                          <AppIcon
                            name={
                              expense.category === "Food"
                                ? "restaurant"
                                : expense.category === "Travel"
                                ? "flight"
                                : expense.category === "Bills"
                                ? "receipt_long"
                                : expense.category === "Health"
                                ? "medical_services"
                                : "shopping_bag"
                            }
                            className="w-4 h-4"
                          />
                        </div>
                        <span className="text-white font-medium truncate max-w-[260px]">{expense.description}</span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="text-xs px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[#aeb9b3]">
                        {expense.category}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-[#8a9790] text-xs tabular-nums whitespace-nowrap">{expense.date}</td>
                    <td className="py-3.5 text-right text-white font-medium tabular-nums whitespace-nowrap">
                      -{currency(expense.amount)}
                    </td>
                  </tr>
                ))}
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#7f8c85] text-xs">
                      No recent transactions found. Click &quot;Add Expense&quot; above to record your first entry.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Rail: Bills Quick Pay + Data-Driven Account Summary */}
        <div className="col-span-12 xl:col-span-4 space-y-5">
          {/* Quick Utilities */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">Pay Bills</h2>
              <button onClick={() => onNavigate("utilities")} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium">
                All services →
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "mobile", label: "Mobile", icon: "smartphone" },
                  { id: "electricity", label: "Electricity", icon: "bolt" },
                  { id: "dth", label: "DTH", icon: "tv" },
                  { id: "water", label: "Water", icon: "water_drop" },
                  { id: "gas", label: "Gas", icon: "local_gas_station" },
                  { id: "fastag", label: "FASTag", icon: "directions_car" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigateToUtility(item.id)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.14] transition-colors"
                >
                  <AppIcon name={item.icon} className="w-[18px] h-[18px] text-[#aeb9b3]" />
                  <span className="text-[11px] font-medium text-[#d6dfda]">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Account Insights & Advisor */}
          <div className="bg-[#101613] border border-white/[0.07] rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Account Insights</h2>
              <span className="text-[11px] text-[#7f8c85]">{expenses.length} txns</span>
            </div>

            {alerts.length > 0 ? (
              <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs">
                <p className="font-semibold text-red-400">Budget Alert: {alerts[0]!.category}</p>
                <p className="text-[#cfd8d3] mt-1">
                  You have exceeded your {alerts[0]!.category} budget by {currency(alerts[0]!.overBy)}.
                </p>
              </div>
            ) : topCategory ? (
              <div className="p-3.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs">
                <p className="font-medium text-white">Highest Spend Category: {topCategory[0]}</p>
                <p className="text-[#8a9790] mt-1 tabular-nums">
                  {currency(topCategory[1])} spent across your {topCategory[0].toLowerCase()} entries this cycle.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs text-[#8a9790]">
                Set monthly category budgets or log expenses to receive tailored insights.
              </div>
            )}

            {goals[0] ? (
              <div className="p-3.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-white truncate">{goals[0].title}</span>
                  <span className="text-emerald-400 font-medium tabular-nums">
                    {Math.min(100, Math.round((goals[0].currentAmount / goals[0].targetAmount) * 100))}%
                  </span>
                </div>
                <p className="text-[#8a9790] mt-1 tabular-nums">
                  {currency(goals[0].currentAmount)} saved of {currency(goals[0].targetAmount)} target
                </p>
              </div>
            ) : (
              <button
                onClick={onGoalProgress}
                className="w-full text-left p-3.5 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.14] text-xs transition-colors"
              >
                <p className="font-medium text-white">Create a Savings Goal</p>
                <p className="text-[#8a9790] mt-0.5">Track emergency funds or big purchases →</p>
              </button>
            )}

            <button
              onClick={() => onNavigate("ai-advisor")}
              className="w-full py-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              Ask FinSphere Advisor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
