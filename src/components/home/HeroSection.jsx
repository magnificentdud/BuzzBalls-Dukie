import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, MapPin, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const cities = ['Bangkok', 'London'];

export default function HeroSection({ onCityFilter, onSearch }) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1400&q=80"
          alt="Nightlife"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f] via-[#0a0a0f]/60 to-[#0a0a0f]" />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-transparent to-[#d4a843]/10" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 md:pt-28 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a855f7]/10 border border-[#a855f7]/20 text-[#a855f7] text-xs font-medium mb-6">
            <Sparkles className="w-3 h-3" />
            Exclusive Access to the World's Best Nightlife
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6">
            Your Night,{' '}
            <span className="text-gold-gradient">Elevated</span>
          </h1>

          <p className="text-lg md:text-xl text-white/50 max-w-xl mx-auto mb-10">
            Discover exclusive events, skip the line, and unlock VIP experiences at the world's hottest venues.
          </p>

          {/* Search bar */}
          <div className="max-w-lg mx-auto mb-10">
            <div className="relative glass-card rounded-2xl p-1.5">
              <div className="flex items-center">
                <Search className="w-5 h-5 text-white/30 ml-4 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search events, venues, cities..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    onSearch?.(e.target.value);
                  }}
                  className="flex-1 bg-transparent px-4 py-3 text-white placeholder-white/30 outline-none text-sm"
                />
                <button
                  onClick={() => onSearch?.(searchQuery)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-[#a855f7]/20"
                >
                  Explore
                </button>
              </div>
            </div>
          </div>

          {/* City pills */}
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => onCityFilter?.('')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-medium hover:bg-white/10 hover:text-white transition-all"
            >
              All Cities
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => onCityFilter?.(city)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-medium hover:bg-[#d4a843]/10 hover:border-[#a855f7]/20 hover:text-[#a855f7] transition-all"
              >
                <MapPin className="w-3 h-3" />
                {city}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}