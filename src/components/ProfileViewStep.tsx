"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { MxVerificationResult, RankedMatch, UserProfile } from "@/types";

interface ProfileViewStepProps {
  match: RankedMatch;
  user: UserProfile;
  onBackToMatches: () => void;
  onDraftEmail: (founderId: string) => void;
}

export function ProfileViewStep({
  match,
  user,
  onBackToMatches,
  onDraftEmail
}: ProfileViewStepProps) {
  const { founder, score, reasons } = match;
  const [mxLoading, setMxLoading] = useState(false);
  const [mxResult, setMxResult] = useState<MxVerificationResult | null>(null);

  const runLiveMxCheck = async () => {
    setMxLoading(true);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: founder.firstName,
          lastName: founder.lastName,
          domain: founder.domain
        })
      });
      const data = await res.json();
      setMxResult(data);
    } finally {
      setMxLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Step 3 of 5 · Profile View
          </span>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToMatches}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Ranked List
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDraftEmail(founder.id)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
        >
          <Mail className="h-4 w-4" />
          Personalise Cold Email
        </button>
      </div>

      {/* Hero Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900">{founder.name}</h1>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-bold text-emerald-700">
                {score}% Match
              </span>
            </div>
            <p className="text-base font-medium text-slate-700">
              {founder.role} · {founder.company}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {founder.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {founder.sector} · {founder.stage} · Founded {founder.foundedYear}
              </span>
              <a
                href={founder.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
              >
                {founder.domain}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700">{founder.bio}</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              What {founder.company} Builds
            </h3>
            <p className="text-sm text-slate-800">{founder.companyOneLiner}</p>
          </div>
          <div className="rounded-xl bg-indigo-50/70 p-4 border border-indigo-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 mb-1.5">
              Why Work Here
            </h3>
            <p className="text-sm text-indigo-950">{founder.whyWorkHere}</p>
          </div>
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Experience & Background */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Founder Experience & Stack
          </h2>

          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-amber-600" />
                Education
              </div>
              <div className="flex flex-wrap gap-1.5">
                {founder.education.map((e) => (
                  <span
                    key={e}
                    className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                  >
                    {e}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                <Briefcase className="h-3.5 w-3.5 text-sky-600" />
                Past Companies
              </div>
              <div className="flex flex-wrap gap-1.5">
                {founder.pastCompanies.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-xs font-medium text-sky-800"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Tech Stack & Focus Areas
              </div>
              <div className="flex flex-wrap gap-1.5">
                {founder.techStack.map((t) => {
                  const isMatch = user.skills.some(
                    (s) => s.toLowerCase() === t.toLowerCase()
                  );
                  return (
                    <span
                      key={t}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        isMatch
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : "bg-slate-100 border-slate-200 text-slate-700"
                      }`}
                    >
                      {t}
                      {isMatch ? " ✓" : ""}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Commonality Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              What You Have in Common
            </h2>
          </div>

          <div className="space-y-2.5">
            {reasons.map((reason, i) => (
              <div
                key={`${reason.category}-${i}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">{reason.label}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{reason.detail}</p>
                </div>
                <span className="shrink-0 rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
                  +{reason.points}
                </span>
              </div>
            ))}
          </div>

          {/* Email Pattern & Live DNS MX Verification */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Predicted Corporate Pattern (Not Scraped)
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                  {founder.predictedEmail}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({founder.emailPattern})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={runLiveMxCheck}
                disabled={mxLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 transition"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {mxLoading ? "Checking DNS..." : "Verify Domain MX"}
              </button>
            </div>

            {mxResult && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {mxResult.hasMx
                    ? `MX Verified (${mxResult.providerHint})`
                    : "No MX record found"}
                </div>
                {mxResult.mxHosts.length > 0 && (
                  <p className="font-mono text-[11px] text-emerald-800 truncate">
                    MX: {mxResult.mxHosts.slice(0, 2).join(", ")}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
