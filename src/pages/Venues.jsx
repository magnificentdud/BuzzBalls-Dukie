import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, MapPin, SlidersHorizontal } from 'lucide-react';
import VenueCard from '@/components/ui/VenueCard';
import { cn } from '@/lib/utils';

const venueTypes = [
  { value: '', label: 'All Venues' },
  { value: 'nightclub', label: 'Nightclubs' },
  { value: 'rooftop_bar', label: 'Rooftop Bars' },
  { value: 'lounge', label: 'Lounges' },
  { value: 'beach_club', label: 'Beach Clubs' },
  { value: 'pool_club', label: 'Pool Clubs' },
  { value: 'concert_hall', label: 'Concert Halls' },
];

const cities = ['Bangkok', 'London'];

export default function Venues() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const { data: venues = [], isLoading } = useQuery({
    queryKey: ['venues'],
    queryFn: () => base44.entities.Venue.list('-created_date', 50),
  });

  const filteredVenues = venues.filter(v => {
    if (typeFilter && v.category !== typeFilter) return false;
    if (cityFilter && v.city !== cityFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return v.name?.toLowerCase().includes(q) || v.city?.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative py-16 md:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Explore <span className="text-gold-gradient">Venues</span>
          </h1>
          <p className="text-white/50 max-w-md mx-auto mb-8">
            The world's most exclusive clubs, bars, and nightlife destinations
          </p>

          <div className="max-w-lg mx-auto glass-card rounded-2xl p-1.5">
            <div className="flex items-center">
              <Search className="w-5 h-5 text-white/30 ml-4" />
              <input
                type="text"
                placeholder="Search venues..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent px-4 py-3 text-white placeholder-white/30 outline-none text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {venueTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setTypeFilter(type.value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0',
                  typeFilter === type.value
                    ? 'bg-[#a855f7]/15 text-[#a855f7] border border-[#a855f7]/30'
                    : 'bg-white/5 text-white/50 border border-white/5 hover:bg-white/10'
                )}
              >
                {type.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setCityFilter('')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
                !cityFilter
                  ? 'bg-white/10 text-white'
                  : 'text-white/40 hover:text-white'
              )}
            >
              All Cities
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setCityFilter(city)}
                className={cn(
                  'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
                  cityFilter === city
                    ? 'bg-white/10 text-white'
                    : 'text-white/40 hover:text-white'
                )}
              >
                <MapPin className="w-3 h-3" /> {city}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="rounded-2xl glass-card aspect-[3/2] animate-pulse shimmer" />
            ))
          ) : filteredVenues.length > 0 ? (
            filteredVenues.map((venue, i) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <VenueCard venue={venue} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-white/30 text-lg">No venues found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}