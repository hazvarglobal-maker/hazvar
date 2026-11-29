'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Users,
  Briefcase,
  FolderKanban,
  X,
  ArrowRight,
  ExternalLink,
  Command,
  Loader2,
  CornerDownLeft,
} from 'lucide-react';
import type { Worker, Lead, Project } from '@/lib/schemas';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  type: 'worker' | 'lead' | 'project';
  title: string;
  subtitle: string;
  badge?: string;
  url: string;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, startTransition] = useTransition();

  // Load data once when opened
  useEffect(() => {
    if (isOpen && !dataLoaded) {
      setLoading(true);
      Promise.all([
        fetch('/api/admin/workers?pageSize=100').then((r) => (r.ok ? r.json() : { workers: [] })),
        fetch('/api/admin/leads?pageSize=100').then((r) => (r.ok ? r.json() : { leads: [] })),
        fetch('/api/admin/projects').then((r) => (r.ok ? r.json() : { projects: [] })),
      ])
        .then(([workersData, leadsData, projectsData]) => {
          setWorkers(workersData.workers || []);
          setLeads(leadsData.leads || []);
          setProjects(projectsData.projects || []);
          setDataLoaded(true);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isOpen, dataLoaded]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  // Listen for Escape and Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or keyboard
        }
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter items based on query
  const trimmed = query.trim().toLowerCase();

  const workerResults: SearchItem[] = (workers || [])
    .filter((w) => {
      if (!trimmed) return true;
      return (
        w.fullName?.toLowerCase().includes(trimmed) ||
        w.email?.toLowerCase().includes(trimmed) ||
        w.primaryDomain?.toLowerCase().includes(trimmed) ||
        w.city?.toLowerCase().includes(trimmed)
      );
    })
    .slice(0, 5)
    .map((w) => ({
      id: w.id,
      type: 'worker' as const,
      title: w.fullName,
      subtitle: `${w.primaryDomain} • ${w.city}`,
      badge: w.status,
      url: `/admin/workers/${w.id}`,
    }));

  const leadResults: SearchItem[] = (leads || [])
    .filter((l) => {
      if (!trimmed) return true;
      return (
        l.name?.toLowerCase().includes(trimmed) ||
        l.projectTitle?.toLowerCase().includes(trimmed) ||
        l.referenceId?.toLowerCase().includes(trimmed)
      );
    })
    .slice(0, 5)
    .map((l) => ({
      id: l.id,
      type: 'lead' as const,
      title: l.projectTitle || l.name,
      subtitle: `${l.name} • ${l.referenceId}`,
      badge: l.status,
      url: `/admin/leads/${l.id}`,
    }));

  const projectResults: SearchItem[] = (projects || [])
    .filter((p) => {
      if (!trimmed) return true;
      return (
        p.title?.toLowerCase().includes(trimmed) ||
        p.description?.toLowerCase().includes(trimmed)
      );
    })
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      type: 'project' as const,
      title: p.title,
      subtitle: `${p.status} • ${p.assignedWorkers?.length || 0} assigned`,
      badge: p.status,
      url: `/admin/projects`,
    }));

  const allResults: SearchItem[] = [
    ...workerResults,
    ...leadResults,
    ...projectResults,
  ];

  const handleSelect = (item: SearchItem) => {
    onClose();
    startTransition(() => {
      router.push(item.url);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (allResults.length > 0 ? (prev + 1) % allResults.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        allResults.length > 0 ? (prev - 1 + allResults.length) % allResults.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allResults[selectedIndex]) {
        handleSelect(allResults[selectedIndex]);
      }
    }
  };

  const getStatusBadgeClass = (status?: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Approved':
      case 'Active':
      case 'Completed':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Under Review':
      case 'In Progress':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Shortlisted':
      case 'Quoted':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'On Hold':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Rejected':
      case 'Cancelled':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-navy-700 text-gray-300 border-navy-600';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 pb-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-navy-950/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Dialog Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative w-full max-w-2xl bg-navy-900 border border-blue-electric/30 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Search Input Bar */}
            <div className="flex items-center px-4 py-3.5 border-b border-navy-700/80 bg-navy-900/90 gap-3">
              <Search className="w-5 h-5 text-blue-electric shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search workers, leads, projects by name, domain, ID..."
                className="w-full bg-transparent text-white placeholder-gray-400 text-sm md:text-base outline-none"
              />
              {loading && <Loader2 className="w-4 h-4 text-blue-soft animate-spin shrink-0" />}
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-gray-400 hover:text-white p-1 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <div className="hidden sm:flex items-center gap-1 text-[11px] bg-navy-800 text-gray-400 px-2 py-0.5 rounded border border-navy-700">
                <kbd>ESC</kbd>
              </div>
            </div>

            {/* Results Content Area */}
            <div className="overflow-y-auto p-3 space-y-4 max-h-[60vh] divide-y divide-navy-800/40">
              {allResults.length === 0 && !loading && (
                <div className="py-12 text-center text-gray-400">
                  <p className="text-sm">No results found for &ldquo;{query}&rdquo;</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Try searching by worker name, project title, lead reference, or domain
                  </p>
                </div>
              )}

              {/* Workers Section */}
              {workerResults.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-soft">
                    <Users className="w-3.5 h-3.5" />
                    <span>Workers ({workerResults.length})</span>
                  </div>
                  {workerResults.map((item) => {
                    const itemGlobalIdx = allResults.findIndex((r) => r.id === item.id && r.type === 'worker');
                    const isSelected = selectedIndex === itemGlobalIdx;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(itemGlobalIdx)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-electric/20 border border-blue-electric/40 text-white'
                            : 'hover:bg-navy-800/60 text-gray-200 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-navy-800 border border-blue-electric/20 flex items-center justify-center shrink-0 text-blue-glow">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate text-white">{item.title}</div>
                            <div className="text-xs text-gray-400 truncate">{item.subtitle}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.badge && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                                item.badge,
                              )}`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-blue-glow" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Leads Section */}
              {leadResults.length > 0 && (
                <div className="pt-3 space-y-1">
                  <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-soft">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Leads ({leadResults.length})</span>
                  </div>
                  {leadResults.map((item) => {
                    const itemGlobalIdx = allResults.findIndex((r) => r.id === item.id && r.type === 'lead');
                    const isSelected = selectedIndex === itemGlobalIdx;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(itemGlobalIdx)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-electric/20 border border-blue-electric/40 text-white'
                            : 'hover:bg-navy-800/60 text-gray-200 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-navy-800 border border-blue-electric/20 flex items-center justify-center shrink-0 text-blue-glow">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate text-white">{item.title}</div>
                            <div className="text-xs text-gray-400 truncate">{item.subtitle}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.badge && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                                item.badge,
                              )}`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-blue-glow" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Projects Section */}
              {projectResults.length > 0 && (
                <div className="pt-3 space-y-1">
                  <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-soft">
                    <FolderKanban className="w-3.5 h-3.5" />
                    <span>Projects ({projectResults.length})</span>
                  </div>
                  {projectResults.map((item) => {
                    const itemGlobalIdx = allResults.findIndex((r) => r.id === item.id && r.type === 'project');
                    const isSelected = selectedIndex === itemGlobalIdx;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(itemGlobalIdx)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-electric/20 border border-blue-electric/40 text-white'
                            : 'hover:bg-navy-800/60 text-gray-200 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-navy-800 border border-blue-electric/20 flex items-center justify-center shrink-0 text-blue-glow">
                            <FolderKanban className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate text-white">{item.title}</div>
                            <div className="text-xs text-gray-400 truncate">{item.subtitle}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.badge && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                                item.badge,
                              )}`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-blue-glow" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Navigation Hints */}
            <div className="px-4 py-2.5 bg-navy-950/70 border-t border-navy-800 text-xs text-gray-400 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="bg-navy-800 px-1.5 py-0.5 rounded border border-navy-700 text-[10px]">↑</kbd>
                  <kbd className="bg-navy-800 px-1.5 py-0.5 rounded border border-navy-700 text-[10px]">↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="bg-navy-800 px-1.5 py-0.5 rounded border border-navy-700 text-[10px]">↵</kbd>
                  Select
                </span>
              </div>
              <span className="text-[11px] text-gray-500">HAZVAR Command Center</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
