import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import {
  Compass, MapPin, User, Crown, Menu, X, Sparkles, LayoutDashboard
} from 'lucide-react';
import NotificationBell from '@/components/ui/NotificationBell';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Discover', page: 'Home', icon: Compass },
  { name: 'Venues', page: 'Venues', icon: MapPin },
  { name: 'Membership', page: 'Membership', icon: Crown },
  { name: 'Profile', page: 'Profile', icon: User },
];

export default function Layout({ children, currentPageName }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const isOrganizer = user?.role === 'organizer' || user?.role === 'admin';

  return (
    <div className="min-h-screen bg-[#050508]">
      {/* Top nav - desktop */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#050508]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#581c87] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                BUZZ
              </span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPageName === item.page;
                return (
                  <Link
                    key={item.page}
                    to={createPageUrl(item.page)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                      isActive
                        ? 'text-[#a855f7] bg-[#a855f7]/10'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
              {isOrganizer && (
                <Link
                  to={createPageUrl('OrganizerDashboard')}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                    currentPageName === 'OrganizerDashboard'
                      ? 'text-[#a855f7] bg-[#a855f7]/10'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  )}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
              )}
            </div>

            {/* Notification Bell */}
            <div className="hidden md:flex items-center">
              <NotificationBell user={user} />
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 bg-[#050508]/95 backdrop-blur-xl">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPageName === item.page;
                return (
                  <Link
                    key={item.page}
                    to={createPageUrl(item.page)}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                      isActive
                        ? 'text-[#a855f7] bg-[#a855f7]/10'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
              {isOrganizer && (
                <Link
                  to={createPageUrl('OrganizerDashboard')}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                    currentPageName === 'OrganizerDashboard'
                      ? 'text-[#a855f7] bg-[#a855f7]/10'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  )}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Page content */}
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
}