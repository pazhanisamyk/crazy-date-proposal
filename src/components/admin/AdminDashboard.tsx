'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Lock,
  LogOut,
  Database,
  Sparkles,
  FileText,
  Trash2,
  Save,
  Plus,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RotateCcw,
  Download,
  Search,
  ArrowUp,
  ArrowDown,
  Loader2,
  Calendar,
  Clock,
} from 'lucide-react';
import { DateProposalRecord, SiteConfig, VibeOption } from '@/types/dating';
import {
  AVAILABLE_ASSET_IMAGES,
  cloneDefaultSiteConfig,
  formatDisplayDate,
  formatDisplayTime,
} from '@/lib/defaultSiteConfig';
import ConfirmModal from './ConfirmModal';

type DbStatus = {
  configured: boolean;
  connected: boolean;
  databaseName: string;
  message: string;
};

type AdminTab = 'proposals' | 'vibes' | 'content' | 'database';

type ToastState = {
  type: 'success' | 'error';
  message: string;
} | null;

type ConfirmAction =
  | { type: 'delete-one'; id: string; label: string }
  | { type: 'delete-all' }
  | { type: 'reset-config' }
  | null;

export default function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('proposals');
  const [config, setConfig] = useState<SiteConfig>(cloneDefaultSiteConfig());
  const [proposals, setProposals] = useState<DateProposalRecord[]>([]);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastState>(null);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [isConfirmRunning, setIsConfirmRunning] = useState(false);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  }, []);

  const fetchAdminData = useCallback(async () => {
    const [cfgRes, propRes] = await Promise.all([
      fetch('/api/admin/config', { cache: 'no-store' }),
      fetch('/api/admin/proposals', { cache: 'no-store' }),
    ]);

    if (cfgRes.status === 401 || propRes.status === 401) {
      setAuthenticated(false);
      return;
    }

    const cfgJson = await cfgRes.json();
    const propJson = await propRes.json();

    if (cfgJson.config) {
      setConfig(cfgJson.config);
      setHasUnsavedChanges(false);
    }
    if (cfgJson.dbStatus) setDbStatus(cfgJson.dbStatus);
    if (Array.isArray(propJson.proposals)) setProposals(propJson.proposals);
    if (propJson.dbStatus) setDbStatus(propJson.dbStatus);
  }, []);

  const loadAdminData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      await fetchAdminData();
    } catch {
      showToast('error', 'Failed to fetch admin data.');
    } finally {
      setIsLoadingData(false);
    }
  }, [fetchAdminData, showToast]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setAuthenticated(Boolean(json?.authenticated));
        setPasswordConfigured(json?.passwordConfigured !== false);
        setAuthChecked(true);
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    Promise.all([
      fetch('/api/admin/config', { cache: 'no-store' }),
      fetch('/api/admin/proposals', { cache: 'no-store' }),
    ])
      .then(async ([cfgRes, propRes]) => {
        if (!active) return;
        if (cfgRes.status === 401 || propRes.status === 401) {
          setAuthenticated(false);
          return;
        }
        const [cfgJson, propJson] = await Promise.all([cfgRes.json(), propRes.json()]);
        if (!active) return;
        if (cfgJson.config) {
          setConfig(cfgJson.config);
          setHasUnsavedChanges(false);
        }
        if (cfgJson.dbStatus) setDbStatus(cfgJson.dbStatus);
        if (Array.isArray(propJson.proposals)) setProposals(propJson.proposals);
        if (propJson.dbStatus) setDbStatus(propJson.dbStatus);
      })
      .catch(() => {
        if (active) showToast('error', 'Failed to fetch admin data.');
      });

    return () => {
      active = false;
    };
  }, [authenticated, showToast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json?.error || 'Incorrect password.');
        return;
      }
      setAuthenticated(true);
      setPasswordInput('');
    } catch {
      setLoginError('Unable to sign in. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setProposals([]);
  };

  const updateConfigField = (updater: (prev: SiteConfig) => SiteConfig) => {
    setConfig((prev) => updater(prev));
    setHasUnsavedChanges(true);
  };

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast('error', json?.error || 'Failed to save configuration.');
        return;
      }
      if (json.config) setConfig(json.config);
      setHasUnsavedChanges(false);
      showToast('success', 'All site changes permanently saved to MongoDB Atlas!');
    } catch {
      showToast('error', 'Network error saving configuration.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    setIsConfirmRunning(true);
    try {
      if (confirmAction.type === 'delete-one') {
        const res = await fetch(`/api/admin/proposals/${confirmAction.id}`, {
          method: 'DELETE',
        });
        const json = await res.json();
        if (!res.ok) {
          showToast('error', json?.error || 'Failed to delete stored record.');
          return;
        }
        setProposals((prev) => prev.filter((p) => p._id !== confirmAction.id));
        showToast('success', 'Record permanently deleted from MongoDB Atlas.');
      } else if (confirmAction.type === 'delete-all') {
        const res = await fetch('/api/admin/proposals', { method: 'DELETE' });
        const json = await res.json();
        if (!res.ok) {
          showToast('error', json?.error || 'Failed to delete stored data.');
          return;
        }
        setProposals([]);
        showToast(
          'success',
          `Permanently deleted ${json.deletedCount ?? 0} stored record(s) from database.`
        );
      } else if (confirmAction.type === 'reset-config') {
        const res = await fetch('/api/admin/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset' }),
        });
        const json = await res.json();
        if (!res.ok) {
          showToast('error', json?.error || 'Failed to reset site content.');
          return;
        }
        if (json.config) setConfig(json.config);
        setHasUnsavedChanges(false);
        showToast('success', 'Site content and vibes reset to defaults in MongoDB Atlas.');
      }
      setConfirmAction(null);
    } catch {
      showToast('error', 'Operation failed.');
    } finally {
      setIsConfirmRunning(false);
    }
  };

  const handleAddVibe = () => {
    const newVibe: VibeOption = {
      id: `vibe-${Date.now()}`,
      name: 'New Vibe ✨',
      image: '/assets/surprise_me.jpg',
      enabled: true,
    };
    updateConfigField((prev) => ({
      ...prev,
      vibeSelector: {
        ...prev.vibeSelector,
        vibes: [...prev.vibeSelector.vibes, newVibe],
      },
    }));
  };

  const handleUpdateVibe = (index: number, patch: Partial<VibeOption>) => {
    updateConfigField((prev) => {
      const next = [...prev.vibeSelector.vibes];
      next[index] = { ...next[index], ...patch };
      return {
        ...prev,
        vibeSelector: { ...prev.vibeSelector, vibes: next },
      };
    });
  };

  const handleMoveVibe = (index: number, dir: -1 | 1) => {
    updateConfigField((prev) => {
      const next = [...prev.vibeSelector.vibes];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return {
        ...prev,
        vibeSelector: { ...prev.vibeSelector, vibes: next },
      };
    });
  };

  const handleRemoveVibe = (index: number) => {
    updateConfigField((prev) => ({
      ...prev,
      vibeSelector: {
        ...prev.vibeSelector,
        vibes: prev.vibeSelector.vibes.filter((_, i) => i !== index),
      },
    }));
  };

  const handleExportProposals = () => {
    const blob = new Blob([JSON.stringify(proposals, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `date-proposals-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredProposals = proposals.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const vibesText = p.vibeSnapshots.map((v) => v.name).join(' ').toLowerCase();
    return (
      p.date.toLowerCase().includes(q) ||
      p.time.toLowerCase().includes(q) ||
      vibesText.includes(q) ||
      (p.note || '').toLowerCase().includes(q)
    );
  });

  const topVibeName = useMemo(() => {
    const counts = new Map<string, number>();
    for (const proposal of proposals) {
      for (const snap of proposal.vibeSnapshots) {
        counts.set(snap.name, (counts.get(snap.name) || 0) + 1);
      }
    }
    let bestName = 'No data yet';
    let bestCount = 0;
    for (const [name, count] of counts.entries()) {
      if (count > bestCount) {
        bestCount = count;
        bestName = name;
      }
    }
    return bestName;
  }, [proposals]);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Loader2 className="animate-spin text-pink-500" size={36} />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 border border-pink-500/20 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-4">
              <Lock size={26} />
            </div>
            <h1 className="text-2xl font-black text-white text-glow">Admin Control Panel</h1>
            <p className="text-xs text-zinc-400 mt-1.5">
              Enter your <code className="text-pink-400">ADMIN_PASSWORD</code> from{' '}
              <code className="text-pink-400">.env</code> to manage site data & MongoDB records.
            </p>
          </div>

          {!passwordConfigured && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              <code>ADMIN_PASSWORD</code> is not set in <code>.env</code>. Add it and restart the server.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password..."
                className="w-full px-4 py-3 pr-11 rounded-xl glass-input text-sm"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 font-semibold flex items-center gap-1.5">
                <AlertCircle size={14} /> {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn || !passwordConfigured}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-sm tracking-wide shadow-[0_0_15px_rgba(219,39,119,0.3)] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoggingIn && <Loader2 size={16} className="animate-spin" />}
              UNLOCK ADMIN PANEL
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs text-zinc-500 hover:text-pink-400 transition-colors inline-flex items-center gap-1"
            >
              ← Back to Date Proposal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-6xl mx-auto p-4 md:p-8 space-y-6">
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-xs font-bold ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/90 border-rose-500/40 text-rose-300'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      <header className="glass-card rounded-2xl p-5 border border-pink-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-black text-white text-glow">
              💖 Date Proposal Admin
            </h1>
            {dbStatus && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  dbStatus.connected
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    dbStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                {dbStatus.connected ? `MongoDB Atlas (${dbStatus.databaseName})` : 'DB Not Connected'}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Control all site copy, food/vibe options, treaty promises, and permanently stored MongoDB Atlas submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadAdminData}
            disabled={isLoadingData}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={isLoadingData ? 'animate-spin' : ''} />
            Refresh
          </button>

          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-pink-300 flex items-center gap-1.5"
          >
            <ExternalLink size={13} />
            View Live Site
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-bold text-rose-300 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </header>

      {dbStatus && !dbStatus.connected && (
        <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
          <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">MongoDB Atlas connection required for permanent saves</p>
            <p className="text-amber-300/80 mt-0.5">{dbStatus.message}</p>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-2xl p-4 border border-white/10">
          <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">Sealed Dates</p>
          <p className="text-2xl font-black text-white mt-1">{proposals.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-4 border border-white/10">
          <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">Top Picked Vibe</p>
          <p className="text-sm font-black text-pink-400 mt-2 truncate">{topVibeName}</p>
        </div>
        <div className="glass-card rounded-2xl p-4 border border-white/10">
          <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">Active Vibes</p>
          <p className="text-2xl font-black text-purple-400 mt-1">
            {config.vibeSelector.vibes.filter((v) => v.enabled !== false).length} /{' '}
            {config.vibeSelector.vibes.length}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4 border border-white/10">
          <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">Latest Date Pick</p>
          <p className="text-sm font-bold text-zinc-200 mt-2 truncate">
            {proposals[0] ? formatDisplayDate(proposals[0].date) : 'No submissions yet'}
          </p>
        </div>
      </div>

      {/* Navigation Tabs & Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-2">
          {[
            { id: 'proposals', label: 'Stored Data (DB)', icon: Database },
            { id: 'vibes', label: 'Vibes & Menu', icon: Sparkles },
            { id: 'content', label: 'Full Site Content', icon: FileText },
            { id: 'database', label: 'Database Controls', icon: Trash2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white border-pink-400/50 shadow-[0_0_15px_rgba(219,39,119,0.3)]'
                    : 'bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {(activeTab === 'vibes' || activeTab === 'content') && (
          <button
            type="button"
            disabled={isSavingConfig}
            onClick={handleSaveConfig}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
              hasUnsavedChanges
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_18px_rgba(16,185,129,0.4)] animate-pulse'
                : 'bg-emerald-600/80 hover:bg-emerald-600 text-white'
            }`}
          >
            {isSavingConfig ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {hasUnsavedChanges ? 'SAVE UNSAVED CHANGES' : 'SAVED TO DATABASE'}
          </button>
        )}
      </div>

      {/* TAB 1: STORED PROPOSALS */}
      {activeTab === 'proposals' && (
        <section className="glass-card rounded-2xl p-5 md:p-6 border border-white/10 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Permanent Stored Data (MongoDB Atlas)
              </h2>
              <p className="text-xs text-zinc-400">
                Every sealed date proposal saved from the live proposal flow.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search date, vibe, note..."
                  className="pl-8 pr-3 py-2 rounded-xl glass-input text-xs w-52"
                />
              </div>

              <button
                type="button"
                disabled={proposals.length === 0}
                onClick={handleExportProposals}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Download size={13} />
                Export JSON
              </button>

              <button
                type="button"
                disabled={proposals.length === 0}
                onClick={() => setConfirmAction({ type: 'delete-all' })}
                className="px-3.5 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Trash2 size={13} />
                Delete All Stored Data
              </button>
            </div>
          </div>

          {filteredProposals.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl">
              <Database size={32} className="mx-auto text-zinc-600 mb-3" />
              <p className="text-sm font-bold text-zinc-400">
                {proposals.length === 0
                  ? 'No stored date proposals in MongoDB Atlas yet.'
                  : 'No proposals match your search.'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Complete a date proposal on the live site to see it stored permanently here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProposals.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl bg-black/30 border border-white/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-white">
                        <Calendar size={13} className="text-pink-400" />
                        {formatDisplayDate(item.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-bold text-zinc-300">
                        <Clock size={13} className="text-purple-400" />
                        {formatDisplayTime(item.time)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                        Sealed ❤️
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        ID: {item._id}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.vibeSnapshots.map((v, idx) => (
                        <span
                          key={`${v.id}-${idx}`}
                          className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-300"
                        >
                          {v.name}
                        </span>
                      ))}
                    </div>

                    {item.note && (
                      <p className="text-xs text-zinc-400 italic">
                        Note: &ldquo;{item.note}&rdquo;
                      </p>
                    )}

                    <p className="text-[10px] text-zinc-500">
                      Submitted: {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        type: 'delete-one',
                        id: item._id,
                        label: `${formatDisplayDate(item.date)} at ${formatDisplayTime(item.time)}`,
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-300 flex items-center gap-1.5 shrink-0 self-start md:self-center cursor-pointer"
                  >
                    <Trash2 size={13} />
                    Delete Permanently
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: VIBES & MENU */}
      {activeTab === 'vibes' && (
        <section className="glass-card rounded-2xl p-5 md:p-6 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-white">Vibes & Date Menu</h2>
              <p className="text-xs text-zinc-400">
                Add, edit, enable/disable, or reorder food & activity options shown to your date.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddVibe}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus size={14} /> Add Vibe Item
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.vibeSelector.vibes.map((vibe, idx) => (
              <div
                key={`${vibe.id}-${idx}`}
                className={`rounded-2xl p-4 border bg-black/30 space-y-3 ${
                  vibe.enabled !== false ? 'border-white/10' : 'border-white/5 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={vibe.image || '/assets/surprise_me.jpg'}
                    alt={vibe.name}
                    className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0 bg-zinc-900"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={vibe.name}
                        onChange={(e) => handleUpdateVibe(idx, { name: e.target.value })}
                        placeholder="Item name (e.g. Pani Poori 😋)"
                        className="w-full px-3 py-1.5 rounded-lg glass-input text-xs font-bold"
                      />
                      <label className="flex items-center gap-1.5 text-[11px] text-zinc-300 shrink-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={vibe.enabled !== false}
                          onChange={(e) => handleUpdateVibe(idx, { enabled: e.target.checked })}
                          className="accent-pink-500"
                        />
                        Active
                      </label>
                    </div>

                    <input
                      type="text"
                      value={vibe.id}
                      onChange={(e) => handleUpdateVibe(idx, { id: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input text-[11px] font-mono text-zinc-400"
                      placeholder="slug-id"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={vibe.image}
                      onChange={(e) => handleUpdateVibe(idx, { image: e.target.value })}
                      placeholder="/assets/pani_poori.jpg or https://..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg glass-input text-[11px]"
                    />
                    <select
                      value={AVAILABLE_ASSET_IMAGES.includes(vibe.image) ? vibe.image : ''}
                      onChange={(e) => {
                        if (e.target.value) handleUpdateVibe(idx, { image: e.target.value });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-300"
                    >
                      <option value="">Asset preset...</option>
                      {AVAILABLE_ASSET_IMAGES.map((img) => (
                        <option key={img} value={img}>
                          {img.replace('/assets/', '')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveVibe(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveVibe(idx, 1)}
                        disabled={idx === config.vibeSelector.vibes.length - 1}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveVibe(idx)}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={11} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: FULL SITE CONTENT */}
      {activeTab === 'content' && (
        <section className="space-y-5">
          {/* General */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              1. General & Metadata
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Browser Page Title"
                value={config.general.siteTitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    general: { ...prev.general, siteTitle: v },
                  }))
                }
              />
              <FieldInput
                label="Footer Quote"
                value={config.general.footerText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    general: { ...prev.general, footerText: v },
                  }))
                }
              />
              <div className="md:col-span-2">
                <FieldInput
                  label="Page Description (SEO)"
                  value={config.general.siteDescription}
                  onChange={(v) =>
                    updateConfigField((prev) => ({
                      ...prev,
                      general: { ...prev.general, siteDescription: v },
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Welcome Screen */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              2. Welcome Screen & Evasive No Button
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.welcome.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    welcome: { ...prev.welcome, headline: v },
                  }))
                }
              />
              <FieldInput
                label="YES Button Text"
                value={config.welcome.yesButtonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    welcome: { ...prev.welcome, yesButtonText: v },
                  }))
                }
              />
              <FieldTextarea
                label="Subtitle"
                value={config.welcome.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    welcome: { ...prev.welcome, subtitle: v },
                  }))
                }
              />
              <FieldTextarea
                label="Evasive No Button Texts (one per line)"
                rows={4}
                value={config.welcome.noButtonTexts.join('\n')}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    welcome: {
                      ...prev.welcome,
                      noButtonTexts: v.split('\n'),
                    },
                  }))
                }
              />
            </div>
          </div>

          {/* Yes Confirmation */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              3. Yes Confirmation Screen
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Emoji Banner"
                value={config.yesConfirmation.emoji}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    yesConfirmation: { ...prev.yesConfirmation, emoji: v },
                  }))
                }
              />
              <FieldInput
                label="Headline"
                value={config.yesConfirmation.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    yesConfirmation: { ...prev.yesConfirmation, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Quote"
                value={config.yesConfirmation.quote}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    yesConfirmation: { ...prev.yesConfirmation, quote: v },
                  }))
                }
              />
              <FieldInput
                label="Next Button Text"
                value={config.yesConfirmation.buttonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    yesConfirmation: { ...prev.yesConfirmation, buttonText: v },
                  }))
                }
              />
            </div>
          </div>

          {/* Date Picker */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              4. Date & Time Picker Screen
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.datePicker.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Subtitle"
                value={config.datePicker.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, subtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Date Label"
                value={config.datePicker.dateLabel}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, dateLabel: v },
                  }))
                }
              />
              <FieldInput
                label="Time Label"
                value={config.datePicker.timeLabel}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, timeLabel: v },
                  }))
                }
              />
              <FieldInput
                label="Hint Text"
                value={config.datePicker.hintText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, hintText: v },
                  }))
                }
              />
              <FieldInput
                label="Selected Date Compliment"
                value={config.datePicker.selectedHintText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, selectedHintText: v },
                  }))
                }
              />
              <FieldInput
                label="Submit Button Text"
                value={config.datePicker.buttonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    datePicker: { ...prev.datePicker, buttonText: v },
                  }))
                }
              />
            </div>
          </div>

          {/* Vibe Selector Copy */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              5. Vibe Selector Copy
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.vibeSelector.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    vibeSelector: { ...prev.vibeSelector, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Subtitle"
                value={config.vibeSelector.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    vibeSelector: { ...prev.vibeSelector, subtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Next Button Text"
                value={config.vibeSelector.buttonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    vibeSelector: { ...prev.vibeSelector, buttonText: v },
                  }))
                }
              />
              <FieldInput
                label="Footer Quote"
                value={config.vibeSelector.footerQuote}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    vibeSelector: { ...prev.vibeSelector, footerQuote: v },
                  }))
                }
              />
            </div>
          </div>

          {/* Confirmation Screen */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              6. Confirmation Screen (supports {'{time}'})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.confirmation.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    confirmation: { ...prev.confirmation, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Subtitle (use {time} for selected time)"
                value={config.confirmation.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    confirmation: { ...prev.confirmation, subtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Quote"
                value={config.confirmation.quote}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    confirmation: { ...prev.confirmation, quote: v },
                  }))
                }
              />
              <FieldInput
                label="Accept Button Text"
                value={config.confirmation.buttonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    confirmation: { ...prev.confirmation, buttonText: v },
                  }))
                }
              />
            </div>
          </div>

          {/* Seal & Promise Screen */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              7. Official Date Treaty & Pinky Promise Screen
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.seal.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Treaty Card Title"
                value={config.seal.treatyTitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, treatyTitle: v },
                  }))
                }
              />
              <FieldTextarea
                label="Subtitle"
                value={config.seal.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, subtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Treaty Card Subtitle"
                value={config.seal.treatySubtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, treatySubtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Seal Button Text"
                value={config.seal.buttonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, buttonText: v },
                  }))
                }
              />
              <FieldInput
                label="Hold Hint Text"
                value={config.seal.holdHint}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, holdHint: v },
                  }))
                }
              />
              <FieldInput
                label="Stamp Badge Text"
                value={config.seal.stampText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    seal: { ...prev.seal, stampText: v },
                  }))
                }
              />
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <FieldTextarea
                  label="Pinky Promise Clauses (one per line)"
                  rows={4}
                  value={config.seal.promises.join('\n')}
                  onChange={(v) =>
                    updateConfigField((prev) => ({
                      ...prev,
                      seal: {
                        ...prev.seal,
                        promises: v.split('\n'),
                      },
                    }))
                  }
                />
                <FieldTextarea
                  label="Sealing Animation Steps (one per line)"
                  rows={4}
                  value={config.seal.processingSteps.join('\n')}
                  onChange={(v) =>
                    updateConfigField((prev) => ({
                      ...prev,
                      seal: {
                        ...prev.seal,
                        processingSteps: v.split('\n'),
                      },
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Success Screen */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-pink-400">
              8. Success VIP Date Pass Screen
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Headline"
                value={config.success.headline}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    success: { ...prev.success, headline: v },
                  }))
                }
              />
              <FieldInput
                label="Subtitle"
                value={config.success.subtitle}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    success: { ...prev.success, subtitle: v },
                  }))
                }
              />
              <FieldInput
                label="Quote"
                value={config.success.quote}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    success: { ...prev.success, quote: v },
                  }))
                }
              />
              <FieldInput
                label="Reset Button Text"
                value={config.success.resetButtonText}
                onChange={(v) =>
                  updateConfigField((prev) => ({
                    ...prev,
                    success: { ...prev.success, resetButtonText: v },
                  }))
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: DATABASE CONTROLS */}
      {activeTab === 'database' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl p-6 border border-rose-500/25 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Permanent Stored Data Cleanup
                </h3>
                <p className="text-xs text-zinc-400">
                  Permanently wipe all submitted date proposals from MongoDB Atlas.
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Currently storing <strong className="text-pink-400">{proposals.length}</strong>{' '}
              sealed date proposal(s) in MongoDB Atlas. Clicking below opens a confirmation popup before permanently deleting the collection documents.
            </p>

            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'delete-all' })}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-extrabold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.3)]"
            >
              <Trash2 size={14} />
              CLEAR PERMANENT STORED DATA FROM DATABASE
            </button>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-amber-500/25 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
                <RotateCcw size={20} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Reset Site Content & Vibes
                </h3>
                <p className="text-xs text-zinc-400">
                  Restore all screens, vibe items, and treaty clauses to defaults.
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Use this if you want to revert all text, vibe options, and treaty promises in{' '}
              <code className="text-amber-300">site_config</code> back to the original defaults. Requires confirmation.
            </p>

            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'reset-config' })}
              className="w-full py-3 rounded-xl bg-amber-600/25 hover:bg-amber-600/40 border border-amber-500/40 text-amber-200 font-extrabold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={14} />
              RESET SITE CONFIG TO DEFAULTS
            </button>
          </div>
        </section>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete-one'
            ? 'Permanently Delete Stored Record?'
            : confirmAction?.type === 'delete-all'
              ? 'Permanently Delete All Stored Data?'
              : 'Reset Site Content to Defaults?'
        }
        description={
          confirmAction?.type === 'delete-one'
            ? `Are you sure you want to permanently delete "${confirmAction.label}" from MongoDB Atlas? This action cannot be undone.`
            : confirmAction?.type === 'delete-all'
              ? `This will permanently delete all ${proposals.length} stored date proposal record(s) from your MongoDB Atlas database. This action cannot be undone.`
              : 'This will overwrite your current headlines, vibes, and treaty clauses in MongoDB Atlas with the default configuration.'
        }
        confirmLabel={
          confirmAction?.type === 'reset-config'
            ? 'Yes, Reset Config'
            : 'Yes, Delete Permanently'
        }
        variant={confirmAction?.type === 'reset-config' ? 'warning' : 'danger'}
        isLoading={isConfirmRunning}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-zinc-400 block">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl glass-input text-xs text-zinc-100"
      />
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-zinc-400 block">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl glass-input text-xs text-zinc-100 resize-y"
      />
    </div>
  );
}
