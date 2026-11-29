'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Briefcase,
  Clock,
  UserPlus,
  FolderKanban,
  Download,
  ArrowUpRight,
  ArrowRight,
  TrendingUp,
  Activity as ActivityIcon,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { Worker, Lead, ActivityLogEntry } from '@/lib/schemas';

const CHART_COLORS = ['#1E90FF', '#2EA8FF', '#60BBFF', '#00D2FF', '#38BDF8', '#818CF8', '#A78BFA', '#F472B6'];

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [workersRes, leadsRes, actRes] = await Promise.all([
          fetch('/api/admin/workers?pageSize=500'),
          fetch('/api/admin/leads?pageSize=500'),
          fetch('/api/admin/activity?pageSize=10'),
        ]);

        const workersData = workersRes.ok ? await workersRes.json() : { workers: [] };
        const leadsData = leadsRes.ok ? await leadsRes.json() : { leads: [] };
        const actData = actRes.ok ? await actRes.json() : { activity: [] };

        setWorkers(workersData.workers || []);
        setLeads(leadsData.leads || []);
        setActivities(actData.activity || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  // Compute KPI metrics
  const now = new Date().getTime();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const totalWorkers = workers.length;
  const newWorkersThisWeek = workers.filter(
    (w) => new Date(w.createdAt).getTime() >= sevenDaysAgo,
  ).length;
  const newWorkersThisMonth = workers.filter(
    (w) => new Date(w.createdAt).getTime() >= thirtyDaysAgo,
  ).length;

  const totalLeads = leads.length;
  const openLeads = leads.filter(
    (l) => l.status !== 'Delivered' && l.status !== 'Closed',
  ).length;
  const pendingReviews = workers.filter(
    (w) => w.status === 'New' || w.status === 'Under Review',
  ).length;

  // Percentage changes (simulated realistic indicators)
  const workerGrowthRate = totalWorkers > 0 ? Math.round((newWorkersThisMonth / Math.max(1, totalWorkers - newWorkersThisMonth)) * 100) : 0;
  const leadOpenRate = totalLeads > 0 ? Math.round((openLeads / totalLeads) * 100) : 0;

  // Chart 1: Registrations over time (by month)
  const registrationsByMonth: Record<string, number> = {};
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Initialize with past 6 months
  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
    registrationsByMonth[key] = 0;
  }

  workers.forEach((w) => {
    const d = new Date(w.createdAt);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
    if (registrationsByMonth[key] !== undefined) {
      registrationsByMonth[key] += 1;
    }
  });

  const timelineData = Object.entries(registrationsByMonth).map(([month, count]) => ({
    month,
    registrations: count,
  }));

  // Chart 2: Workers by domain (top 10)
  const domainCount: Record<string, number> = {};
  workers.forEach((w) => {
    const d = w.primaryDomain || 'Unassigned';
    domainCount[d] = (domainCount[d] || 0) + 1;
  });

  const domainData = Object.entries(domainCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([domain, count]) => ({
      domain: domain.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      count,
    }));

  // Chart 3: Experience Level split
  const expCount: Record<string, number> = { Beginner: 0, Intermediate: 0, Experienced: 0 };
  workers.forEach((w) => {
    if (w.experienceLevel && expCount[w.experienceLevel] !== undefined) {
      expCount[w.experienceLevel] += 1;
    }
  });

  const experienceData = Object.entries(expCount).map(([name, value]) => ({
    name,
    value,
  }));

  // Chart 4: Availability split
  const availCount: Record<string, number> = { 'Part-time': 0, 'Full-time': 0, 'Project-based': 0 };
  workers.forEach((w) => {
    if (w.availability && availCount[w.availability] !== undefined) {
      availCount[w.availability] += 1;
    }
  });

  const availabilityData = Object.entries(availCount).map(([name, value]) => ({
    name,
    value,
  }));

  // Quick action: export zip
  const handleExportData = async () => {
    try {
      setExporting(true);
      const res = await fetch('/api/admin/export');
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hazvar-backup-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert('Failed to download export file. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header and Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-navy-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            Welcome back, <span className="glow-text">Admin</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time analytics and management overview for the HAZVAR Projects network.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/workers"
            className="btn-secondary text-xs sm:text-sm py-2 px-3.5 flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            <span>View All Workers</span>
          </Link>
          <Link
            href="/admin/leads"
            className="btn-secondary text-xs sm:text-sm py-2 px-3.5 flex items-center gap-2"
          >
            <Briefcase className="w-4 h-4" />
            <span>View All Leads</span>
          </Link>
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="btn-primary text-xs sm:text-sm py-2 px-3.5 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Exporting...' : 'Export Data'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="admin-card h-32 skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Workers */}
          <div className="admin-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Workers</span>
              <div className="p-2 rounded-lg bg-blue-electric/15 text-blue-glow">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-bold font-display text-white">{totalWorkers}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{workerGrowthRate}%</span>
              <span className="text-gray-500">this month</span>
            </div>
          </div>

          {/* New This Week */}
          <div className="admin-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">New This Week</span>
              <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400">
                <UserPlus className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-bold font-display text-white">{newWorkersThisWeek}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-blue-soft">
              <Calendar className="w-3.5 h-3.5" />
              <span>Last 7 days</span>
            </div>
          </div>

          {/* Total Leads */}
          <div className="admin-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Leads</span>
              <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-bold font-display text-white">{totalLeads}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-blue-soft">
              <span>{openLeads} active pipeline</span>
            </div>
          </div>

          {/* Open Leads */}
          <div className="admin-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Open Leads</span>
              <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-bold font-display text-white">{openLeads}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-400">
              <span>{leadOpenRate}% of total leads</span>
            </div>
          </div>

          {/* Pending Reviews */}
          <div className="admin-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Reviews</span>
              <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-bold font-display text-white">{pendingReviews}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-orange-400">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Needs assessment</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Registrations Over Time (Line Chart) */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Registrations Over Time</h2>
              <p className="text-xs text-gray-400 mt-0.5">Worker influx over recent months</p>
            </div>
            <div className="p-1.5 rounded-lg bg-navy-900 border border-navy-700 text-blue-glow">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          {loading ? (
            <div className="h-64 skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#091C38" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071428',
                      borderColor: '#1E90FF',
                      borderRadius: 10,
                      color: '#ffffff',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="registrations"
                    stroke="#1E90FF"
                    strokeWidth={3}
                    dot={{ fill: '#2EA8FF', r: 4 }}
                    activeDot={{ r: 6, fill: '#60BBFF' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 2: Workers by Domain (Bar Chart) */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Workers by Domain (Top 10)</h2>
              <p className="text-xs text-gray-400 mt-0.5">Distribution across primary engineering domains</p>
            </div>
            <div className="p-1.5 rounded-lg bg-navy-900 border border-navy-700 text-blue-soft">
              <Users className="w-4 h-4" />
            </div>
          </div>

          {loading ? (
            <div className="h-64 skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={domainData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#091C38" vertical={false} />
                  <XAxis
                    dataKey="domain"
                    stroke="#94a3b8"
                    fontSize={10}
                    tickLine={false}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071428',
                      borderColor: '#2EA8FF',
                      borderRadius: 10,
                      color: '#ffffff',
                    }}
                  />
                  <Bar dataKey="count" fill="#1E90FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 3: Experience Level Split (Pie Chart) */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Experience Level Split</h2>
              <p className="text-xs text-gray-400 mt-0.5">Talent seniority distribution</p>
            </div>
          </div>

          {loading ? (
            <div className="h-64 skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071428',
                      borderColor: '#1E90FF',
                      borderRadius: 10,
                      color: '#ffffff',
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Pie
                    data={experienceData}
                    cx="50%"
                    cy="45%"
                    innerRadius={0}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {experienceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 4: Availability Split (Donut Chart) */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Availability Split</h2>
              <p className="text-xs text-gray-400 mt-0.5">Engagement preference across network</p>
            </div>
          </div>

          {loading ? (
            <div className="h-64 skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071428',
                      borderColor: '#2EA8FF',
                      borderRadius: 10,
                      color: '#ffffff',
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Pie
                    data={availabilityData}
                    cx="50%"
                    cy="45%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {availabilityData.map((_, index) => (
                      <Cell key={`cell-avail-${index}`} fill={CHART_COLORS[(index + 2) % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="admin-card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-electric/15 text-blue-glow">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
              <p className="text-xs text-gray-400">Latest platform events and registrations</p>
            </div>
          </div>
          <Link
            href="/admin/activity"
            className="text-xs font-semibold text-blue-soft hover:text-blue-glow flex items-center gap-1 transition-colors"
          >
            <span>View All Activity</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 skeleton" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-8 text-center text-gray-400 text-sm">
            No activity records recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-navy-800">
            {activities.slice(0, 8).map((act) => {
              const dateStr = new Date(act.timestamp).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <div key={act.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 p-1.5 rounded-lg bg-navy-900 border border-blue-electric/20 text-blue-electric shrink-0">
                      {act.type.includes('worker') ? (
                        <Users className="w-4 h-4" />
                      ) : act.type.includes('lead') ? (
                        <Briefcase className="w-4 h-4" />
                      ) : act.type.includes('project') ? (
                        <FolderKanban className="w-4 h-4" />
                      ) : (
                        <ActivityIcon className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{act.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] px-2 py-0.5 rounded bg-navy-900 border border-navy-700 text-gray-400">
                          {act.type.replace(/_/g, ' ')}
                        </span>
                        {act.actorName && (
                          <span className="text-xs text-gray-500">by {act.actorName}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0 whitespace-nowrap">{dateStr}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
