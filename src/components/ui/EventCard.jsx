import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { MapPin, Clock, Users, TrendingUp, Zap } from 'lucide-react';
import { createPageUrl } from '@/utils';
import TierBadge from './TierBadge';
import { cn } from '@/lib/utils';

export default function EventCard({ event, variant = 'default' }) {
  const isCompact = variant === 'compact';

  return (
    <Link
      to={createPageUrl(`EventDetail?id=${event.id}`)}
      className={cn(
        'group block rounded-2xl overflow-hidden glass-card glass-card-hover transition-all duration-500',
        isCompact ? 'flex gap-4' : ''
      )}
    >
      {/* Image */}
      <div className={cn(
        'relative overflow-hidden',
        isCompact ? 'w-28 h-28 flex-shrink-0 rounded-2xl' : 'aspect-[4/3]'
      )}>
        <img
          src={event.image_url || 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=600'}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Badges */}
        {!isCompact && (
          <div className="absolute top-3 left-3 flex gap-2">
            {event.is_trending && (
              <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-orange-500/90 text-white text-xs font-medium backdrop-blur-sm">
                <TrendingUp className="w-3 h-3" /> Trending
              </span>
            )}
            {event.status === 'live' && (
              <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/90 text-white text-xs font-medium animate-pulse-gold backdrop-blur-sm">
                <Zap className="w-3 h-3" /> Live
              </span>
            )}
          </div>
        )}

        {!isCompact && event.min_tier && event.min_tier !== 'none' && (
          <div className="absolute top-3 right-3">
            <TierBadge tier={event.min_tier} />
          </div>
        )}

        {!isCompact && (
          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="text-white font-bold text-lg leading-tight line-clamp-2 drop-shadow-lg">
              {event.title}
            </h3>
          </div>
        )}
      </div>

      {/* Info */}
      <div className={cn('p-4', isCompact && 'flex-1 py-2 px-0 pr-4')}>
        {isCompact && (
          <h3 className="text-white font-semibold text-sm line-clamp-1 mb-1">{event.title}</h3>
        )}

        <div className="flex items-center gap-2 text-white/50 text-xs mb-2">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{event.venue_name} · {event.city}</span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-[#a855f7]">
            <Clock className="w-3 h-3" />
            {event.date ? format(new Date(event.date), 'MMM d') : 'TBA'}
            {event.time_start && ` · ${event.time_start}`}
          </span>

          {!isCompact && event.capacity && (
            <span className="flex items-center gap-1 text-white/40">
              <Users className="w-3 h-3" />
              {event.attending_count || 0}/{event.capacity}
            </span>
          )}
        </div>

        {!isCompact && event.capacity > 0 && (
          <div className="mt-3">
            {(() => {
              const pct = Math.min(((event.attending_count || 0) / event.capacity) * 100, 100);
              const gradientStyle = {
                width: `${pct}%`,
                background: pct < 40
                  ? 'linear-gradient(to right, #22c55e, #86efac)'
                  : pct < 75
                  ? 'linear-gradient(to right, #eab308, #fde047)'
                  : 'linear-gradient(to right, #ef4444, #f97316)',
              };
              return (
                <div className="space-y-1">
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={gradientStyle} />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/30">
                    <span>{Math.round(pct)}% full</span>
                    <span>{event.capacity - (event.attending_count || 0)} spots left</span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {!isCompact && event.ticket_price != null && (
          <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            <span className="text-white/40 text-xs">From</span>
            <span className="text-[#a855f7] font-bold text-lg">
              {event.ticket_price === 0 ? 'Free' : `$${event.ticket_price}`}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}