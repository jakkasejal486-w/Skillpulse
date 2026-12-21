import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Shield, Activity, Users, Database, Cpu, Terminal, Layers, Settings,
  LogOut, Search, Bell, RefreshCw, CheckCircle2, AlertTriangle, XCircle,
  Play, Pause, Filter, Plus, ArrowUpRight, ChevronRight, Download, Server,
  HardDrive, Sparkles, Zap, Sliders, Check, X, ExternalLink, Flame, Menu,
  Eye, SlidersHorizontal, Clock, MapPin, Building2
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const ADMIN_MENU = [
  { id: "overview", label: "Command Center", icon: Activity, color: "#00E5FF", badge: "LIVE" },
  { id: "users", label: "User Directory", icon: Users, color: "#9C27F4", badge: "1.2k" },
  { id: "opportunities", label: "Opportunity Moderation", icon: Layers, color: "#FF2D78" },
  { id: "ingestion", label: "Crawler & Ingestion", icon: Database, color: "#FF9E00" },
  { id: "ai-engine", label: "AI & Vector Governance", icon: Cpu, color: "#00E676" },
  { id: "audit-logs", label: "Security & Audit Trail", icon: Terminal, color: "#00E5FF" },
  { id: "settings", label: "Platform Config", icon: Settings, color: "#A0AEC0" }
];

function getToken() {
  return localStorage.getItem("token");
}

function getErrorMessage(payload, fallback) {
  return payload?.message || payload?.error || fallback;
}

function normalizeOpportunity(item) {
  return {
    ...item,
    id: item.id,
    title: item.title || "Untitled opportunity",
    description: item.description || "",
    organization: item.organization || "Not specified",
    submittedBy: item.submitted_by || item.submittedBy || item.organization || "Not specified",
    type: item.type || "opportunity",
    location: item.location || "Not specified",
    applicationLink: item.application_link || item.applicationLink || "",
    deadline: item.deadline || null,
    status: String(item.status || "pending").toLowerCase(),
    createdAt: item.created_at || item.createdAt || null
  };
}

export default function AdminDashboard({ onNavigate }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [opportunities, setOpportunities] = useState([]);
  const [loadingOpportunities, setLoadingOpportunities] = useState(false);
  const [opportunityError, setOpportunityError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const showToast = useCallback((message, type = "success") => {
    setToastMessage(message);
    setToastType(type);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToastMessage(""), 3500);
  }, []);

  // Fetch real records from PostgreSQL through the protected admin API.
  const fetchOpportunities = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setOpportunityError("Admin login token not found. Please log in again.");
      setOpportunities([]);
      return;
    }

    setLoadingOpportunities(true);
    setOpportunityError("");
    try {
      const response = await fetch(`${API_BASE}/api/admin/opportunities`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.success === false) {
        throw new Error(getErrorMessage(payload, `Could not load opportunities (${response.status})`));
      }

      // Supports APIs returning either { data: [...] } or { data: { rows: [...] } }.
      const rows = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.data?.rows)
          ? payload.data.rows
          : Array.isArray(payload.opportunities)
            ? payload.opportunities
            : [];

      setOpportunities(rows.map(normalizeOpportunity));
    } catch (error) {
      setOpportunityError(error.message || "Unable to connect to the admin API.");
    } finally {
      setLoadingOpportunities(false);
    }
  }, []);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // Persist Publish / Reject to the database. Never update only local React state.
  const updateOpportunityStatus = async (id, status) => {
    const token = getToken();
    if (!token) {
      showToast("Admin login token not found. Please log in again.", "error");
      return;
    }

    setUpdatingId(id);
    try {
      const response = await fetch(`${API_BASE}/api/admin/opportunities/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.success === false) {
        throw new Error(getErrorMessage(payload, `Status update failed (${response.status})`));
      }

      // Refresh from the database so the UI always reflects the saved status.
      await fetchOpportunities();
      showToast(
        status === "approved"
          ? "Opportunity published successfully. It is now approved in the database."
          : "Opportunity rejected successfully. The database status has been updated."
      );
    } catch (error) {
      showToast(error.message || "Could not update opportunity status.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleTriggerSync = () => {
    showToast("Crawler sync is not connected to this backend task.", "info");
  };

  const pendingCount = useMemo(
    () => opportunities.filter(item => item.status === "pending").length,
    [opportunities]
  );
  const approvedCount = useMemo(
    () => opportunities.filter(item => item.status === "approved").length,
    [opportunities]
  );
  const rejectedCount = useMemo(
    () => opportunities.filter(item => item.status === "rejected").length,
    [opportunities]
  );

  const filteredOpportunities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return opportunities;
    return opportunities.filter(item =>
      [
        item.title, item.organization, item.submittedBy, item.type,
        item.location, item.status, String(item.id)
      ].some(value => String(value || "").toLowerCase().includes(query))
    );
  }, [opportunities, searchQuery]);

  const statusStyle = status => {
    if (status === "approved") return "bg-[#00E676]/20 text-[#00E676] border-[#00E676]/30";
    if (status === "rejected") return "bg-red-500/20 text-red-400 border-red-500/30";
    return "bg-[#FF9E00]/20 text-[#FF9E00] border-[#FF9E00]/30";
  };

  const formatDate = value => {
    if (!value) return "Not specified";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
  };

  const OpportunityCard = ({ item }) => (
    <article key={item.id} className="p-5 rounded-2xl glass border border-white/10 hover:border-[#FF2D78]/30 transition-all space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FF2D78]/20 text-[#FF2D78] border border-[#FF2D78]/30">
            {item.type.replaceAll("_", " ").toUpperCase()}
          </span>
          <span className="text-xs text-gray-400 font-mono">ID: {item.id}</span>
          <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${statusStyle(item.status)}`}>
            {item.status.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {item.status !== "approved" && (
            <button
              type="button"
              disabled={updatingId === item.id}
              onClick={() => updateOpportunityStatus(item.id, "approved")}
              className="px-3 py-1.5 rounded-lg bg-[#00E676]/20 text-[#00E676] hover:bg-[#00E676]/30 text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
            >
              <Check size={14} /> {updatingId === item.id ? "Saving..." : "Publish"}
            </button>
          )}
          {item.status !== "rejected" && (
            <button
              type="button"
              disabled={updatingId === item.id}
              onClick={() => updateOpportunityStatus(item.id, "rejected")}
              className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
            >
              <X size={14} /> Reject
            </button>
          )}
        </div>
      </div>

      <h3 className="text-base font-bold text-white">{item.title}</h3>
      {item.description && <p className="text-xs leading-5 text-gray-400">{item.description}</p>}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-400">
        <span className="inline-flex items-center gap-1"><Building2 size={13} /> {item.organization}</span>
        <span className="inline-flex items-center gap-1"><MapPin size={13} /> {item.location}</span>
        <span className="inline-flex items-center gap-1"><Clock size={13} /> Deadline: {formatDate(item.deadline)}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
        <span>Submitted by: <strong className="text-white">{item.submittedBy}</strong></span>
        {item.applicationLink && (
          <a href={item.applicationLink} target="_blank" rel="noreferrer"
             className="inline-flex items-center gap-1 text-[#00E5FF] hover:underline">
            View application <ExternalLink size={12} />
          </a>
        )}
      </div>
    </article>
  );

  return (
    <div className="min-h-screen bg-[#08080F] text-white flex relative selection:bg-[#FF2D78] selection:text-white">
      <div className="fixed inset-0 bg-grid pointer-events-none opacity-40 z-0" />
      <div className="fixed top-0 right-1/4 w-96 h-96 bg-[#9C27F4]/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed bottom-10 left-1/4 w-80 h-80 bg-[#00E5FF]/10 rounded-full blur-3xl pointer-events-none z-0" />

      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-4 py-3 rounded-xl glass border shadow-2xl ${
          toastType === "error" ? "border-red-500/40" : "border-[#00E5FF]/40"
        }`}>
          <Sparkles size={16} className={toastType === "error" ? "text-red-400" : "text-[#00E5FF]"} />
          <span className="text-xs font-semibold text-white">{toastMessage}</span>
          <button onClick={() => setToastMessage("")} className="text-gray-400 hover:text-white"><X size={14} /></button>
        </div>
      )}

      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 lg:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 glass-dark border-r border-white/10 ${
          sidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full lg:translate-x-0"
        }`}
        style={{
          background: "linear-gradient(180deg, rgba(8,8,15,.98) 0%, rgba(13,10,24,.98) 100%)",
          borderRight: "1px solid rgba(0,229,255,.15)",
          boxShadow: "4px 0 24px rgba(0,0,0,.6)"
        }}
      >
        <div className="h-[72px] p-4 flex items-center justify-between border-b border-white/10 flex-shrink-0">
          <div onClick={() => setActiveTab("overview")} className="flex items-center gap-3 cursor-pointer overflow-hidden">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                 style={{ background: "linear-gradient(135deg,#00E5FF,#9C27F4 50%,#FF2D78)", boxShadow: "0 0 20px rgba(0,229,255,.4)" }}>
              <Shield size={20} />
            </div>
            {sidebarOpen && <div className="truncate">
              <div className="font-black text-lg tracking-tight"><span className="text-[#00E5FF]">ADMIN</span> NEXUS</div>
              <div className="text-[10px] text-gray-400 font-mono">● ROOT // v2.4.0</div>
            </div>}
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hidden lg:block">
            <Menu size={18} />
          </button>
        </div>

        <div className="p-3 border-b border-white/5 flex-shrink-0">
          <div className={`flex items-center gap-3 p-2 rounded-xl glass border border-[#00E5FF]/10 ${sidebarOpen ? "" : "justify-center"}`}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs"
                 style={{ background: "linear-gradient(135deg,#00E5FF,#9C27F4)" }}>SA</div>
            {sidebarOpen && <div>
              <div className="text-xs font-bold">Super Admin <span className="text-[9px] text-[#00E5FF]">L4</span></div>
              <div className="text-[10px] text-gray-400 font-mono">Admin session</div>
            </div>}
          </div>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-2 py-3 space-y-1">
          {ADMIN_MENU.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return <button key={item.id} onClick={() => setActiveTab(item.id)}
              title={!sidebarOpen ? item.label : undefined}
              className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                active ? "text-white" : "text-gray-400 hover:text-gray-200 hover:bg-white/[.04]"
              }`}
              style={active ? {
                background: `linear-gradient(90deg,${item.color}25,rgba(255,255,255,.03))`,
                borderLeft: `3px solid ${item.color}`
              } : {}}>
              <span style={{ color: active ? item.color : "inherit" }}><Icon size={18} /></span>
              {sidebarOpen && <span className="truncate">{item.label}</span>}
              {sidebarOpen && item.badge && <span className="ml-auto text-[9px] font-black text-gray-300">{item.badge}</span>}
            </button>;
          })}
        </nav>

        <div className="p-3 border-t border-white/10 flex-shrink-0 space-y-1.5">
          <button onClick={() => onNavigate?.("dashboard")} className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/10">
            <ExternalLink size={15} /> {sidebarOpen && "User Dashboard"}
          </button>
          <button onClick={() => onNavigate?.("landing")} className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10">
            <LogOut size={15} /> {sidebarOpen && "Exit Nexus"}
          </button>
        </div>
      </aside>

      <div className={`flex-1 min-w-0 min-h-screen transition-all duration-300 ${sidebarOpen ? "lg:pl-64" : "lg:pl-20"}`}>
        <header className={`fixed top-0 right-0 z-20 h-16 px-6 flex items-center justify-between border-b border-white/10 transition-all ${
          sidebarOpen ? "left-0 lg:left-64" : "left-0 lg:left-20"
        }`} style={{ background: "rgba(8,8,15,.94)", backdropFilter: "blur(20px)", borderBottomColor: "rgba(0,229,255,.15)" }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-xl glass text-gray-300"><Menu size={18} /></button>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#00E5FF]/20 text-[#00E5FF] inline-block">SYSTEM ADMINISTRATION</div>
              <h1 className="text-lg font-black capitalize">{ADMIN_MENU.find(m => m.id === activeTab)?.label || "Command Center"}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search opportunities..." className="w-full pl-9 pr-3 py-2 rounded-xl text-xs text-white glass bg-white/5 border border-white/10 focus:outline-none focus:border-[#00E5FF]/50" />
            </div>
            <button onClick={fetchOpportunities} disabled={loadingOpportunities}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-black disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#00E5FF,#00E676)" }}>
              <RefreshCw size={13} className={loadingOpportunities ? "animate-spin" : ""} /> Refresh
            </button>
            <button onClick={() => onNavigate?.("dashboard")} className="hidden sm:flex px-3 py-2 rounded-xl glass border border-white/10 text-xs text-gray-300 hover:text-white">
              User Mode <ArrowUpRight size={13} />
            </button>
          </div>
        </header>

        <main className="mt-16 p-6 space-y-6 max-w-7xl w-full mx-auto relative z-10">
          {activeTab === "overview" && (
            <section className="space-y-6">
              <div className="p-6 rounded-2xl glass-dark border border-[#00E5FF]/20"
                   style={{ background: "linear-gradient(135deg,rgba(8,8,15,.95),rgba(13,20,36,.95))" }}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF]">SRS 9.2 SYSTEM ADMINISTRATION CORE</span>
                    <h2 className="text-2xl font-black mt-3">Platform Telemetry & Real-Time Orchestration</h2>
                    <p className="text-xs text-gray-400 mt-2">Manage opportunity submissions and publish verified opportunities to student feeds.</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="p-3 rounded-xl glass border border-white/10 text-center min-w-[90px]">
                      <div className="text-lg font-black text-[#FF9E00]">{pendingCount}</div><div className="text-[10px] text-gray-400">PENDING</div>
                    </div>
                    <div className="p-3 rounded-xl glass border border-white/10 text-center min-w-[90px]">
                      <div className="text-lg font-black text-[#00E676]">{approvedCount}</div><div className="text-[10px] text-gray-400">PUBLISHED</div>
                    </div>
                    <div className="p-3 rounded-xl glass border border-white/10 text-center min-w-[90px]">
                      <div className="text-lg font-black text-red-400">{rejectedCount}</div><div className="text-[10px] text-gray-400">REJECTED</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ["Total Opportunities", opportunities.length, Layers, "#00E5FF"],
                  ["Pending Moderation", pendingCount, AlertTriangle, "#FF9E00"],
                  ["Published", approvedCount, CheckCircle2, "#00E676"],
                  ["Rejected", rejectedCount, XCircle, "#FF2D78"]
                ].map(([label, value, Icon, color]) => (
                  <div key={label} className="p-4 rounded-xl glass border border-white/10">
                    <div className="flex justify-between text-xs text-gray-400"><span>{label}</span><Icon size={16} color={color} /></div>
                    <div className="text-2xl font-black mt-2">{value}</div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl glass border border-white/10 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div><h3 className="text-sm font-bold flex items-center gap-2"><Flame size={16} className="text-[#FF2D78]" /> Urgent Moderation Approvals</h3>
                    <p className="text-[11px] text-gray-400">Live records fetched from the backend</p></div>
                  <button onClick={() => setActiveTab("opportunities")} className="text-xs text-[#00E5FF]">View All <ChevronRight size={14} /></button>
                </div>
                {loadingOpportunities ? <p className="text-xs text-gray-400">Loading opportunities...</p> :
                  opportunityError ? <p className="text-xs text-red-400">{opportunityError}</p> :
                  opportunities.filter(item => item.status === "pending").slice(0, 5).map(item => (
                    <OpportunityCard key={item.id} item={item} />
                  ))}
                {!loadingOpportunities && !opportunityError && pendingCount === 0 &&
                  <p className="text-xs text-gray-400">There are no pending opportunities.</p>}
              </div>
            </section>
          )}

          {activeTab === "opportunities" && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2"><Layers size={20} className="text-[#FF2D78]" /> Inbound Opportunity Moderation Queue</h2>
                  <p className="text-xs text-gray-400 mt-1">Publish or reject opportunities stored in PostgreSQL.</p>
                </div>
                <div className="text-xs text-gray-400 font-mono">{pendingCount} Pending Review</div>
              </div>

              <div className="flex flex-wrap gap-2">
                {["all", "pending", "approved", "rejected"].map(status => (
                  <button key={status} onClick={() => setSearchQuery(status === "all" ? "" : status)}
                    className="px-3 py-1.5 rounded-lg glass border border-white/10 text-xs capitalize hover:border-[#00E5FF]/40">{status}</button>
                ))}
              </div>

              {loadingOpportunities && <p className="text-sm text-gray-400">Loading opportunities from database...</p>}
              {opportunityError && (
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-300">
                  {opportunityError}
                  <button onClick={fetchOpportunities} className="ml-3 underline">Try again</button>
                </div>
              )}
              {!loadingOpportunities && !opportunityError && filteredOpportunities.length === 0 &&
                <div className="p-8 rounded-2xl glass border border-white/10 text-center">
                  <Layers size={28} className="mx-auto text-gray-500 mb-2" />
                  <p className="text-sm font-semibold">No matching opportunities found</p>
                  <p className="text-xs text-gray-400 mt-1">Create an opportunity or clear the search field.</p>
                </div>}
              <div className="grid grid-cols-1 gap-4">
                {filteredOpportunities.map(item => <OpportunityCard key={item.id} item={item} />)}
              </div>
            </section>
          )}

          {activeTab !== "overview" && activeTab !== "opportunities" && (
            <section className="p-6 rounded-2xl glass border border-white/10">
              <h2 className="text-xl font-bold">{ADMIN_MENU.find(item => item.id === activeTab)?.label}</h2>
              <p className="text-sm text-gray-400 mt-2">
                This module's original UI can remain in your project. The backend-connected opportunity moderation
                workflow is implemented in this replacement. Select Opportunity Moderation to review records.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
