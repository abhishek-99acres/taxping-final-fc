import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell, Plus, Trash2, LogOut, Calendar,
  AlertCircle, CheckCircle, Clock,
  GitMerge, Receipt
} from "lucide-react";
import api from "../lib/api";
import { useAuthStore } from "../hooks/useAuth";
import ITCMismatch from "./ITCMismatch";
import TDSSuggester from "./TDSSuggester";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard",       icon: Calendar  },
  { id: "itc",       label: "ITC Mismatch",    icon: GitMerge  },
  { id: "tds",       label: "TDS Suggester",   icon: Receipt   },
];

export default function Dashboard() {
  const { logout, fetchMe, user } = useAuthStore();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [gstin, setGstin]         = useState("");
  const [bizName, setBizName]     = useState("");
  const [error, setError]         = useState("");

  useEffect(() => { fetchMe(); }, []);

  const { data: deadlines = [] } = useQuery({
    queryKey: ["deadlines"],
    queryFn: () => api.get("/api/deadlines/").then(r => r.data),
  });

  const { data: gstins = [] } = useQuery({
    queryKey: ["gstins"],
    queryFn: () => api.get("/api/deadlines/gstins").then(r => r.data),
  });

  const addGstin = useMutation({
    mutationFn: (data) => api.post("/api/deadlines/gstins", data),
    onSuccess: () => {
      qc.invalidateQueries(["gstins"]);
      setGstin(""); setBizName(""); setError("");
    },
    onError: (e) => setError(e.response?.data?.detail || "Error adding GSTIN"),
  });

  const removeGstin = useMutation({
    mutationFn: (id) => api.delete(`/api/deadlines/gstins/${id}`),
    onSuccess: () => qc.invalidateQueries(["gstins"]),
  });

  const urgencyColor = (days) => {
    if (days <= 3)  return { text: "text-red-400",    badge: "🔴" };
    if (days <= 7)  return { text: "text-yellow-400", badge: "🟡" };
    return                 { text: "text-green-400",  badge: "🟢" };
  };

  const upcoming = deadlines.filter(d => d.days_remaining <= 7 && d.days_remaining >= 0);
  const all      = deadlines.filter(d => d.days_remaining >= 0);

  return (
    <div className="min-h-screen bg-[#080E0A] text-[#E8F5EC] font-sans">

      {/* ── TOP NAV ── */}
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-[#1A2E1E] bg-[#080E0A]/95 px-6 py-4 backdrop-blur">
        <span className="font-[Syne] text-xl font-extrabold text-[#00C968]">
          Tax<span className="text-[#E8F5EC]">Ping</span>
        </span>

        {/* Desktop tab nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition
                ${activeTab === id
                  ? "bg-[#00C968]/10 text-[#00C968] border border-[#00C968]/30"
                  : "text-[#6B8C72] hover:text-[#E8F5EC]"}`}>
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-[#6B8C72] sm:block">{user?.email}</span>
          <span className="rounded-full border border-[#00C968]/30 bg-[#00C968]/10 px-3 py-1 text-[11px] font-semibold text-[#00C968]">
            {user?.plan?.toUpperCase()}
          </span>
          <button onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1A2E1E] px-3 py-2 text-sm text-[#6B8C72] transition hover:border-[#00C968]/50 hover:text-[#E8F5EC]">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      {/* Mobile tab nav */}
      <div className="flex gap-1 border-b border-[#1A2E1E] bg-[#080E0A] px-4 py-2 md:hidden">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition
              ${activeTab === id ? "bg-[#00C968]/10 text-[#00C968]" : "text-[#6B8C72]"}`}>
            <Icon size={13} />{label}
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-[1200px] p-6">

        {/* ── TAB: DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <>
            {/* Alert banner */}
            {upcoming.length > 0 && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-200">
                <AlertCircle size={18} className="shrink-0 text-red-500" />
                <span>
                  <strong className="text-white">{upcoming.length} deadline(s)</strong> due within 7 days. File now to avoid penalties!
                </span>
              </div>
            )}

            {/* Stats */}
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total Deadlines", value: all.length,      icon: <Calendar size={20} className="text-[#00C968]" /> },
                { label: "Due This Week",   value: upcoming.length, icon: <Clock size={20} className="text-yellow-400" /> },
                { label: "GSTINs Tracked", value: gstins.length,   icon: <CheckCircle size={20} className="text-[#00C968]" /> },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between rounded-[12px] border border-[#1A2E1E] bg-[#0F1A12] p-6">
                  <div>
                    <div className="font-[Syne] text-4xl font-extrabold">{s.value}</div>
                    <div className="mt-2 text-sm text-[#6B8C72]">{s.label}</div>
                  </div>
                  {s.icon}
                </div>
              ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              {/* Deadlines list */}
              <div>
                <h2 className="mb-4 flex items-center gap-2 font-[Syne] text-lg font-extrabold">
                  <Bell size={16} className="text-[#00C968]" /> Upcoming Deadlines
                </h2>
                <div className="flex flex-col gap-3">
                  {all.slice(0, 10).map(d => {
                    const c = urgencyColor(d.days_remaining);
                    return (
                      <div key={d.key}
                        className="flex items-center justify-between gap-4 rounded-[10px] border border-[#1A2E1E] bg-[#0F1A12] p-4">
                        <div>
                          <div className="mb-1 text-sm font-semibold text-white">{c.badge} {d.name}</div>
                          <div className="text-xs text-[#6B8C72]">{d.description}</div>
                        </div>
                        <div className="shrink-0 text-right text-sm">
                          <div className="text-[#6B8C72]">{d.due_date}</div>
                          <div className={`mt-1 font-semibold ${c.text}`}>
                            {d.days_remaining === 0 ? "Due Today!" : `${d.days_remaining}d left`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {all.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#1A2E1E] p-8 text-center text-sm text-[#6B8C72]">
                      No upcoming deadlines
                    </div>
                  )}
                </div>
              </div>

              {/* GSTINs panel */}
              <div>
                <h2 className="mb-4 font-[Syne] text-lg font-extrabold">Your GSTINs</h2>

                <div className="mb-4 rounded-[12px] border border-[#1A2E1E] bg-[#0F1A12] p-5">
                  <input value={bizName} onChange={e => setBizName(e.target.value)}
                    placeholder="Business name (optional)"
                    className="mb-3 w-full rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 text-sm text-[#E8F5EC] outline-none focus:border-[#00C968] transition" />
                  <input value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())}
                    placeholder="Enter GSTIN (15 chars)" maxLength={15}
                    className="mb-3 w-full rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 font-mono text-sm text-[#E8F5EC] outline-none focus:border-[#00C968] transition" />
                  {error && <div className="mb-3 text-sm text-red-400">{error}</div>}
                  <button
                    onClick={() => addGstin.mutate({ gstin, business_name: bizName })}
                    disabled={gstin.length !== 15}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00C968] py-3 text-sm font-semibold text-black transition disabled:cursor-not-allowed disabled:bg-[#1A2E1E] disabled:text-[#6B8C72]">
                    <Plus size={15} /> Add GSTIN
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {gstins.map(g => (
                    <div key={g.id}
                      className="flex items-center justify-between rounded-[10px] border border-[#1A2E1E] bg-[#0F1A12] p-4">
                      <div>
                        <div className="font-mono text-sm text-[#00C968]">{g.gstin}</div>
                        <div className="mt-1 text-xs text-[#6B8C72]">{g.business_name || g.state}</div>
                      </div>
                      <button onClick={() => removeGstin.mutate(g.id)}
                        className="rounded-lg p-2 text-[#6B8C72] transition hover:text-red-400">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                  {gstins.length === 0 && (
                    <div className="rounded-[10px] border border-dashed border-[#1A2E1E] bg-[#0F1A12] p-6 text-center text-sm text-[#6B8C72]">
                      Add your GSTIN to start tracking deadlines
                    </div>
                  )}
                </div>

                {/* Quick links to new features */}
                {gstins.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <button onClick={() => setActiveTab("itc")}
                      className="w-full rounded-xl border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-left transition hover:border-[#00C968]/30">
                      <div className="flex items-center gap-2">
                        <GitMerge size={15} className="text-[#00C968]" />
                        <span className="text-sm font-medium text-[#E8F5EC]">Check ITC Mismatches →</span>
                      </div>
                      <p className="mt-1 pl-[23px] text-xs text-[#6B8C72]">Reconcile Books vs GSTR-2B</p>
                    </button>
                    <button onClick={() => setActiveTab("tds")}
                      className="w-full rounded-xl border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-left transition hover:border-[#00C968]/30">
                      <div className="flex items-center gap-2">
                        <Receipt size={15} className="text-[#00C968]" />
                        <span className="text-sm font-medium text-[#E8F5EC]">TDS Section Suggester →</span>
                      </div>
                      <p className="mt-1 pl-[23px] text-xs text-[#6B8C72]">Auto-suggest 194C vs 194J and more</p>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ── TAB: ITC MISMATCH ── */}
        {activeTab === "itc" && <ITCMismatch gstins={gstins} />}

        {/* ── TAB: TDS SUGGESTER ── */}
        {activeTab === "tds" && <TDSSuggester />}
      </div>
    </div>
  );
}
