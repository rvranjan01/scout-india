"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe, Search, ShieldCheck, XCircle } from "lucide-react";
import { INDIAN_STARTUPS_DB } from "@/data/startups";
import { MxVerificationResult } from "@/types";

export function EmailLabStep() {
  const [firstName, setFirstName] = useState("Pratyush");
  const [lastName, setLastName] = useState("Kumar");
  const [domain, setDomain] = useState("sarvam.ai");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MxVerificationResult | null>(null);
  const [batchResults, setBatchResults] = useState<MxVerificationResult[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);

  const runCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, domain })
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const runBatchSample = async () => {
    setBatchLoading(true);
    try {
      const sample = INDIAN_STARTUPS_DB.slice(0, 8);
      const responses = await Promise.all(
        sample.map((f) =>
          fetch("/api/verify-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              firstName: f.firstName,
              lastName: f.lastName,
              domain: f.domain
            })
          }).then((r) => r.json())
        )
      );
      setBatchResults(responses);
    } finally {
      setBatchLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          Methodology Demo · Zero-Cost Email Discovery & MX Verification
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Founder Email Discovery & Verification Lab
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Demonstrates pattern permutation + live DNS MX checks at $0 cost (no paid Hunter/Apollo API keys).
        </p>
      </div>

      {/* Live Single Checker */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <form onSubmit={runCheck} className="grid gap-3 md:grid-cols-4">
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last name"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Startup domain (e.g., composio.dev)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            <Search className="h-4 w-4" />
            {loading ? "Checking DNS..." : "Generate & Check MX"}
          </button>
        </form>

        {result && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.hasMx ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-500" />
                )}
                <span className="text-sm font-bold text-slate-900">
                  {result.domain} — {result.hasMx ? `Active MX (${result.providerHint})` : "No MX Found"}
                </span>
              </div>
              <span className="text-xs text-slate-500">
                Primary candidate: <code className="font-mono font-semibold">{result.emailCandidate}</code>
              </span>
            </div>

            {result.mxHosts.length > 0 && (
              <div className="text-xs text-slate-600 font-mono">
                MX Records: {result.mxHosts.join(" · ")}
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Ranked Pattern Permutations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.patternCandidates.map((cand, idx) => (
                  <span
                    key={cand}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                      idx === 0
                        ? "border-indigo-200 bg-indigo-50 text-indigo-800 font-semibold"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {cand}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Batch Demo on 8 Real Startups */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live Sample Verification (First 8 Indian Startups)
            </h2>
            <p className="text-xs text-slate-500">
              Runs real Node.js `dns.resolveMx()` lookups across curated startup domains.
            </p>
          </div>
          <button
            type="button"
            onClick={runBatchSample}
            disabled={batchLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 transition"
          >
            <Globe className="h-4 w-4" />
            {batchLoading ? "Running MX Checks..." : "Run Live Batch MX Check"}
          </button>
        </div>

        {batchResults.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                  <th className="py-2 pr-4">Domain</th>
                  <th className="py-2 pr-4">Top Pattern</th>
                  <th className="py-2 pr-4">MX Status</th>
                  <th className="py-2">Mail Provider</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batchResults.map((item) => (
                  <tr key={item.domain}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{item.domain}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700">{item.emailCandidate}</td>
                    <td className="py-2.5 pr-4">
                      {item.hasMx ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <ShieldCheck className="h-3.5 w-3.5" /> Valid MX
                        </span>
                      ) : (
                        <span className="text-rose-600">Unresolved</span>
                      )}
                    </td>
                    <td className="py-2.5 text-slate-600">{item.providerHint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cost per 1,000 Founders Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Cost Breakdown per 1,000 Founders
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <th className="py-2 pr-4">Approach Tier</th>
                <th className="py-2 pr-4">How It Works</th>
                <th className="py-2">Est. Cost / 1,000 Founders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-emerald-700">
                  Tier 1: Frugal DIY (Used Here)
                </td>
                <td className="py-2.5 pr-4">
                  Public founder name + domain + pattern permutations + DNS MX + cautious SMTP `RCPT TO` / catch-all heuristic
                </td>
                <td className="py-2.5 font-bold text-slate-900">$0 – $2 (free compute / optional proxy)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">
                  Tier 2: Hybrid Low-Cost Verification
                </td>
                <td className="py-2.5 pr-4">
                  DIY pattern generation + bulk verification API (e.g., MillionVerifier / BounceBan) to handle Google/O365 catch-alls cleanly
                </td>
                <td className="py-2.5 font-semibold text-slate-900">~$4 – $10</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">
                  Tier 3: Commercial B2B Waterfall
                </td>
                <td className="py-2.5 pr-4">
                  Paid enrichment APIs (Apollo / Hunter / Prospeo) + email verification credits
                </td>
                <td className="py-2.5 font-semibold text-slate-900">~$35 – $80</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
