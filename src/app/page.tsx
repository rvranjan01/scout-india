"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Compass,
  FlaskConical,
  Mail,
  ShieldCheck,
  UserCircle,
  Users
} from "lucide-react";
import { INDIAN_STARTUPS_DB } from "@/data/startups";
import { SAMPLE_USER_PROFILE } from "@/lib/cv-parser";
import { rankFounders } from "@/lib/matcher";
import { OutreachRecord, OutreachStatus, UserProfile } from "@/types";
import { BackgroundStep } from "@/components/BackgroundStep";
import { MatchesStep } from "@/components/MatchesStep";
import { ProfileViewStep } from "@/components/ProfileViewStep";
import { EmailComposerStep } from "@/components/EmailComposerStep";
import { TrackerStep } from "@/components/TrackerStep";
import { EmailLabStep } from "@/components/EmailLabStep";

type ActiveTab =
  | "background"
  | "matches"
  | "profile"
  | "compose"
  | "tracker"
  | "email_lab";

const STORAGE_PROFILE_KEY = "scoutindia_user_profile_v1";
const STORAGE_TRACKER_KEY = "scoutindia_outreach_records_v1";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("background");
  const [userProfile, setUserProfile] = useState<UserProfile>(SAMPLE_USER_PROFILE);
  const [selectedFounderId, setSelectedFounderId] = useState<string>(
    INDIAN_STARTUPS_DB[0].id
  );
  const [records, setRecords] = useState<OutreachRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      }
      const savedRecords = localStorage.getItem(STORAGE_TRACKER_KEY);
      if (savedRecords) {
        setRecords(JSON.parse(savedRecords));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
    } catch {
      // Ignore quota errors
    }
  }, [userProfile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_TRACKER_KEY, JSON.stringify(records));
    } catch {
      // Ignore quota errors
    }
  }, [records, hydrated]);

  const rankedMatches = useMemo(
    () => rankFounders(userProfile, INDIAN_STARTUPS_DB),
    [userProfile]
  );

  const selectedMatch = useMemo(() => {
    return (
      rankedMatches.find((m) => m.founder.id === selectedFounderId) ||
      rankedMatches[0]
    );
  }, [rankedMatches, selectedFounderId]);

  const handleSaveOutreach = (newRecord: OutreachRecord) => {
    setRecords((prev) => [newRecord, ...prev]);
  };

  const handleUpdateStatus = (id: string, status: OutreachStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, notes } : r)));
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    stepBadge?: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "background", label: "Add Background", stepBadge: "1", icon: UserCircle },
    { id: "matches", label: "Find People", stepBadge: "2", icon: Users },
    { id: "profile", label: "Profile View", stepBadge: "3", icon: Compass },
    { id: "compose", label: "Review & Send", stepBadge: "4", icon: Mail },
    {
      id: "tracker",
      label: `Track Outreach${records.length ? ` (${records.length})` : ""}`,
      stepBadge: "5",
      icon: ClipboardList
    },
    { id: "email_lab", label: "MX & Email Lab", icon: FlaskConical }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-sm">
              SI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  ScoutIndia
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  Zero API Keys
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Cold-emailing & founder matching for Indian startups ({INDIAN_STARTUPS_DB.length} founders curated)
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Active profile: {userProfile.name || "Candidate"}
            </span>
          </div>
        </div>

        {/* Navigation Stepper */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <nav
            aria-label="Workflow steps"
            className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 scrollbar-thin"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {item.stepBadge ? (
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {item.stepBadge}
                    </span>
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {activeTab === "background" && (
          <BackgroundStep
            profile={userProfile}
            onChange={setUserProfile}
            onLoadSample={() => setUserProfile(SAMPLE_USER_PROFILE)}
            onContinue={() => setActiveTab("matches")}
          />
        )}

        {activeTab === "matches" && (
          <MatchesStep
            matches={rankedMatches}
            selectedFounderId={selectedMatch.founder.id}
            onSelectProfile={(id) => {
              setSelectedFounderId(id);
              setActiveTab("profile");
            }}
            onDraftEmail={(id) => {
              setSelectedFounderId(id);
              setActiveTab("compose");
            }}
          />
        )}

        {activeTab === "profile" && selectedMatch && (
          <ProfileViewStep
            match={selectedMatch}
            user={userProfile}
            onBackToMatches={() => setActiveTab("matches")}
            onDraftEmail={(id) => {
              setSelectedFounderId(id);
              setActiveTab("compose");
            }}
          />
        )}

        {activeTab === "compose" && selectedMatch && (
          <EmailComposerStep
            user={userProfile}
            match={selectedMatch}
            onSaveOutreach={handleSaveOutreach}
            onGoToTracker={() => setActiveTab("tracker")}
          />
        )}

        {activeTab === "tracker" && (
          <TrackerStep
            records={records}
            onUpdateStatus={handleUpdateStatus}
            onUpdateNotes={handleUpdateNotes}
            onDelete={handleDeleteRecord}
            onOpenMatches={() => setActiveTab("matches")}
          />
        )}

        {activeTab === "email_lab" && <EmailLabStep />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        ScoutIndia · Built without paid API keys · Safe test-send only (never emails real founders)
      </footer>
    </div>
  );
}
