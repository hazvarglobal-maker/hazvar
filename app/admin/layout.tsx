'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FolderKanban,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
  LogOut,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import Logo from '@/components/Logo';
import CommandPalette from '@/components/admin/CommandPalette';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Workers', href: '/admin/workers', icon: Users },
  { label: 'Leads', href: '/admin/leads', icon: Briefcase },
  { label: 'Projects', href: '/admin/projects', icon: FolderKanban },
  { label: 'Activity', href: '/admin/activity', icon: Activity },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // If on login page, render full screen login without admin chrome
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {
      // Continue redirect even if network error
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const isLinkActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-navy-950 text-white flex flex-col md:flex-row antialiased">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-navy-950/80 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-navy-900 border-r border-navy-800 transition-all duration-300 md:static ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className={`p-4 border-b border-navy-800 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <Link href="/admin" className="flex items-center gap-3 overflow-hidden">
            <Logo size={36} showText={!collapsed} />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-gray-400 hover:text-white p-1 rounded-lg"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`sidebar-link ${active ? 'active' : ''} ${
                  collapsed ? 'justify-center px-2 py-3' : ''
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-blue-glow' : 'text-gray-400'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer / Collapse Toggle */}
        <div className="p-3 border-t border-navy-800 hidden md:block">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs text-gray-400 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-blue-soft" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 text-blue-soft" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-navy-900/80 backdrop-blur-md border-b border-navy-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile menu open trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-gray-400 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Command Palette Trigger */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-navy-800/80 border border-blue-electric/20 text-gray-400 hover:text-white hover:border-blue-electric/40 transition-all text-xs sm:text-sm group"
            >
              <Search className="w-4 h-4 text-blue-electric group-hover:text-blue-glow transition-colors" />
              <span className="hidden sm:inline">Search records...</span>
              <span className="sm:hidden">Search...</span>
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-navy-900 text-[10px] text-gray-400 border border-navy-700 font-mono">
                <span>⌘</span>K
              </kbd>
            </button>
          </div>

          {/* Right Header: Admin Avatar & Logout */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Admin Avatar Circle */}
            <div className="flex items-center gap-2.5 pl-2 py-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-electric to-blue-glow flex items-center justify-center font-bold text-white text-xs shadow-glow-sm">
                A
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-xs font-semibold text-white">Administrator</span>
                <span className="text-[10px] text-blue-soft flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5" /> Superuser
                </span>
              </div>
            </div>

            <div className="h-4 w-px bg-navy-800" />

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-red-500/20 transition-all disabled:opacity-50"
              title="Sign out of HAZVAR Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Command Palette Dialog */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
}
