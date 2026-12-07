"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
  Upload,
  Wand2
} from "lucide-react";
import { UserProfile } from "@/types";
import { TagInput } from "./TagInput";

interface BackgroundStepProps {
  profile: UserProfile;
  onChange: (profile: UserProfile) => void;
  onLoadSample: () => void;
  onContinue: () => void;
}

export function BackgroundStep({
  profile,
  onChange,
  onLoadSample,
  onContinue
}: BackgroundStepProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawText, setRawText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseStatus, setParseStatus] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const mergeExtracted = (extracted: Partial<UserProfile>, methodLabel: string) => {
    onChange({
      ...profile,
      name: extracted.name || profile.name,
      email: extracted.email || profile.email,
      location: extracted.location || profile.location,
      targetRoles:
        extracted.targetRoles && extracted.targetRoles.length > 0
          ? extracted.targetRoles
          : profile.targetRoles,
      education:
        extracted.education && extracted.education.length > 0
          ? extracted.education
          : profile.education,
      pastCompanies:
        extracted.pastCompanies && extracted.pastCompanies.length > 0
          ? extracted.pastCompanies
          : profile.pastCompanies,
      skills:
        extracted.skills && extracted.skills.length > 0
          ? extracted.skills
          : profile.skills,
      interests:
        extracted.interests && extracted.interests.length > 0
          ? extracted.interests
          : profile.interests,
      projects:
        extracted.projects && extracted.projects.length > 0
          ? extracted.projects
          : profile.projects,
      cvFileName: extracted.cvFileName || profile.cvFileName
    });
    setParseStatus(`Extracted structured facts via ${methodLabel}. Review and refine below.`);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParsing(true);
    setParseError(null);
    setParseStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Could not parse CV.");
      } else {
        if (data.rawTextPreview) setRawText(data.rawTextPreview);
        mergeExtracted(data.profile, data.method || "CV parser");
      }
    } catch {
      setParseError("Upload failed while parsing CV.");
    } finally {
      setParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleParseText = async () => {
    if (!rawText.trim()) {
      setParseError("Paste some CV or LinkedIn text first.");
      return;
    }
    setParsing(true);
    setParseError(null);
    setParseStatus(null);

    try {
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText })
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Failed to extract facts.");
      } else {
        mergeExtracted(data.profile, "text NLP extractor");
      }
    } catch {
      setParseError("Network error while extracting facts.");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Step 1 of 5 · Add Your Background
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Tell us about your background
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a PDF/TXT CV or edit your profile directly. We extract verified facts—no paid API keys required.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onLoadSample();
            setParseStatus("Loaded sample candidate profile (Aarav Sharma · IIT Bombay / Ex-Flipkart).");
            setParseError(null);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
        >
          <Sparkles className="h-4 w-4" />
          Load Sample Candidate CV
        </button>
      </div>

      {/* Upload & Paste Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Upload CV (PDF or TXT)</h2>
            </div>
            {profile.cvFileName && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                <FileText className="h-3 w-3" />
                {profile.cvFileName}
              </span>
            )}
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center hover:border-indigo-300 hover:bg-indigo-50/40 transition">
            <Upload className="h-7 w-7 text-slate-400 mb-2" />
            <span className="text-sm font-medium text-slate-700">
              {parsing ? "Extracting CV facts..." : "Click to upload your resume"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Supports `.pdf`, `.txt`, `.md` · Parsed locally with zero external AI APIs
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Or Paste CV / Bio Text</h2>
            </div>
            <button
              type="button"
              onClick={handleParseText}
              disabled={parsing}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {parsing ? "Extracting..." : "Extract Facts"}
            </button>
          </div>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={4}
            placeholder="Paste your resume summary, education (e.g., IIT Bombay), past internships/companies (e.g., Flipkart), skills (TypeScript, Python, LLMs), and projects..."
            className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {parseStatus && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          {parseStatus}
        </div>
      )}
      {parseError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {parseError}
        </div>
      )}

      {/* Structured Extracted Profile */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Extracted Profile & Quick Context
          </h2>
          <p className="text-xs text-slate-500">
            Every match score and personalised email uses strictly the verified facts below.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onChange({ ...profile, name: e.target.value })}
              placeholder="e.g., Aarav Sharma"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Your Test Email
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => onChange({ ...profile, email: e.target.value })}
              placeholder="you@domain.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Preferred Hub / City
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => onChange({ ...profile, location: e.target.value })}
              placeholder="Bengaluru, Mumbai, Delhi NCR..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              One-line Headline
            </label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => onChange({ ...profile, headline: e.target.value })}
              placeholder="Full-Stack & AI Builder"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <TagInput
            label="Education & Degrees"
            items={profile.education}
            onChange={(education) => onChange({ ...profile, education })}
            placeholder="e.g., IIT Bombay, BITS Pilani, B.Tech CS"
            accentClass="bg-amber-50 text-amber-800 border-amber-200"
          />
          <TagInput
            label="Past Companies / Internships"
            items={profile.pastCompanies}
            onChange={(pastCompanies) => onChange({ ...profile, pastCompanies })}
            placeholder="e.g., Flipkart, Razorpay, BrowserStack"
            accentClass="bg-sky-50 text-sky-800 border-sky-200"
          />
          <TagInput
            label="Skills & Tech Stack"
            items={profile.skills}
            onChange={(skills) => onChange({ ...profile, skills })}
            placeholder="e.g., TypeScript, Next.js, Python, LLMs"
            accentClass="bg-indigo-50 text-indigo-700 border-indigo-200"
          />
          <TagInput
            label="Startup Interests & Domains"
            items={profile.interests}
            onChange={(interests) => onChange({ ...profile, interests })}
            placeholder="e.g., AI Agents, Developer Tools, Fintech"
            accentClass="bg-emerald-50 text-emerald-700 border-emerald-200"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <TagInput
            label="Target Roles"
            items={profile.targetRoles}
            onChange={(targetRoles) => onChange({ ...profile, targetRoles })}
            placeholder="e.g., Founding Full-Stack Engineer"
            accentClass="bg-purple-50 text-purple-700 border-purple-200"
          />
          <TagInput
            label="Notable Shipped Projects (Used in Emails)"
            items={profile.projects}
            onChange={(projects) => onChange({ ...profile, projects })}
            placeholder="e.g., Built an open-source AI code reviewer"
            accentClass="bg-slate-100 text-slate-700 border-slate-200"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Why do you want to work at an Indian startup?
          </label>
          <textarea
            value={profile.whyStartups}
            onChange={(e) => onChange({ ...profile, whyStartups: e.target.value })}
            rows={2}
            placeholder="High-ownership 0-to-1 product engineering with founding teams..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            Find Matching Founders
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
