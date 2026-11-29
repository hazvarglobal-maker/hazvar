'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Download,
  Database,
  Lock,
  Layers,
  Server,
  Copy,
  Check,
  Shield,
  FileCode,
  HardDrive,
  Info,
  KeyRound,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { DOMAINS } from '@/lib/domains';

export default function AdminSettingsPage() {
  const [downloading, setDownloading] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedHashCmd, setCopiedHashCmd] = useState(false);
  const [domainSearch, setDomainSearch] = useState('');
  const [jsonViewTab, setJsonViewTab] = useState<'formatted' | 'raw'>('formatted');

  // System stats
  const [stats, setStats] = useState({
    workersCount: 0,
    leadsCount: 0,
    projectsCount: 0,
    loading: true,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    async function loadStats() {
      try {
        const [wRes, lRes, pRes] = await Promise.all([
          fetch('/api/admin/workers?pageSize=1'),
          fetch('/api/admin/leads?pageSize=1'),
          fetch('/api/admin/projects'),
        ]);

        const w = wRes.ok ? await wRes.json() : { total: 0 };
        const l = lRes.ok ? await lRes.json() : { total: 0 };
        const p = pRes.ok ? await pRes.json() : { projects: [] };

        setStats({
          workersCount: w.total || 0,
          leadsCount: l.total || 0,
          projectsCount: p.projects?.length || 0,
          loading: false,
        });
      } catch {
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }
    loadStats();
  }, []);

  const handleDownloadBackup = async () => {
    try {
      setDownloading(true);
      const res = await fetch('/api/admin/export');
      if (!res.ok) throw new Error('Export request failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hazvar-complete-backup-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('Backup ZIP downloaded successfully.');
    } catch {
      showToast('Failed to generate export backup.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(DOMAINS, null, 2));
    setCopiedJson(true);
    showToast('Domains JSON copied to clipboard');
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleCopyHashCmd = () => {
    navigator.clipboard.writeText('npm run hash-password');
    setCopiedHashCmd(true);
    showToast('Command copied to clipboard');
    setTimeout(() => setCopiedHashCmd(false), 2000);
  };

  const filteredDomains = DOMAINS.filter((d) => {
    const q = domainSearch.toLowerCase();
    return (
      d.label.toLowerCase().includes(q) ||
      d.id.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 max-w-5xl pb-12 animate-fade-in-up">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-blue-electric text-white shadow-glow flex items-center gap-3 text-sm animate-fade-in-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="pb-2 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-electric/15 text-blue-glow">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">System Settings</h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Platform configurations, database backups, domain directory, and security controls.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Export / Backup */}
      <div className="admin-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-navy-700/80">
          <div className="flex items-center gap-2.5 text-blue-electric">
            <Database className="w-5 h-5" />
            <h2 className="text-base font-semibold text-white">Data Export & Backup</h2>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-electric/20 text-blue-soft border border-blue-electric/30">
            ZIP Archive
          </span>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed">
          Download an encrypted snapshot containing all platform datasets including registered workers (<code className="text-blue-pale">workers.json</code>), client project leads (<code className="text-blue-pale">leads.json</code>), active projects (<code className="text-blue-pale">projects.json</code>), and activity audit logs (<code className="text-blue-pale">activity-log.json</code>).
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="text-xs text-gray-400">
            Automated backups recommended prior to schema updates or administrative operations.
          </div>
          <button
            onClick={handleDownloadBackup}
            disabled={downloading}
            className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{downloading ? 'Compiling ZIP...' : 'Download Full Backup (.zip)'}</span>
          </button>
        </div>
      </div>

      {/* Section 2: Security & Password Hint */}
      <div className="admin-card space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
          <KeyRound className="w-5 h-5" />
          <h2 className="text-base font-semibold text-white">Security & Administrator Access</h2>
        </div>

        <div className="p-4 rounded-xl bg-navy-900/80 border border-blue-electric/20 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-glow">
            <Shield className="w-4 h-4" />
            <span>Master Password Configuration</span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            The administrator portal is secured via the <code className="text-blue-pale font-mono">ADMIN_PASSWORD</code> environment variable in your <code className="text-blue-pale font-mono">.env.local</code> file. It supports both raw text (for local development) and bcrypt hashed passwords (for production).
          </p>

          <div className="pt-2">
            <span className="text-xs text-gray-400 block mb-1.5 font-medium">To generate a secure bcrypt hash:</span>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-navy-950 border border-navy-800 text-xs font-mono text-gray-300">
              <code>npm run hash-password</code>
              <button
                type="button"
                onClick={handleCopyHashCmd}
                className="text-gray-400 hover:text-white p-1 rounded transition-colors"
                title="Copy command"
              >
                {copiedHashCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 italic">
            Tip: Rotate your administrative password periodically and ensure <code className="font-mono text-gray-300">SESSION_SECRET</code> is set to a 32+ character random string.
          </p>
        </div>
      </div>

      {/* Section 3: Domain Management Directory */}
      <div className="admin-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-navy-700/80">
          <div className="flex items-center gap-2.5 text-blue-electric">
            <Layers className="w-5 h-5" />
            <h2 className="text-base font-semibold text-white">Domain & Subfield Directory</h2>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="flex items-center bg-navy-900 rounded-lg p-0.5 border border-navy-700 text-xs">
              <button
                onClick={() => setJsonViewTab('formatted')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  jsonViewTab === 'formatted' ? 'bg-blue-electric text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Cards ({DOMAINS.length})
              </button>
              <button
                onClick={() => setJsonViewTab('raw')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  jsonViewTab === 'raw' ? 'bg-blue-electric text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Raw JSON
              </button>
            </div>

            <button
              onClick={handleCopyJson}
              className="btn-secondary text-xs py-1.5 px-2.5 flex items-center gap-1.5"
              title="Copy complete JSON definition"
            >
              {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedJson ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-400">
          Read-only view of the canonical domain hierarchy loaded from <code className="text-blue-soft">lib/domains.ts</code>. Used across candidate onboarding, lead quotation, and talent matching engines.
        </p>

        {jsonViewTab === 'formatted' ? (
          <div className="space-y-3">
            <input
              type="text"
              value={domainSearch}
              onChange={(e) => setDomainSearch(e.target.value)}
              placeholder="Filter domains or subfields..."
              className="input-field text-xs py-2"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
              {filteredDomains.map((dom) => (
                <div
                  key={dom.id}
                  className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-700/80 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{dom.label}</span>
                    <span className="font-mono text-[10px] text-blue-soft bg-navy-800 px-1.5 py-0.5 rounded">
                      {dom.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-snug">{dom.description}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {dom.subfields.map((sf) => (
                      <span
                        key={sf.id}
                        className="text-[10px] bg-navy-800 text-gray-300 border border-navy-700 px-1.5 py-0.5 rounded"
                      >
                        {sf.label}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative">
            <pre className="p-4 rounded-xl bg-navy-950 border border-navy-800 text-[11px] font-mono text-gray-300 max-h-96 overflow-y-auto leading-relaxed">
              {JSON.stringify(DOMAINS, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Section 4: System Information */}
      <div className="admin-card space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-navy-700/80 text-blue-electric">
          <Server className="w-5 h-5" />
          <h2 className="text-base font-semibold text-white">System & Storage Status</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
            <span className="text-gray-400 block mb-1">Database Mode</span>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white font-semibold">Local JSON DB</span>
            </div>
            <span className="text-[10px] text-gray-500 block mt-1">Falling back to /data filesystem</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
            <span className="text-gray-400 block mb-1">Active Workers</span>
            <span className="text-lg font-bold text-white font-display">
              {stats.loading ? '...' : stats.workersCount}
            </span>
            <span className="text-[10px] text-gray-500 block mt-1">in workers.json</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
            <span className="text-gray-400 block mb-1">Active Leads</span>
            <span className="text-lg font-bold text-white font-display">
              {stats.loading ? '...' : stats.leadsCount}
            </span>
            <span className="text-[10px] text-gray-500 block mt-1">in leads.json</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
            <span className="text-gray-400 block mb-1">Active Projects</span>
            <span className="text-lg font-bold text-white font-display">
              {stats.loading ? '...' : stats.projectsCount}
            </span>
            <span className="text-[10px] text-gray-500 block mt-1">in projects.json</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-navy-900/60 border border-navy-800 text-[11px] text-gray-400 flex items-center justify-between">
          <span>HAZVAR Projects Administration System &bull; Environment: Local Workspace &bull; Next.js 15+</span>
          <span className="font-mono text-gray-500">{new Date().toISOString().split('T')[0]}</span>
        </div>
      </div>
    </div>
  );
}
