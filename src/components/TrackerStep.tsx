"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  Mail,
  MessageSquare,
  Trash2
} from "lucide-react";
import { OutreachRecord, OutreachStatus } from "@/types";

interface TrackerStepProps {
  records: OutreachRecord[];
  onUpdateStatus: (id: string, status: OutreachStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
  onOpenMatches: () => void;
}

const STATUS_META: Record<OutreachStatus, { label: string; badge: string }> = {
  drafted: {
    label: "Drafted",
    badge: "bg-slate-100 text-slate-700 border-slate-200"
  },
  test_sent: {
    label: "Test Sent",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200"
  },
  replied: {
    label: "Replied",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
  },
  follow_up: {
    label: "Follow-up",
    badge: "bg-amber-50 text-amber-800 border-amber-200"
  }
};

export function TrackerStep({
  records,
  onUpdateStatus,
  onUpdateNotes,
  onDelete,
  onOpenMatches
}: TrackerStepProps) {
  const [filter, setFilter] = useState<OutreachStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const stats = useMemo(
    () => ({
      total: records.length,
      testSent: records.filter((r) => r.status === "test_sent").length,
      replied: records.filter((r) => r.status === "replied").length,
      followUp: records.filter((r) => r.status === "follow_up").length
    }),
    [records]
  );

  const visible = useMemo(
    () => (filter === "all" ? records : records.filter((r) => r.status === filter)),
    [records, filter]
  );

  const exportCsv = () => {
    const header = ["Founder", "Company", "Role", "MatchScore", "Status", "Subject", "SentAt", "Notes"];
    const rows = records.map((r) =>
      [
        r.founderName,
        r.company,
        r.role,
        String(r.matchScore),
        r.status,
        r.subject,
        r.sentAt,
        r.notes
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "indian-startup-outreach-tracker.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Step 5 of 5 · Track Outreach
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Outreach Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track every founder you contacted, update reply statuses, and log next steps.
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        )}
      </div>

      {/* Metrics */}
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Total Logged", value: stats.total, key: "all" as const },
          { label: "Test Sent", value: stats.testSent, key: "test_sent" as const },
          { label: "Replied", value: stats.replied, key: "replied" as const },
          { label: "Needs Follow-up", value: stats.followUp, key: "follow_up" as const }
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => setFilter(card.key)}
            className={`rounded-2xl border p-4 text-left transition ${
              filter === card.key
                ? "border-indigo-500 bg-indigo-50/50"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{card.value}</p>
          </button>
        ))}
      </div>

      {/* Outreach List */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <Mail className="mx-auto h-8 w-8 text-slate-400" />
          <p className="text-sm font-medium text-slate-700">
            No outreach entries in this view yet.
          </p>
          <p className="text-xs text-slate-500">
            Draft or test-send an email from Step 4 to log it automatically here.
          </p>
          <button
            type="button"
            onClick={onOpenMatches}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
          >
            Browse Ranked Founders
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((rec) => {
            const isExpanded = expandedId === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{rec.founderName}</h3>
                      <span className="text-xs text-slate-500">
                        {rec.role} · {rec.company}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_META[rec.status].badge
                        }`}
                      >
                        {STATUS_META[rec.status].label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      Subject: {rec.subject}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Logged {new Date(rec.sentAt).toLocaleString()} · Test target:{" "}
                      {rec.testRecipient}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={rec.status}
                      onChange={(e) =>
                        onUpdateStatus(rec.id, e.target.value as OutreachStatus)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="drafted">Drafted</option>
                      <option value="test_sent">Test Sent</option>
                      <option value="replied">Replied</option>
                      <option value="follow_up">Follow-up</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {isExpanded ? "Hide Email" : "View Email"}
                    </button>

                    {rec.previewUrl && (
                      <a
                        href={rec.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                      >
                        Sandbox
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onDelete(rec.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition"
                      aria-label="Delete record"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    value={rec.notes}
                    onChange={(e) => onUpdateNotes(rec.id, e.target.value)}
                    placeholder="Add next-step notes (e.g., Follow up in 4 days with GitHub demo link)..."
                    className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>

                {isExpanded && (
                  <pre className="whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700">
                    {rec.body}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
