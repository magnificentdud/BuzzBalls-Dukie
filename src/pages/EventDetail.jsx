import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import {
  Calendar, Clock, MapPin, Users, Music, Shirt, Tag, ArrowLeft,
  CheckCircle, Loader2, TrendingUp, Zap, Crown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import TierBadge from '@/components/ui/TierBadge';
import EventCard from '@/components/ui/EventCard';
import TicketPurchaseModal from '@/components/event/TicketPurchaseModal';
import { AnimatePresence } from 'framer-motion';

export default function EventDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('id');
  const queryClient = useQueryClient();

  const [user, setUser] = useState(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [partySize, setPartySize] = useState(1);
  const [note, setNote] = useState('');
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: async () => {
      const events = await base44.entities.Event.filter({ id: eventId });
      return events[0];
    },
    enabled: !!eventId,
  });

  const { data: relatedEvents = [] } = useQuery({
    queryKey: ['related-events', event?.city],
    queryFn: () => base44.entities.Event.filter({ city: event.city }, '-created_date', 4),
    enabled: !!event?.city,
  });

  const { data: existingRequest } = useQuery({
    queryKey: ['my-request', eventId, user?.email],
    queryFn: () => base44.entities.GuestListRequest.filter({
      event_id: eventId,
      user_email: user.email,
    }),
    enabled: !!eventId && !!user?.email,
  });

  const requestMutation = useMutation({
    mutationFn: (data) => base44.entities.GuestListRequest.create(data),
    onSuccess: () => {
      setRequestSuccess(true);
      setShowRequestForm(false);
      queryClient.invalidateQueries({ queryKey: ['my-request'] });
    },
  });

  const handleRequest = () => {
    requestMutation.mutate({
      event_id: eventId,
      event_title: event.title,
      event_date: event.date,
      venue_name: event.venue_name,
      user_email: user.email,
      user_name: user.full_name,
      party_size: partySize,
      note,
      membership_tier: user.membership_tier || 'none',
      organizer_email: event.organizer_email,
    });
  };

  const hasExistingRequest = existingRequest && existingRequest.length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#a855f7] animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/40">Event not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Image */}
      <div className="relative h-[50vh] md:h-[60vh]">
        <img
          src={event.image_url || 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=1400&q=80'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/50 to-transparent" />

        <div className="absolute top-6 left-6">
          <Link
            to={createPageUrl('Home')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-sm text-white/80 text-sm hover:bg-black/60 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        <div className="absolute top-6 right-6 flex gap-2">
          {event.is_trending && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-500/90 text-white text-xs font-medium backdrop-blur-sm">
              <TrendingUp className="w-3 h-3" /> Trending
            </span>
          )}
          {event.status === 'live' && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-500/90 text-white text-xs font-medium animate-pulse-gold backdrop-blur-sm">
              <Zap className="w-3 h-3" /> Live Now
            </span>
          )}
        </div>

        <div className="absolute bottom-8 left-0 right-0 px-6 md:px-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {event.min_tier && event.min_tier !== 'none' && (
              <div className="mb-3">
                <TierBadge tier={event.min_tier} size="md" />
              </div>
            )}
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-3">
              {event.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {event.venue_name} · {event.city}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> {event.date ? format(new Date(event.date), 'EEEE, MMMM d, yyyy') : 'TBA'}
              </span>
              {event.time_start && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {event.time_start}{event.time_end ? ` - ${event.time_end}` : ''}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {event.description && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-white mb-3">About This Event</h2>
                <p className="text-white/60 leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>
            )}

            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {event.music_genre && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10">
                      <Music className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Music</p>
                      <p className="text-white text-sm font-medium">{event.music_genre}</p>
                    </div>
                  </div>
                )}
                {event.dress_code && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-pink-500/10">
                      <Shirt className="w-4 h-4 text-pink-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Dress Code</p>
                      <p className="text-white text-sm font-medium">{event.dress_code}</p>
                    </div>
                  </div>
                )}
                {event.capacity && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <Users className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Capacity</p>
                      <p className="text-white text-sm font-medium">{event.attending_count || 0} / {event.capacity}</p>
                    </div>
                  </div>
                )}
                {event.category && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#a855f7]/10">
                      <Tag className="w-4 h-4 text-[#a855f7]" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Category</p>
                      <p className="text-white text-sm font-medium capitalize">{event.category.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Request / Ticket */}
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 border-gradient glow-gold sticky top-24">
              {event.ticket_price != null && (
                <div className="text-center mb-6">
                  <p className="text-white/40 text-sm mb-1">Ticket Price</p>
                  <p className="text-4xl font-bold text-gold-gradient">
                    {event.ticket_price === 0 ? 'Free' : `$${event.ticket_price}`}
                  </p>
                </div>
              )}

              {/* Buy Tickets button for paid/free events */}
              {event.ticket_price != null && !hasExistingRequest && !requestSuccess && (
                <Button
                  onClick={() => {
                    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
                    setShowTicketModal(true);
                  }}
                  className="w-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold py-6 rounded-xl hover:shadow-lg hover:shadow-[#a855f7]/20 text-base mb-3"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                  {event.ticket_price === 0 ? 'Get Free Tickets' : `Buy Tickets · $${event.ticket_price}`}
                </Button>
              )}

              {requestSuccess || hasExistingRequest ? (
                <div className="text-center py-4">
                  <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
                  <p className="text-white font-medium">You're on the list!</p>
                  <p className="text-white/40 text-sm mt-1">
                    Status: <span className="capitalize text-[#a855f7]">{hasExistingRequest ? existingRequest[0].status : 'pending'}</span>
                  </p>
                </div>
              ) : showRequestForm ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-white/60 text-sm mb-1 block">Party Size</label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={partySize}
                      onChange={(e) => setPartySize(parseInt(e.target.value) || 1)}
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-sm mb-1 block">Note (optional)</label>
                    <Textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Birthday celebration, VIP table..."
                      className="bg-white/5 border-white/10 text-white placeholder-white/20"
                    />
                  </div>
                  <Button
                    onClick={handleRequest}
                    disabled={requestMutation.isPending}
                    className="w-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold py-6 rounded-xl hover:shadow-lg hover:shadow-[#a855f7]/20"
                  >
                    {requestMutation.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      'Submit Request'
                    )}
                  </Button>
                  <button
                    onClick={() => setShowRequestForm(false)}
                    className="w-full text-white/40 text-sm hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button
                    onClick={() => {
                      if (!user) {
                        base44.auth.redirectToLogin(window.location.href);
                        return;
                      }
                      setShowRequestForm(true);
                    }}
                    className="w-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold py-6 rounded-xl hover:shadow-lg hover:shadow-[#a855f7]/20 text-base"
                  >
                    <Crown className="w-5 h-5 mr-2" />
                    Request Guest List
                  </Button>
                  <p className="text-center text-white/30 text-xs">
                    Approval based on membership tier & availability
                  </p>
                </div>
              )}

              {event.min_tier && event.min_tier !== 'none' && (
                <div className="mt-6 pt-6 border-t border-white/5 text-center">
                  <p className="text-white/40 text-xs mb-2">Minimum Tier Required</p>
                  <TierBadge tier={event.min_tier} size="md" />
                </div>
              )}
            </div>
          </div>
        </div>

      <AnimatePresence>
        {showTicketModal && (
          <TicketPurchaseModal
            event={event}
            user={user}
            onClose={() => setShowTicketModal(false)}
          />
        )}
      </AnimatePresence>

        {/* Related Events */}
        {relatedEvents.filter(e => e.id !== eventId).length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">More in {event.city}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedEvents.filter(e => e.id !== eventId).slice(0, 3).map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}