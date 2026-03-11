import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  User, Calendar, Clock, MapPin, Crown, LogOut, Loader2, CheckCircle, Ticket, TableProperties
} from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import TierBadge from '@/components/ui/TierBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import EventCard from '@/components/ui/EventCard';
import { cn } from '@/lib/utils';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');

  useEffect(() => {
    base44.auth.me()
      .then(setUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const { data: myRequests = [] } = useQuery({
    queryKey: ['my-requests', user?.email],
    queryFn: () => base44.entities.GuestListRequest.filter({ user_email: user.email }, '-created_date', 20),
    enabled: !!user?.email,
  });

  const { data: membership } = useQuery({
    queryKey: ['my-membership', user?.email],
    queryFn: () => base44.entities.Membership.filter({ user_email: user.email, status: 'active' }),
    enabled: !!user?.email,
  });

  const { data: myTickets = [] } = useQuery({
    queryKey: ['my-tickets', user?.email],
    queryFn: () => base44.entities.Ticket.filter({ user_email: user.email }, '-created_date', 20),
    enabled: !!user?.email,
  });

  const { data: myReservations = [] } = useQuery({
    queryKey: ['my-reservations', user?.email],
    queryFn: () => base44.entities.Reservation.filter({ user_email: user.email }, '-created_date', 20),
    enabled: !!user?.email,
  });

  const { data: approvedEvents = [] } = useQuery({
    queryKey: ['approved-events', user?.email],
    queryFn: async () => {
      const approved = myRequests.filter(r => r.status === 'approved');
      if (approved.length === 0) return [];
      const eventIds = approved.map(r => r.event_id);
      const events = await base44.entities.Event.list('-date', 50);
      return events.filter(e => eventIds.includes(e.id));
    },
    enabled: myRequests.length > 0,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#a855f7] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Sign in to view your profile</h2>
          <p className="text-white/40 mb-6">Access your guest lists, memberships, and events.</p>
          <Button
            onClick={() => base44.auth.redirectToLogin()}
            className="bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-black font-bold px-8 py-3 rounded-xl"
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const currentTier = membership?.[0]?.tier || user?.membership_tier || 'none';
  const pendingCount = myRequests.filter(r => r.status === 'pending').length;
  const approvedCount = myRequests.filter(r => r.status === 'approved').length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative py-12 md:py-16">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row items-center md:items-start gap-6"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#a855f7] to-[#581c87] flex items-center justify-center text-white text-2xl font-bold">
              {user.full_name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-white">{user.full_name}</h1>
              <p className="text-white/40 text-sm mt-1">{user.email}</p>
              <div className="flex items-center justify-center md:justify-start gap-3 mt-3">
                <TierBadge tier={currentTier} size="md" />
                {user.city && (
                  <span className="flex items-center gap-1 text-white/40 text-sm">
                    <MapPin className="w-3 h-3" /> {user.city}
                  </span>
                )}
              </div>
            </div>
            <Button
              onClick={() => base44.auth.logout()}
              variant="ghost"
              className="text-white/40 hover:text-white hover:bg-white/5"
            >
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Pending', value: pendingCount, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
            { label: 'Approved', value: approvedCount, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
            { label: 'Tickets', value: myTickets.length, icon: Ticket, color: 'text-[#a855f7]', bg: 'bg-[#a855f7]/10' },
            { label: 'Reservations', value: myReservations.length, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-card rounded-2xl p-4 text-center">
                <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-2`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-white/40 text-xs mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-white/5 pb-0">
          {[
            { id: 'requests', label: 'Guest Requests', count: myRequests.length },
            { id: 'tickets', label: 'My Tickets', count: myTickets.length },
            { id: 'reservations', label: 'Table Reservations', count: myReservations.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px',
                activeTab === tab.id
                  ? 'border-[#a855f7] text-[#a855f7]'
                  : 'border-transparent text-white/40 hover:text-white/70'
              )}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-white/60 text-xs">{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Guest List Requests */}
        {activeTab === 'requests' && (
          <section>
            {myRequests.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <Calendar className="w-10 h-10 text-white/20 mx-auto mb-3" />
                <p className="text-white/40">No guest list requests yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myRequests.map((req) => (
                  <div key={req.id} className="glass-card rounded-xl p-4 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium text-sm truncate">{req.event_title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {req.venue_name}</span>
                        {req.event_date && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(req.event_date), 'MMM d')}</span>
                        )}
                        <span>Party of {req.party_size}</span>
                      </div>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tickets */}
        {activeTab === 'tickets' && (
          <section>
            {myTickets.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <Ticket className="w-10 h-10 text-white/20 mx-auto mb-3" />
                <p className="text-white/40">No tickets yet</p>
                <p className="text-white/20 text-sm mt-1">Buy tickets to upcoming events</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myTickets.map((ticket) => (
                  <div key={ticket.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#a855f7]/10 flex items-center justify-center flex-shrink-0">
                      <Ticket className="w-5 h-5 text-[#a855f7]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium text-sm truncate">{ticket.event_title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {ticket.venue_name}</span>
                        {ticket.event_date && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(ticket.event_date), 'MMM d')}</span>
                        )}
                        <span>{ticket.quantity} ticket{ticket.quantity > 1 ? 's' : ''}</span>
                      </div>
                      <p className="text-[#a855f7] text-xs font-mono mt-1">{ticket.ticket_code}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-bold">{ticket.total_price === 0 ? 'Free' : `$${ticket.total_price}`}</p>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full mt-1 inline-block',
                        ticket.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/40'
                      )}>{ticket.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Reservations */}
        {activeTab === 'reservations' && (
          <section>
            {myReservations.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <Calendar className="w-10 h-10 text-white/20 mx-auto mb-3" />
                <p className="text-white/40">No table reservations yet</p>
                <p className="text-white/20 text-sm mt-1">Reserve tables from venue floor plans</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myReservations.map((res) => (
                  <div key={res.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium text-sm">{res.venue_name} · Table {res.table_number}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                        <span className="capitalize">{res.section?.replace(/_/g, ' ')}</span>
                        {res.date && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(res.date), 'MMM d, yyyy')}</span>
                        )}
                        <span>{res.party_size} guests</span>
                      </div>
                      {res.min_spend && <p className="text-[#a855f7] text-xs mt-1">Min. spend: ${res.min_spend}</p>}
                    </div>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full',
                      res.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/40'
                    )}>{res.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}