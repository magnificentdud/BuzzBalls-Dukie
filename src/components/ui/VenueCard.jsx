import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Music } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { cn } from '@/lib/utils';

export default function VenueCard({ venue }) {
  return (
    <Link
      to={createPageUrl(`VenueDetail?id=${venue.id}`)}
      className="group block rounded-2xl overflow-hidden glass-card glass-card-hover transition-all duration-500"
    >
      <div className="relative aspect-[3/2] overflow-hidden">
        <img
          src={venue.image_url || 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600'}
          alt={venue.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {venue.is_featured && (
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 rounded-full bg-[#a855f7]/90 text-white text-xs font-bold backdrop-blur-sm">
              Featured
            </span>
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-bold text-lg leading-tight">{venue.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <MapPin className="w-3 h-3 text-white/50" />
            <span className="text-white/60 text-xs">{venue.city}</span>
            {venue.rating && (
              <span className="flex items-center gap-1 text-[#a855f7] text-xs ml-auto">
                <Star className="w-3 h-3 fill-[#d4a843]" />
                {venue.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 text-xs text-white/40">
          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 capitalize">
            {venue.category?.replace(/_/g, ' ') || 'Venue'}
          </span>
          {venue.music_genres?.slice(0, 2).map((genre, i) => (
            <span key={i} className="flex items-center gap-1">
              <Music className="w-3 h-3" />
              {genre}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}