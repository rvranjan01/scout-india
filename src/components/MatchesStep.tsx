"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Filter,
  Mail,
  MapPin,
  Search,
  Sparkles,
  UserCheck
} from "lucide-react";
import { RankedMatch } from "@/types";

interface MatchesStepProps {
  matches: RankedMatch[];
  selectedFounderId: string;
  onSelectProfile: (founderId: string) => void;
  onDraftEmail: (founderId: string) => void;
}

export function MatchesStep({
  matches,
  selectedFounderId,
  onSelectProfile,
  onDraftEmail
}: MatchesStepProps) {
  const [query, setQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");

  const sectors = useMemo(
    () => ["All", ...Array.from(new Set(matches.map((m) => m.founder.sector)))],
    [matches]
  );
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(matches.map((m) => m.founder.city)))],
    [matches]
  );
  const stages = useMemo(
    () => ["All", ...Array.from(new Set(matches.map((m) => m.founder.stage)))],
    [matches]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matches.filter((m) => {
      if (sectorFilter !== "All" && m.founder.sector !== sectorFilter) return false;
      if (cityFilter !== "All" && m.founder.city !== cityFilter) return false;
      if (stageFilter !== "All" && m.founder.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        m.founder.name.toLowerCase().includes(q) ||
        m.founder.company.toLowerCase().includes(q) ||
        m.founder.companyOneLiner.toLowerCase().includes(q) ||
        m.founder.techStack.some((t) => t.toLowerCase().includes(q)) ||
        m.reasons.some((r) => r.detail.toLowerCase().includes(q))
      );
    });
  }, [matches, query, sectorFilter, cityFilter, stageFilter]);

  const scoreBadgeClass = (score: number) => {
    if (score >= 78) return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (score >= 60) return "bg-indigo-50 text-indigo-700 border-indigo-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            Step 2 of 5 · Find The Right People
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Ranked Indian Startup Founders ({filtered.length})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Scored against your background using education, past companies, tech stack, and domain overlap.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search founder, startup, skill..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Sectors" : s}
                </option>
              ))}
            </select>
          </div>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Cities" : c}
              </option>
            ))}
          </select>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {stages.map((st) => (
              <option key={st} value={st}>
                {st === "All" ? "All Stages" : st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ranked List */}
      <div className="space-y-3">
        {filtered.map((match, idx) => {
          const { founder, score, reasons, overlapHighlights } = match;
          const isSelected = founder.id === selectedFounderId;
          return (
            <div
              key={founder.id}
              className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:border-indigo-300 ${
                isSelected ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200"
              }`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      #{idx + 1}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{founder.name}</h3>
                    <span className="text-sm text-slate-500">
                      {founder.role} at{" "}
                      <span className="font-semibold text-slate-800">{founder.company}</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreBadgeClass(
                        score
                      )}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {score}% Match
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">{founder.companyOneLiner}</p>

                  {/* Meta tags */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {founder.sector} · {founder.stage}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {founder.city}
                    </span>
                    {overlapHighlights.map((hl) => (
                      <span
                        key={hl}
                        className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700"
                      >
                        {hl}
                      </span>
                    ))}
                  </div>

                  {/* Top reason */}
                  <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 border border-slate-100">
                    <span className="font-semibold text-slate-900">Why relevant: </span>
                    {reasons.slice(0, 2).map((r) => r.detail).join(" ")}
                  </div>
                </div>

                <div className="flex shrink-0 flex-row gap-2 lg:flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectProfile(founder.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Profile View
                  </button>
                  <button
                    type="button"
                    onClick={() => onDraftEmail(founder.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Draft Cold Email
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No founders match your current search/filter criteria. Try clearing one of the filters.
          </div>
        )}
      </div>
    </div>
  );
}
