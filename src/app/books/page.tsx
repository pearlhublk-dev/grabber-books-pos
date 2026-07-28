"use client";

import { useEffect, useState } from "react";
import type { LedgerBookSummary } from "../api/books/route";

export default function GrabberBooksPage() {
  const [activeTab, setActiveTab] = useState<"cash" | "credit" | "stock" | "invoice" | "reminders">("cash");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<LedgerBookSummary | null>(null);

  useEffect(() => {
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSummary(data.summary);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-mono font-semibold text-emerald-400 border border-emerald-500/30">
            FLAGSHIP SAAS
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">Grabber Books — 5-Ledger SaaS</h1>
          <p className="text-sm text-slate-400">Cash, Credit, Stock, Invoice, and WhatsApp Debt Reminders</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all">
            + New Transaction
          </button>
        </div>
      </div>

      {/* 5-Ledger Navigation Tabs */}
      <div className="flex border-b border-slate-800 space-x-2">
        {[
          { id: "cash", label: "💵 Cash Book" },
          { id: "credit", label: "💳 Credit / Debt Book" },
          { id: "stock", label: "📦 Stock Book" },
          { id: "invoice", label: "📄 Invoice Book" },
          { id: "reminders", label: "💬 WhatsApp Reminders" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 text-xs font-medium rounded-t-lg transition-all ${
              activeTab === tab.id
                ? "bg-slate-800 text-emerald-400 border-b-2 border-emerald-400"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content View */}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading Grabber Books ledger summary...</div>
      ) : summary ? (
        <div className="space-y-6">
          {activeTab === "cash" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Total Cash In</div>
                <div className="mt-1 text-2xl font-bold text-emerald-400">
                  {summary.cashBook.currency} {summary.cashBook.totalIn.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Total Cash Out</div>
                <div className="mt-1 text-2xl font-bold text-rose-400">
                  {summary.cashBook.currency} {summary.cashBook.totalOut.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Net Cash Balance</div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {summary.cashBook.currency} {summary.cashBook.balance.toLocaleString()}
                </div>
              </div>
            </div>
          )}

          {activeTab === "credit" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Customer Debt (Receivables)</div>
                <div className="mt-1 text-2xl font-bold text-amber-400">
                  LKR {summary.creditBook.totalReceivable.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Supplier Debt (Payables)</div>
                <div className="mt-1 text-2xl font-bold text-rose-400">
                  LKR {summary.creditBook.totalPayable.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Pending Debt Reminders</div>
                <div className="mt-1 text-2xl font-bold text-sky-400">
                  {summary.creditBook.pendingReminders} Debtors
                </div>
              </div>
            </div>
          )}

          {activeTab === "stock" && (
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Total Stock Items</div>
                <div className="mt-1 text-2xl font-bold text-white">{summary.stockBook.totalItems}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Total Inventory Valuation</div>
                <div className="mt-1 text-2xl font-bold text-emerald-400">
                  LKR {summary.stockBook.totalValue.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Low Stock Warning</div>
                <div className="mt-1 text-2xl font-bold text-amber-400">{summary.stockBook.lowStockCount} Items</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Out of Stock</div>
                <div className="mt-1 text-2xl font-bold text-rose-400">{summary.stockBook.outOfStockCount} Items</div>
              </div>
            </div>
          )}

          {activeTab === "invoice" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Invoices Issued This Month</div>
                <div className="mt-1 text-2xl font-bold text-white">{summary.invoiceBook.issuedThisMonth}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Paid Invoices</div>
                <div className="mt-1 text-2xl font-bold text-emerald-400">{summary.invoiceBook.paidInvoices}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="text-xs text-slate-400">Unpaid Invoices</div>
                <div className="mt-1 text-2xl font-bold text-rose-400">{summary.invoiceBook.unpaidInvoices}</div>
              </div>
            </div>
          )}

          {activeTab === "reminders" && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Automated WhatsApp Debt Collector</h3>
                  <p className="text-xs text-slate-400">Dispatches friendly WhatsApp reminders for unpaid credit invoices.</p>
                </div>
                <button className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white">
                  Send Pending Reminders
                </button>
              </div>

              <div className="divide-y divide-slate-800 border-t border-slate-800 pt-3">
                <div className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white">Sunil Hardware — LKR 15,000</span>
                    <span className="ml-2 text-slate-400">(Overdue by 4 days)</span>
                  </div>
                  <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-400 font-mono">Reminder Pending</span>
                </div>
                <div className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white">Perera Grocery — LKR 8,500</span>
                    <span className="ml-2 text-slate-400">(Overdue by 2 days)</span>
                  </div>
                  <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-400 font-mono">Reminder Pending</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
