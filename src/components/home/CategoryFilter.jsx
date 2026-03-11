import React from 'react';
import { cn } from '@/lib/utils';
import { Flame, Wine, Waves, Music, Lock, PartyPopper, Utensils, Moon } from 'lucide-react';

const categories = [
  { value: '', label: 'All', icon: Flame },
  { value: 'club_night', label: 'Club Night', icon: Moon },
  { value: 'rooftop_party', label: 'Rooftop', icon: Wine },
  { value: 'pool_party', label: 'Pool Party', icon: Waves },
  { value: 'live_music', label: 'Live Music', icon: Music },
  { value: 'private_event', label: 'Private', icon: Lock },
  { value: 'festival', label: 'Festival', icon: PartyPopper },
  { value: 'dinner_party', label: 'Dinner', icon: Utensils },
];

export default function CategoryFilter({ activeCategory, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.value;
        return (
          <button
            key={cat.value}
            onClick={() => onChange(cat.value)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 flex-shrink-0',
              isActive
                ? 'bg-[#a855f7]/15 text-[#a855f7] border border-[#a855f7]/30'
                : 'bg-white/5 text-white/50 border border-white/5 hover:bg-white/10 hover:text-white'
            )}
          >
            <Icon className="w-4 h-4" />
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}