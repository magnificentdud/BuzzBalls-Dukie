import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Clock, Star, Users, Music, Globe, Instagram, ArrowLeft, Loader2, Calendar, LayoutGrid
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import EventCard from '@/components/ui/EventCard';
import FloorPlan from '@/components/venue/FloorPlan';
import ReservationModal from '@/components/venue/ReservationModal';
import { cn } from '@/lib/utils';

export default function VenueDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const venueId = urlParams.get('id');

  const { data: venue, isLoading } = useQuery({
    queryKey: ['venue', venueId],
    queryFn: async () => {
      const venues = await base44.entities.Venue.filter({ id: venueId });
      return venues[0];
    },
    enabled: !!venueId,
  });

  const { data: venueEvents = [] } = useQuery({
    queryKey: ['venue-events', venue?.name],
    queryFn: () => base44.entities.Event.filter({ venue_name: venue.name }, '-date', 10),
    enabled: !!venue?.name,
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['venue-tables', venueId],
    queryFn: () => base44.entities.TableLayout.filter({ venue_id: venueId }),
    enabled: !!venueId,
  });

  const [activeTab, setActiveTab] = useState('floorplan');
  const [reservingTable, setReservingTable] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#a855f7] animate-spin" />
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/40">Venue not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative h-[45vh] md:h-[55vh]">
        <img
          src={venue.image_url || 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=1400&q=80'}
          alt={venue.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-[#0a0a0f]/50 to-transparent" />

        <div className="absolute top-6 left-6">
          <Link
            to={createPageUrl('Venues')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-sm text-white/80 text-sm hover:bg-black/60 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        <div className="absolute bottom-8 left-0 right-0 px-6 md:px-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {venue.is_featured && (
              <span className="inline-block px-3 py-1 rounded-full bg-[#a855f7]/90 text-white text-xs font-bold mb-3">
                Featured Venue
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-3">{venue.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {venue.address || venue.city}
              </span>
              {venue.rating && (
                <span className="flex items-center gap-1.5 text-[#a855f7]">
                  <Star className="w-4 h-4 fill-[#d4a843]" /> {venue.rating.toFixed(1)}
                </span>
              )}
              {venue.capacity && (
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> Capacity: {venue.capacity}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-white/5 pb-0">
          {[
            { id: 'about', label: 'About', icon: Star },
            { id: 'floorplan', label: 'Floor Plan', icon: LayoutGrid },
            { id: 'events', label: 'Events', icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-all -mb-px',
                  activeTab === tab.id
                    ? 'border-[#a855f7] text-[#a855f7]'
                    : 'border-transparent text-white/40 hover:text-white/70'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {activeTab === 'about' && venue.description && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-white mb-3">About</h2>
                <p className="text-white/60 leading-relaxed whitespace-pre-line">{venue.description}</p>
              </div>
            )}

            {activeTab === 'floorplan' && (
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-xl bg-[#a855f7]/10">
                    <LayoutGrid className="w-5 h-5 text-[#a855f7]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Club Floor Plan</h2>
                    <p className="text-white/40 text-xs mt-0.5">Live table availability</p>
                  </div>
                </div>
                {tables.length > 0 ? (
                  <FloorPlan
                    tables={tables}
                    onTableSelect={(table) => {
                      if (!user) {
                        base44.auth.redirectToLogin(window.location.href);
                        return;
                      }
                      if (table.status === 'available') setReservingTable(table);
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-[#a855f7]/10 flex items-center justify-center mb-4">
                      <LayoutGrid className="w-7 h-7 text-[#a855f7]/60" />
                    </div>
                    <p className="text-white/40 text-sm">Floor plan not available yet</p>
                  </div>
                )}
              </div>
            )}

            {/* Upcoming Events */}
            {activeTab === 'events' && venueEvents.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-xl bg-[#a855f7]/10">
                    <Calendar className="w-5 h-5 text-[#a855f7]" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Upcoming Events</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {venueEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'events' && venueEvents.length === 0 && (
              <div className="glass-card rounded-2xl p-10 text-center">
                <p className="text-white/40">No upcoming events scheduled</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Info</h3>
              <div className="space-y-4">
                {venue.category && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10">
                      <Star className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Type</p>
                      <p className="text-white text-sm capitalize">{venue.category.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                )}
                {venue.opening_hours && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <Clock className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Hours</p>
                      <p className="text-white text-sm">{venue.opening_hours}</p>
                    </div>
                  </div>
                )}
                {venue.music_genres?.length > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-pink-500/10">
                      <Music className="w-4 h-4 text-pink-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs">Music</p>
                      <p className="text-white text-sm">{venue.music_genres.join(', ')}</p>
                    </div>
                  </div>
                )}
              </div>

              {(venue.website_url || venue.instagram_handle) && (
                <div className="mt-6 pt-6 border-t border-white/5 flex gap-3">
                  {venue.website_url && (
                    <a href={venue.website_url} target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white/60 text-sm hover:bg-white/10 transition-all">
                      <Globe className="w-4 h-4" /> Website
                    </a>
                  )}
                  {venue.instagram_handle && (
                    <a href={`https://instagram.com/${venue.instagram_handle}`} target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white/60 text-sm hover:bg-white/10 transition-all">
                      <Instagram className="w-4 h-4" /> Instagram
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {reservingTable && (
          <ReservationModal
            table={reservingTable}
            venue={venue}
            user={user}
            onClose={() => setReservingTable(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}