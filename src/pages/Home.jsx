import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, ArrowRight, Calendar, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

import HeroSection from '@/components/home/HeroSection';
import CategoryFilter from '@/components/home/CategoryFilter';
import EventCard from '@/components/ui/EventCard';
import VenueCard from '@/components/ui/VenueCard';
import EventCalendar from '@/components/home/EventCalendar';

export default function Home() {
  const [cityFilter, setCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('events');

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list('-created_date', 50),
  });

  const { data: venues = [], isLoading: venuesLoading } = useQuery({
    queryKey: ['venues'],
    queryFn: () => base44.entities.Venue.list('-created_date', 20),
  });

  const filteredEvents = events.filter(e => {
    if (cityFilter && e.city !== cityFilter) return false;
    if (categoryFilter && e.category !== categoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        e.title?.toLowerCase().includes(q) ||
        e.venue_name?.toLowerCase().includes(q) ||
        e.city?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const trendingEvents = filteredEvents.filter(e => e.is_trending);
  const upcomingEvents = filteredEvents.filter(e => e.status === 'upcoming' || !e.status);
  const featuredVenues = venues.filter(v => v.is_featured);

  return (
    <div className="min-h-screen">
      <HeroSection onCityFilter={setCityFilter} onSearch={setSearchQuery} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">

        {/* Tab Switch */}
        <div className="flex gap-1 mb-8 border-b border-white/5">
          {[
            { id: 'events', label: 'Events', icon: LayoutGrid },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-all -mb-px ${
                activeTab === id
                  ? 'border-[#a855f7] text-[#a855f7]'
                  : 'border-transparent text-white/40 hover:text-white/70'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <div className="max-w-2xl mx-auto">
            <EventCalendar events={events} />
          </div>
        )}

        {activeTab === 'events' && (
          <>
        {/* Trending Section */}
        {trendingEvents.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-orange-500/10">
                  <TrendingUp className="w-5 h-5 text-orange-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Trending Now</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {trendingEvents.slice(0, 3).map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <EventCard event={event} />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* All Events */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#a855f7]/10">
                <Calendar className="w-5 h-5 text-[#a855f7]" />
              </div>
              <h2 className="text-2xl font-bold text-white">Upcoming Events</h2>
            </div>
          </div>

          <CategoryFilter activeCategory={categoryFilter} onChange={setCategoryFilter} />

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence mode="wait">
              {eventsLoading ? (
                Array(8).fill(0).map((_, i) => (
                  <div key={i} className="rounded-2xl glass-card aspect-[4/3] animate-pulse shimmer" />
                ))
              ) : upcomingEvents.length > 0 ? (
                upcomingEvents.map((event, i) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <EventCard event={event} />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-20 text-center">
                  <p className="text-white/30 text-lg">No events found matching your filters</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Featured Venues */}
        {(featuredVenues.length > 0 || venues.length > 0) && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Top Venues</h2>
              <Link
                to={createPageUrl('Venues')}
                className="flex items-center gap-1 text-[#a855f7] text-sm font-medium hover:underline"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(featuredVenues.length > 0 ? featuredVenues : venues).slice(0, 6).map((venue, i) => (
                <motion.div
                  key={venue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <VenueCard venue={venue} />
                </motion.div>
              ))}
            </div>
          </section>
        )}
          </>
        )}
      </div>

    </div>
  );
}