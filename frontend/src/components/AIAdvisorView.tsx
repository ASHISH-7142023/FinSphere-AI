"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppIcon } from "./AppIcon";

interface Message {
  id: string;
  sender: "user" | "advisor";
  text: string;
  timestamp: string;
  insight?: {
    label: string;
    value: string;
    title: string;
    subtitle: string;
  };
  action?: {
    type: string;
    payload: any;
    executed?: boolean;
  };
}

export default function AIAdvisorView({ session, onRefreshData }: { session?: any; onRefreshData?: () => Promise<void> }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [executingId, setExecutingId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("finsphere.chat.history");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse chat history:", e);
      }
    } else {
      setMessages([
        {
          id: "init_1",
          sender: "advisor",
          text: "Hello! I am your FinSphere AI Strategist. Ask me about your budgets, emergency goals, investments, or how you can save tax this month.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("finsphere.chat.history", JSON.stringify(messages));
    }
  }, [messages]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: "init_1",
        sender: "advisor",
        text: "Hello! I am your FinSphere AI Strategist. Ask me about your budgets, emergency goals, investments, or how you can save tax this month.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    localStorage.removeItem("finsphere.chat.history");
    showToast("Conversation history cleared.");
  };

  const handleExecuteAction = async (msgId: string, action: { type: string; payload: any }) => {
    if (!session?.token) {
      showToast("Session token is required to execute actions.");
      return;
    }
    setExecutingId(msgId);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
      
      if (action.type === "SHIFT_BUDGET") {
        const { category, limitAmount } = action.payload;
        const listRes = await fetch(`${apiBase}/budgets`, {
          headers: { "Authorization": `Bearer ${session.token}` }
        });
        const listData = await listRes.json();
        const existing = listData?.budgets?.find((b: any) => b.category === category);
        
        let url = `${apiBase}/budgets`;
        let method = "POST";
        let body: any = { category, limitAmount: Number(limitAmount), month: new Date().toISOString().slice(0, 7) };
        
        if (existing) {
          url = `${apiBase}/budgets/${existing.id}`;
          method = "PUT";
        }
        
        const executeRes = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
          },
          body: JSON.stringify(body)
        });
        if (!executeRes.ok) throw new Error("Failed to execute budget action");
        showToast(`Successfully updated ${category} budget to ₹${limitAmount.toLocaleString()}!`);
      } 
      else if (action.type === "ADD_EXPENSE") {
        const { amount, category, description } = action.payload;
        const executeRes = await fetch(`${apiBase}/expenses`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
          },
          body: JSON.stringify({
            amount: Number(amount),
            category,
            description,
            date: new Date().toISOString().split("T")[0]
          })
        });
        if (!executeRes.ok) throw new Error("Failed to record transaction");
        showToast(`Logged transaction: ${description} (₹${amount})`);
      } 
      else if (action.type === "CREATE_GOAL") {
        const { title, targetAmount, currentAmount, targetDate } = action.payload;
        const executeRes = await fetch(`${apiBase}/goals`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
          },
          body: JSON.stringify({
            title,
            targetAmount: Number(targetAmount),
            currentAmount: Number(currentAmount),
            targetDate
          })
        });
        if (!executeRes.ok) throw new Error("Failed to set savings goal");
        showToast(`Created savings goal: ${title} for ₹${targetAmount.toLocaleString()}!`);
      } 
      else if (action.type === "MUTUAL_FUND_REBALANCE") {
        const listRes = await fetch(`${apiBase}/investments`, {
          headers: { "Authorization": `Bearer ${session.token}` }
        });
        const listData = await listRes.json();
        const investments = listData?.investments || [];
        
        const equityInv = investments.find((i: any) => i.assetType === "Mutual Fund" || i.assetType === "MutualFund" || i.name.toLowerCase().includes("equity"));
        if (equityInv) {
          const newCurrentValue = Math.max(0, Number(equityInv.currentValue) - 10000);
          const newInvestedAmount = Math.max(1, Number(equityInv.investedAmount) - 10000);
          await fetch(`${apiBase}/investments/${equityInv.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${session.token}`
            },
            body: JSON.stringify({
              assetType: equityInv.assetType === "MutualFund" ? "Mutual Fund" : equityInv.assetType,
              name: equityInv.name,
              investedAmount: newInvestedAmount,
              currentValue: newCurrentValue
            })
          });
        }
        
        const debtInv = investments.find((i: any) => i.assetType === "SIP" || i.name.toLowerCase().includes("debt"));
        if (debtInv) {
          await fetch(`${apiBase}/investments/${debtInv.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${session.token}`
            },
            body: JSON.stringify({
              assetType: debtInv.assetType,
              name: debtInv.name,
              investedAmount: Number(debtInv.investedAmount) + 10000,
              currentValue: Number(debtInv.currentValue) + 10000
            })
          });
        } else {
          await fetch(`${apiBase}/investments`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${session.token}`
            },
            body: JSON.stringify({
              assetType: "SIP",
              name: "Dynamic Debt Shield",
              investedAmount: 10000,
              currentValue: 10000
            })
          });
        }
        showToast("Rebalanced ₹10,000 to low-volatility Debt Shield!");
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId && m.action
            ? { ...m, action: { ...m.action, executed: true } }
            : m
        )
      );

      if (onRefreshData) {
        await onRefreshData();
      }
    } catch (err) {
      console.error(err);
      showToast("Error executing transaction action.");
    } finally {
      setExecutingId(null);
    }
  };

  const handleDownloadChat = () => {
    if (messages.length === 0) {
      showToast("No conversation history to download.");
      return;
    }
    const logText = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.sender === "user" ? "User" : "AI Advisor"}:\n${m.text}${
            m.insight
              ? `\nInsight [${m.insight.label}]: ${m.insight.value} - ${m.insight.title} (${m.insight.subtitle})`
              : ""
          }`
      )
      .join("\n\n========================================\n\n");
    const blob = new Blob([logText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finsphere_ai_chat_log_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend = inputText) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText("");
    setIsTyping(true);

    if (session?.token) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"}/advisor/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
          },
          body: JSON.stringify({ messages: nextMessages })
        });
        
        if (!response.ok) {
          throw new Error("Chat request failed");
        }

        const data = await response.json();
        setIsTyping(false);
        if (data?.message) {
          const advisorMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: "advisor",
            text: data.message.text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            insight: data.message.insight || undefined,
            action: data.message.action || undefined,
          };
          setMessages((prev) => [...prev, advisorMsg]);
          return;
        }
      } catch (err) {
        console.error("Backend chat failed, falling back to local fallback:", err);
      }
    }

    // Local simulation fallback
    setTimeout(() => {
      setIsTyping(false);
      let replyText = "I've analyzed your financial query. Let's optimize your tax brackets and allocation mix.";
      let insightData;
      let actionData;

      const lower = textToSend.toLowerCase();
      if (lower.includes("portfolio") || lower.includes("stock") || lower.includes("invest")) {
        replyText = "Your equity portfolio is currently showing a 62% concentration. I recommend rebalancing 5% into debt or bonds to buffer against index volatility.";
        insightData = {
          label: "Risk Index",
          value: "Balanced",
          title: "Volatility Rating",
          subtitle: "Optimized allocation",
        };
      } else if (lower.includes("tax") || lower.includes("save")) {
        replyText = "Using tax-loss harvesting, we can offset ₹8,200 in short-term capital gains by booking carry-forward losses this cycle. This will save ₹2,460.";
        insightData = {
          label: "Potential Saving",
          value: "₹2,460",
          title: "Direct Tax Saving",
          subtitle: "FY2026 Strategy",
        };
      } else if (lower.includes("budget") || lower.includes("expense")) {
        replyText = "Your food and entertainment spending is currently tracking 14% higher than your optimal target. Restricting dining out to twice a week will save ₹4,500/mo.";
        insightData = {
          label: "Monthly Buffer",
          value: "+₹4,500",
          title: "Budget Optimization",
          subtitle: "Available surplus",
        };
      }

      const advisorReply: Message = {
        id: (Date.now() + 1).toString(),
        sender: "advisor",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        insight: insightData,
        action: actionData,
      };

      setMessages((prev) => [...prev, advisorReply]);
    }, 1500);
  };

  const quickPrompts = [
    { text: "Analyze my portfolio risk", icon: "analytics" },
    { text: "Optimize my tax-loss harvesting", icon: "percent" },
    { text: "Set savings budget strategy", icon: "payments" },
    { text: "Detailed growth forecast", icon: "show_chart" },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-10rem)] w-full rounded-xl border border-white/[0.08] bg-[#101613] relative overflow-hidden">
      
      {/* Advisor Header */}
      <div className="px-5 py-3.5 border-b border-white/[0.07] flex items-center justify-between bg-[#0b100e]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center relative">
            <AppIcon name="smart_toy" className="w-5 h-5 text-emerald-400" />
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b100e]"></div>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-white leading-tight">FinSphere AI Strategist</h3>
            <span className="text-[11px] text-emerald-400 font-medium">Connected to live account ledger</span>
          </div>
        </div>
        <div className="flex gap-1.5">
          <button className="p-2 rounded-lg hover:bg-white/[0.06] text-[#8a9790] hover:text-white transition-colors" title="Clear History" onClick={handleClearHistory}>
            <AppIcon name="delete" className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-lg hover:bg-white/[0.06] text-[#8a9790] hover:text-white transition-colors" title="Download Report" onClick={handleDownloadChat}>
            <AppIcon name="download" className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Canvas */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-16 max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#0b100e] border border-white/[0.08] flex items-center justify-center">
              <AppIcon name="smart_toy" className="w-6 h-6 text-emerald-400" />
            </div>
            <h4 className="font-heading text-base text-white font-semibold">Portfolio &amp; Cash-Flow Strategist</h4>
            <p className="text-xs text-[#8a9790] leading-relaxed">
              Ask about asset concentration, Section 80C / LTCG tax strategy, budget caps, or SIP compounding projections.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 items-start ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex-shrink-0 flex items-center justify-center mt-1">
                    <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
                
                <div className={`flex flex-col max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
                  <div
                    className={`px-4 py-3 rounded-xl ${
                      isUser
                        ? "bg-emerald-500/15 border border-emerald-500/25 rounded-tr-none text-white text-xs md:text-sm"
                        : "bg-[#0b100e] border border-white/[0.07] rounded-tl-none text-[#dce4de] text-xs md:text-sm space-y-3"
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                    
                    {msg.insight && (
                      <div className="rounded-lg p-3.5 border border-white/[0.07] flex items-center justify-between gap-4 bg-[#101613]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                            <AppIcon name="speed" className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-[10px] text-[#8a9790] uppercase">{msg.insight.label}</p>
                            <p className="text-sm text-emerald-400 font-semibold">{msg.insight.value}</p>
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-medium text-white">{msg.insight.title}</p>
                          <p className="text-[11px] text-[#75827b]">{msg.insight.subtitle}</p>
                        </div>
                      </div>
                    )}

                    {msg.action && (
                      <div className="rounded-lg p-3.5 border border-white/[0.07] flex flex-col gap-3 bg-[#101613]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                            <AppIcon
                              name={
                                msg.action.type === "SHIFT_BUDGET"
                                  ? "rule"
                                  : msg.action.type === "ADD_EXPENSE"
                                  ? "receipt_long"
                                  : msg.action.type === "MUTUAL_FUND_REBALANCE"
                                  ? "balance"
                                  : "stars"
                              }
                              className="w-4 h-4 text-emerald-400"
                            />
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                              Recommended Workspace Action
                            </p>
                            <p className="text-xs text-white">
                              {msg.action.type === "SHIFT_BUDGET" && `Shift budget limit for ${msg.action.payload.category}`}
                              {msg.action.type === "ADD_EXPENSE" && `Record target savings offset transaction`}
                              {msg.action.type === "CREATE_GOAL" && `Commit to target goal: ${msg.action.payload.title}`}
                              {msg.action.type === "MUTUAL_FUND_REBALANCE" && "Rebalance portfolio allocations"}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleExecuteAction(msg.id, msg.action!)}
                          disabled={msg.action.executed || executingId === msg.id}
                          className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                            msg.action.executed
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default"
                              : "bg-emerald-500 hover:bg-emerald-400 text-[#052e1e]"
                          }`}
                        >
                          {executingId === msg.id ? (
                            <>
                              <span className="animate-spin h-3.5 w-3.5 border-2 border-[#052e1e] border-t-transparent rounded-full" />
                              Executing...
                            </>
                          ) : msg.action.executed ? (
                            <>
                              <AppIcon name="check_circle" className="w-4 h-4" />
                              Executed &amp; Synced
                            </>
                          ) : (
                            <>
                              <AppIcon name="bolt" className="w-4 h-4" />
                              Approve &amp; Execute Optimization
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-[#75827b] mt-1">
                    {msg.timestamp} {isUser ? "· Sent" : "· FinSphere Advisor"}
                  </span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-lg bg-[#0b100e] border border-white/[0.08] flex-shrink-0 flex items-center justify-center mt-1">
                    <AppIcon name="person" className="w-4 h-4 text-[#8a9790]" />
                  </div>
                )}
              </motion.div>
            );
          })}

          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 items-start justify-start">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex-shrink-0 flex items-center justify-center mt-1">
                <AppIcon name="smart_toy" className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="bg-[#0b100e] border border-white/[0.07] rounded-xl rounded-tl-none px-4 py-3 text-[#8a9790] text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-300"></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 border-t border-white/[0.07] bg-[#0b100e]">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="flex flex-wrap gap-2 justify-start no-scrollbar overflow-x-auto">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt.text)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#101613] hover:border-emerald-500/40 text-xs text-[#94a19a] hover:text-white transition-colors whitespace-nowrap"
              >
                <AppIcon name={prompt.icon} className="w-3.5 h-3.5 text-emerald-400" />
                <span>{prompt.text}</span>
              </button>
            ))}
          </div>

          <div className="rounded-xl p-1.5 flex items-center gap-2 bg-[#101613] border border-white/[0.08] focus-within:border-emerald-500/50 transition-colors">
            <button
              className="p-2 text-[#75827b] hover:text-white transition-colors"
              onClick={() => showToast("Attachment parsing supports PDF & CSV bank statements.")}
            >
              <AppIcon name="attach_file" className="w-4 h-4" />
            </button>
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleSend();
              }}
              className="flex-1 bg-transparent border-none text-xs md:text-sm text-white placeholder:text-[#66736c] outline-none"
              placeholder="Ask about your portfolio risk, tax saving, or monthly budget..."
              type="text"
            />
            <button
              className="p-2 text-[#75827b] hover:text-white transition-colors"
              onClick={() => showToast("Voice input requires browser microphone permission.")}
            >
              <AppIcon name="mic" className="w-4 h-4" />
            </button>
            <button
              onClick={() => void handleSend()}
              className="w-9 h-9 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] flex items-center justify-center transition-colors"
              aria-label="Send message"
            >
              <AppIcon name="arrow_upward" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl bg-[#141c18] border border-white/[0.12] text-xs font-medium text-white shadow-2xl flex items-center gap-2 z-50"
          >
            <AppIcon name="info" className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
