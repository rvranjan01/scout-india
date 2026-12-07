"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import {
  DraftEmail,
  EmailTone,
  OutreachRecord,
  RankedMatch,
  UserProfile
} from "@/types";

interface EmailComposerStepProps {
  user: UserProfile;
  match: RankedMatch;
  onSaveOutreach: (record: OutreachRecord) => void;
  onGoToTracker: () => void;
}

const TONE_OPTIONS: { value: EmailTone; label: string; desc: string }[] = [
  {
    value: "concise_founder",
    label: "Concise Founder Note",
    desc: "Crisp, high-signal 100-word cold note"
  },
  {
    value: "builder_led",
    label: "Builder / Project-Led",
    desc: "Leads with shipped projects & stack overlap"
  },
  {
    value: "alumni_angle",
    label: "Alumni / Warm Angle",
    desc: "Emphasizes shared college or company roots"
  }
];

export function EmailComposerStep({
  user,
  match,
  onSaveOutreach,
  onGoToTracker
}: EmailComposerStepProps) {
  const { founder } = match;
  const [tone, setTone] = useState<EmailTone>("concise_founder");
  const [useLocalOllama, setUseLocalOllama] = useState(false);
  const [draft, setDraft] = useState<DraftEmail | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [generating, setGenerating] = useState(false);
  const [testRecipient, setTestRecipient] = useState(
    user.email || "self-test@ethereal.email"
  );
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{
    note: string;
    previewUrl?: string;
    deliveryMode?: string;
  } | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateDraft = async (selectedTone: EmailTone, ollamaFlag: boolean) => {
    setGenerating(true);
    setSendError(null);
    try {
      const res = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user,
          founderId: founder.id,
          tone: selectedTone,
          useLocalOllama: ollamaFlag
        })
      });
      const data = await res.json();
      if (data.draft) {
        setDraft(data.draft);
        setSubject(data.draft.subject);
        setBody(data.draft.body);
      }
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    generateDraft(tone, useLocalOllama);
    setSendResult(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [founder.id]);

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadEml = () => {
    const eml = [
      `To: ${testRecipient}`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      body
    ].join("\r\n");
    const blob = new Blob([eml], { type: "message/rfc822" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `outreach-${founder.company.toLowerCase().replace(/\s+/g, "-")}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTestSend = async () => {
    setSending(true);
    setSendError(null);
    setSendResult(null);

    try {
      const res = await fetch("/api/send-test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: testRecipient,
          subject,
          body,
          founderName: founder.name,
          company: founder.company,
          mode: "ethereal_sandbox"
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setSendError(data.error || "Test send failed.");
        return;
      }

      setSendResult({
        note: data.note,
        previewUrl: data.previewUrl,
        deliveryMode: data.deliveryMode
      });

      onSaveOutreach({
        id: `${founder.id}-${Date.now()}`,
        founderId: founder.id,
        founderName: founder.name,
        company: founder.company,
        role: founder.role,
        predictedEmail: founder.predictedEmail,
        testRecipient: data.recipient || testRecipient,
        subject,
        body,
        status: "test_sent",
        previewUrl: data.previewUrl,
        sentAt: new Date().toISOString(),
        notes: `Safe test send via ${data.deliveryMode}`,
        matchScore: match.score
      });
    } catch {
      setSendError("Network error while sending test email.");
    } finally {
      setSending(false);
    }
  };

  const handleSaveAsDraft = () => {
    onSaveOutreach({
      id: `${founder.id}-${Date.now()}`,
      founderId: founder.id,
      founderName: founder.name,
      company: founder.company,
      role: founder.role,
      predictedEmail: founder.predictedEmail,
      testRecipient,
      subject,
      body,
      status: "drafted",
      sentAt: new Date().toISOString(),
      notes: "Saved draft for review",
      matchScore: match.score
    });
    onGoToTracker();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Step 4 of 5 · Review & Send Emails
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Personalised Outreach to {founder.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {founder.role} at {founder.company} · Predicted pattern:{" "}
            <span className="font-mono text-slate-800">{founder.predictedEmail}</span>
          </p>
        </div>
      </div>

      {/* Safety Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <div>
          <span className="font-semibold">Assignment Safety Mode Active:</span> Real founders are
          never emailed. Clicking <strong>Send Safe Test Email</strong> delivers only to a free
          Ethereal Test Inbox (with a live preview URL) or your own test address.
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Controls + Grounded Facts */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email Angle / Tone
            </h2>
            <div className="space-y-2">
              {TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setTone(opt.value);
                    generateDraft(opt.value, useLocalOllama);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    tone === opt.value
                      ? "border-indigo-500 bg-indigo-50/70"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900">{opt.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>

            <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Try Local Ollama (Optional)</p>
                <p className="text-[11px] text-slate-500">
                  Uses `localhost:11434` if running; falls back automatically
                </p>
              </div>
              <input
                type="checkbox"
                checked={useLocalOllama}
                onChange={(e) => {
                  setUseLocalOllama(e.target.checked);
                  generateDraft(tone, e.target.checked);
                }}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>

            <button
              type="button"
              onClick={() => generateDraft(tone, useLocalOllama)}
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${generating ? "animate-spin" : ""}`} />
              {generating ? "Regenerating..." : "Regenerate Draft"}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified Facts Used
              </span>
              {draft && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {draft.generatorMode === "ollama_local" ? "Ollama Local" : "Grounded NLG"}
                </span>
              )}
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {(draft?.usedFacts || []).map((fact) => (
                <li key={fact} className="flex items-start gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500 mt-0.5" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Editor & Safe Send */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Safe Test Recipient (Self / Sandbox)
              </label>
              <input
                type="email"
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="your-email@example.com"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Target Founder (Simulated Only)
              </label>
              <input
                type="text"
                readOnly
                value={`${founder.name} <${founder.predictedEmail}>`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Subject Line
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Email Body (Editable)
              </label>
              <span
                className={`text-xs font-medium ${
                  wordCount <= 145 ? "text-emerald-600" : "text-amber-600"
                }`}
              >
                {wordCount} words {wordCount <= 145 ? "(crisp cold length)" : "(consider trimming)"}
              </span>
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={11}
              className="w-full rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {sendError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {sendError}
            </div>
          )}

          {sendResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
              <p className="font-semibold">{sendResult.note}</p>
              <div className="flex flex-wrap items-center gap-3">
                {sendResult.previewUrl && (
                  <a
                    href={sendResult.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800 transition"
                  >
                    Open Ethereal Email Preview
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onGoToTracker}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                >
                  View in Outreach Tracker →
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={handleDownloadEml}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Export .eml
              </button>
              <button
                type="button"
                onClick={handleSaveAsDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Save Draft to Tracker
              </button>
            </div>

            <button
              type="button"
              onClick={handleTestSend}
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending Test..." : "Send Safe Test Email"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
