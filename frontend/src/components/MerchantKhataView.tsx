"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { currency } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import { AppIcon } from "./AppIcon";

interface Entry {
  id: string;
  contactId: string;
  type: "get" | "give";
  amount: number;
  remarks: string;
  date: string;
}

interface Contact {
  id: string;
  name: string;
  initials?: string;
  avatar?: string;
  type: "get" | "give";
  amount: number;
  lastActive: string;
  entries?: Entry[];
}

export default function MerchantKhataView({ token }: { token?: string }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContactId, setActiveContactId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [formData, setFormData] = useState({
    amount: "",
    remarks: "",
    type: "get" as "get" | "give",
  });

  const [newContactName, setNewContactName] = useState("");
  const [newContactType, setNewContactType] = useState<"get" | "give">("get");
  const [showAddContactModal, setShowAddContactModal] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const refreshKhata = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiRequest<{ contacts: Contact[] }>("/khata/contacts", {}, token);
      setContacts(res.contacts);
      const first = res.contacts[0];
      if (first) {
        setActiveContactId((prev) => prev || first.id);
      }
    } catch (err) {
      console.error("Failed to load Khata:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refreshKhata();
  }, [refreshKhata]);

  const totalGet = contacts.filter((c) => c.type === "get").reduce((acc, curr) => acc + curr.amount, 0);
  const totalGive = contacts.filter((c) => c.type === "give").reduce((acc, curr) => acc + curr.amount, 0);
  const netBalance = totalGet - totalGive;

  const handleExportReport = () => {
    if (contacts.length === 0) {
      showToast("No contacts available to export yet.");
      return;
    }
    const lines = [
      "Contact,Direction,Net Balance,Last Active",
      ...contacts.map((c) => `"${c.name}",${c.type === "get" ? "Receivable" : "Payable"},${c.amount},${c.lastActive}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finsphere_khata_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Khata statement exported as CSV.");
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(formData.amount);
    if (!formData.amount || Number.isNaN(amt) || amt <= 0 || !activeContactId || !token) return;

    try {
      await apiRequest(
        `/khata/contacts/${activeContactId}/entries`,
        {
          method: "POST",
          body: JSON.stringify({
            type: formData.type,
            amount: amt,
            remarks: formData.remarks || "Ledger entry",
          }),
        },
        token
      );
      await refreshKhata();
      setFormData({ amount: "", remarks: "", type: "get" });
      showToast("Ledger entry posted.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to record entry");
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !token) return;
    try {
      const res = await apiRequest<{ contact: Contact }>(
        "/khata/contacts",
        {
          method: "POST",
          body: JSON.stringify({ name: newContactName, type: newContactType }),
        },
        token
      );
      await refreshKhata();
      setActiveContactId(res.contact.id);
      setNewContactName("");
      setShowAddContactModal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add contact");
    }
  };

  const handleSettleUp = async (contactId: string) => {
    if (!token) return;
    try {
      await apiRequest(`/khata/contacts/${contactId}/settle`, { method: "POST" }, token);
      await refreshKhata();
      showToast("Account settled to ₹0.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to settle balance");
    }
  };

  const activeContact = contacts.find((c) => c.id === activeContactId);
  const activeEntries = activeContact?.entries || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold tracking-tight text-white">Merchant Khata Ledger</h2>
          <p className="text-[#8a9790] text-sm mt-1">Double-entry counterparty receivables, payables, and settlement tracking.</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white font-medium text-xs transition-colors"
          >
            <AppIcon name="download" className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => setShowAddContactModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold text-xs transition-colors"
          >
            <AppIcon name="person_add" className="w-4 h-4" />
            Add New Contact
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
        <div className="bg-[#101613] border border-white/[0.07] border-l-4 border-l-emerald-500 p-5 rounded-xl">
          <p className="text-[#8a9790] text-xs mb-1">Net Counterparty Position</p>
          <h3 className={`text-2xl font-semibold ${netBalance >= 0 ? "text-emerald-400" : "text-red-400"}`}>{currency(netBalance)}</h3>
          <p className="text-[11px] text-[#75827b] mt-1">{netBalance >= 0 ? "Net Receivable" : "Net Payable"}</p>
        </div>
        <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl">
          <p className="text-[#8a9790] text-xs mb-1">Total Receivable (You&apos;ll Get)</p>
          <h3 className="text-2xl font-semibold text-emerald-400">{currency(totalGet)}</h3>
          <p className="text-[11px] text-[#75827b] mt-1">
            {contacts.filter((c) => c.type === "get" && c.amount > 0).length} active accounts
          </p>
        </div>
        <div className="bg-[#101613] border border-white/[0.07] p-5 rounded-xl">
          <p className="text-[#8a9790] text-xs mb-1">Total Payable (You&apos;ll Give)</p>
          <h3 className="text-2xl font-semibold text-red-400">{currency(totalGive)}</h3>
          <p className="text-[11px] text-[#75827b] mt-1">
            {contacts.filter((c) => c.type === "give" && c.amount > 0).length} pending dues
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5">
        {/* Contacts List */}
        <div className="col-span-12 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <h4 className="font-semibold text-white">Counterparties ({contacts.length})</h4>
            <span className="text-[#75827b]">{loading ? "Syncing..." : "Select a contact to post entries"}</span>
          </div>

          <div className="space-y-2.5">
            {contacts.map((contact) => {
              const isActive = contact.id === activeContactId;
              return (
                <div
                  key={contact.id}
                  onClick={() => setActiveContactId(contact.id)}
                  className={`bg-[#101613] p-4 rounded-xl flex items-start gap-3.5 cursor-pointer border transition-colors ${
                    isActive ? "border-emerald-500/45" : "border-white/[0.07] hover:border-white/[0.15]"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#0b100e] border border-white/[0.08] flex items-center justify-center font-semibold text-xs text-white shrink-0">
                    {contact.initials || contact.name.split(" ").map((x) => x[0]).join("").toUpperCase().substring(0, 2)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h5 className="font-semibold text-sm text-white truncate">{contact.name}</h5>
                        <p className="text-[11px] text-[#75827b]">Last activity: {contact.lastActive}</p>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className={`text-[10px] font-medium block ${contact.type === "get" ? "text-emerald-400" : "text-red-400"}`}>
                          {contact.type === "get" ? "You'll Get" : "You'll Give"}
                        </span>
                        <span className={`font-semibold text-sm ${contact.type === "get" ? "text-emerald-400" : "text-red-400"}`}>
                          {currency(contact.amount)}
                        </span>
                      </div>
                    </div>

                    {isActive && (
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.06]" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => void handleSettleUp(contact.id)}
                          className="flex-1 py-1.5 rounded-lg bg-white/[0.06] text-xs text-white hover:bg-emerald-500 hover:text-[#052e1e] font-medium transition-colors"
                        >
                          Settle Balance
                        </button>
                        <button
                          onClick={() => {
                            const msg = `Hi ${contact.name}, Khata statement reminder: balance is ${currency(contact.amount)} (${contact.type === "get" ? "Receivable" : "Payable"}).`;
                            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
                          }}
                          className="px-3.5 py-1.5 rounded-lg border border-white/[0.08] hover:border-white/[0.16] text-xs font-medium text-[#cfd8d3] flex items-center gap-1.5"
                        >
                          <AppIcon name="chat" className="w-3.5 h-3.5 text-emerald-400" />
                          WhatsApp
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {contacts.length === 0 && !loading && (
              <div className="bg-[#101613] p-8 rounded-xl text-center space-y-2.5 border border-white/[0.07]">
                <AppIcon name="receipt_long" className="w-7 h-7 text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-white">No Khata contacts yet</p>
                <p className="text-xs text-[#8a9790]">Add a vendor, customer, or shared balance contact to track settlements.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Post Entry + History */}
        <div className="col-span-12 lg:col-span-5 space-y-5">
          {activeContact ? (
            <>
              <div className="bg-[#101613] p-5 rounded-xl space-y-4 border border-white/[0.07]">
                <h4 className="font-semibold text-sm text-white flex items-center gap-2">
                  <AppIcon name="edit_note" className="w-4 h-4 text-emerald-400" />
                  Post Entry · {activeContact.name}
                </h4>

                <form onSubmit={handleAddEntry} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, type: "get" }))}
                      className={`py-2 rounded-lg font-medium border transition-colors ${
                        formData.type === "get"
                          ? "bg-emerald-500 text-[#052e1e] border-emerald-500 font-semibold"
                          : "bg-[#0b100e] text-[#8a9790] border-white/[0.07]"
                      }`}
                    >
                      Credit (You Gave)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, type: "give" }))}
                      className={`py-2 rounded-lg font-medium border transition-colors ${
                        formData.type === "give"
                          ? "bg-red-500/20 text-red-400 border-red-500/40 font-semibold"
                          : "bg-[#0b100e] text-[#8a9790] border-white/[0.07]"
                      }`}
                    >
                      Debit (You Got)
                    </button>
                  </div>

                  <div>
                    <label className="text-[#aeb9b3] font-medium block mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                      placeholder="5000"
                      className="w-full input-glass rounded-lg px-3.5 py-2 text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[#aeb9b3] font-medium block mb-1">Invoice / Remarks</label>
                    <input
                      value={formData.remarks}
                      onChange={(e) => setFormData((prev) => ({ ...prev, remarks: e.target.value }))}
                      placeholder="e.g. Invoice #204 settlement"
                      className="w-full input-glass rounded-lg px-3.5 py-2 text-white outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold rounded-lg flex items-center justify-center gap-1.5"
                  >
                    Record Entry <AppIcon name="check" className="w-4 h-4" />
                  </button>
                </form>
              </div>

              <div className="bg-[#101613] p-5 rounded-xl space-y-3 border border-white/[0.07]">
                <h4 className="font-semibold text-sm text-white">Entry History</h4>
                <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
                  {activeEntries.map((e) => (
                    <div key={e.id} className="p-3 bg-[#0b100e] rounded-lg border border-white/[0.06] flex justify-between items-center tabular-nums">
                      <div>
                        <p className="font-medium text-white">{e.remarks}</p>
                        <p className="text-[11px] text-[#75827b]">{e.date}</p>
                      </div>
                      <span className={`font-semibold ${e.type === "get" ? "text-emerald-400" : "text-red-400"}`}>
                        {e.type === "get" ? "+" : "-"}
                        {currency(e.amount)}
                      </span>
                    </div>
                  ))}
                  {activeEntries.length === 0 && (
                    <p className="text-center py-5 text-[#75827b]">No transactions posted for {activeContact.name} yet.</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-[#101613] p-8 rounded-xl text-center border border-white/[0.07] text-xs text-[#8a9790]">
              Select a contact on the left or create a new contact to record khata transactions.
            </div>
          )}
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddContactModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#101613] border border-white/[0.1] w-full max-w-md p-6 rounded-xl relative space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base text-white font-semibold">Add Counterparty Contact</h3>
              <button onClick={() => setShowAddContactModal(false)} className="text-[#7f8c85] hover:text-white">
                <AppIcon name="close" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-4 text-xs">
              <div>
                <label className="text-[#aeb9b3] font-medium block mb-1">Business or Contact Name</label>
                <input
                  required
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="e.g. Apex Distributors"
                  className="w-full input-glass rounded-lg px-3.5 py-2.5 text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[#aeb9b3] font-medium block mb-1">Default Account Direction</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewContactType("get")}
                    className={`py-2 rounded-lg font-medium border ${
                      newContactType === "get" ? "bg-emerald-500 text-[#052e1e] border-emerald-500 font-semibold" : "bg-[#0b100e] text-[#8a9790] border-white/[0.07]"
                    }`}
                  >
                    Receivable
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewContactType("give")}
                    className={`py-2 rounded-lg font-medium border ${
                      newContactType === "give" ? "bg-red-500/20 text-red-400 border-red-500/40 font-semibold" : "bg-[#0b100e] text-[#8a9790] border-white/[0.07]"
                    }`}
                  >
                    Payable
                  </button>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#052e1e] font-semibold rounded-lg">
                Create Contact Ledger
              </button>
            </form>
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
