import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Loader2, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import DashboardStats from '@/components/dashboard/DashboardStats';
import RequestsTable from '@/components/dashboard/RequestsTable';

const filterTabs = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'waitlisted', label: 'Waitlisted' },
];

export default function OrganizerDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestFilter, setRequestFilter] = useState('all');

  useEffect(() => {
    base44.auth.me()
      .then(setUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const { data: myEvents = [] } = useQuery({
    queryKey: ['organizer-events', user?.email],
    queryFn: () => base44.entities.Event.filter({ organizer_email: user.email }, '-created_date', 50),
    enabled: !!user?.email,
  });

  const { data: allRequests = [] } = useQuery({
    queryKey: ['organizer-requests', user?.email],
    queryFn: () => base44.entities.GuestListRequest.filter({ organizer_email: user.email }, '-created_date', 100),
    enabled: !!user?.email,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#a855f7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="relative py-10 md:py-14">
        <div className="absolute inset-0 bg-gradient-to-b from-[#a855f7]/5 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-[#a855f7]/10">
                <LayoutDashboard className="w-5 h-5 text-[#a855f7]" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Organizer Dashboard</h1>
            </div>
            <p className="text-white/40 text-sm ml-12">
              Manage your events and guest list requests
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 space-y-8">
        <DashboardStats events={myEvents} requests={allRequests} />

        {/* Guest List Management */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Guest List Requests</h2>
          </div>

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setRequestFilter(tab.value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0',
                  requestFilter === tab.value
                    ? 'bg-[#a855f7]/15 text-[#a855f7] border border-[#a855f7]/30'
                    : 'bg-white/5 text-white/50 border border-white/5 hover:bg-white/10'
                )}
              >
                {tab.label}
                {tab.value !== 'all' && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-white/10 text-xs">
                    {allRequests.filter(r => r.status === tab.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <RequestsTable requests={allRequests} filter={requestFilter} />
        </section>
      </div>
    </div>
  );
}